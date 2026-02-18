import { eq, sql, notInArray, and } from "drizzle-orm";
import { createId } from "@paralleldrive/cuid2";
import { db } from "@/db";
import {
  questions,
  dailyAssignments,
  dailyAssignmentQuestions,
  attempts,
} from "@/db/schema";
import {
  DAILY_QUIZ_SIZE,
  DEFAULT_TIME_LIMIT_SECONDS,
  RECENT_DAYS_EXCLUSION,
} from "./constants";

export async function getOrCreateTodayQuiz() {
  const today = new Date().toISOString().split("T")[0];

  // Check if today's assignment already exists
  const [existing] = await db
    .select()
    .from(dailyAssignments)
    .where(eq(dailyAssignments.date, today))
    .limit(1);

  if (existing) return existing;

  // Generate new quiz
  return await generateDailyQuiz(today);
}

async function generateDailyQuiz(date: string) {
  // 1. Get question IDs used in the last 14 days
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - RECENT_DAYS_EXCLUSION);
  const cutoffStr = cutoffDate.toISOString().split("T")[0];

  const recentAssignments = await db
    .select({ id: dailyAssignments.id })
    .from(dailyAssignments)
    .where(sql`${dailyAssignments.date} >= ${cutoffStr}`);

  const recentAssignmentIds = recentAssignments.map((a) => a.id);

  let recentQuestionIds: string[] = [];
  if (recentAssignmentIds.length > 0) {
    const recentQuestions = await db
      .select({ questionId: dailyAssignmentQuestions.questionId })
      .from(dailyAssignmentQuestions)
      .where(
        sql`${dailyAssignmentQuestions.assignmentId} IN ${recentAssignmentIds}`
      );
    recentQuestionIds = recentQuestions.map((q) => q.questionId);
  }

  // 2. Get topic accuracy stats (collective, all students)
  const topicStats = await db
    .select({
      topic: questions.topic,
      total: sql<number>`count(${attempts.id})`,
      correct: sql<number>`sum(case when ${attempts.isCorrect} then 1 else 0 end)`,
    })
    .from(attempts)
    .innerJoin(questions, eq(attempts.questionId, questions.id))
    .groupBy(questions.topic);

  const topicAccuracy: Record<string, number> = {};
  for (const stat of topicStats) {
    topicAccuracy[stat.topic] =
      Number(stat.total) > 0 ? Number(stat.correct) / Number(stat.total) : 0.5;
  }

  // 3. Get available questions (excluding recent ones)
  const availableCondition =
    recentQuestionIds.length > 0
      ? notInArray(questions.id, recentQuestionIds)
      : undefined;

  const allAvailable = await db
    .select({
      id: questions.id,
      section: questions.section,
      topic: questions.topic,
      difficulty: questions.difficulty,
    })
    .from(questions)
    .where(availableCondition);

  if (allAvailable.length < DAILY_QUIZ_SIZE) {
    // Not enough questions excluding recent — use all questions
    const allQuestions = await db
      .select({
        id: questions.id,
        section: questions.section,
        topic: questions.topic,
        difficulty: questions.difficulty,
      })
      .from(questions);

    return await createAssignment(date, selectQuestions(allQuestions, topicAccuracy));
  }

  return await createAssignment(
    date,
    selectQuestions(allAvailable, topicAccuracy)
  );
}

function selectQuestions(
  pool: { id: string; section: string; topic: string; difficulty: string }[],
  topicAccuracy: Record<string, number>
) {
  // Target: 1 easy, 2-3 medium, 1-2 hard; ~50% math, ~50% reading_writing
  const mathQuestions = pool.filter((q) => q.section === "math");
  const rwQuestions = pool.filter((q) => q.section === "reading_writing");

  const selected: typeof pool = [];

  // Pick math questions (2-3)
  const mathCount = Math.min(3, mathQuestions.length);
  const mathPicked = pickWeighted(mathQuestions, topicAccuracy, mathCount);
  selected.push(...mathPicked);

  // Pick R&W questions (2-3, total = 5)
  const rwCount = Math.min(DAILY_QUIZ_SIZE - selected.length, rwQuestions.length);
  const rwPicked = pickWeighted(rwQuestions, topicAccuracy, rwCount);
  selected.push(...rwPicked);

  // If we still need more, fill from whatever is available
  if (selected.length < DAILY_QUIZ_SIZE) {
    const selectedIds = new Set(selected.map((q) => q.id));
    const remaining = pool.filter((q) => !selectedIds.has(q.id));
    const needed = DAILY_QUIZ_SIZE - selected.length;
    selected.push(...pickWeighted(remaining, topicAccuracy, needed));
  }

  // Enforce difficulty distribution: aim for 1 easy, 2-3 medium, 1 hard
  return balanceDifficulty(selected, pool, topicAccuracy);
}

function pickWeighted(
  pool: { id: string; section: string; topic: string; difficulty: string }[],
  topicAccuracy: Record<string, number>,
  count: number
) {
  if (pool.length === 0 || count === 0) return [];

  // Weight by inverse accuracy (lower accuracy topics get higher weight)
  const weighted = pool.map((q) => ({
    ...q,
    weight: 1 - (topicAccuracy[q.topic] ?? 0.5) + 0.1, // add 0.1 so even high-accuracy topics have a chance
  }));

  const picked: typeof pool = [];
  const remaining = [...weighted];

  for (let i = 0; i < count && remaining.length > 0; i++) {
    const totalWeight = remaining.reduce((sum, q) => sum + q.weight, 0);
    let random = Math.random() * totalWeight;

    let chosenIdx = 0;
    for (let j = 0; j < remaining.length; j++) {
      random -= remaining[j].weight;
      if (random <= 0) {
        chosenIdx = j;
        break;
      }
    }

    picked.push(remaining[chosenIdx]);
    remaining.splice(chosenIdx, 1);
  }

  return picked;
}

function balanceDifficulty(
  selected: { id: string; section: string; topic: string; difficulty: string }[],
  pool: { id: string; section: string; topic: string; difficulty: string }[],
  topicAccuracy: Record<string, number>
) {
  // Check current distribution
  const easy = selected.filter((q) => q.difficulty === "easy");
  const medium = selected.filter((q) => q.difficulty === "medium");
  const hard = selected.filter((q) => q.difficulty === "hard");

  // Target: at least 1 easy, at least 1 hard, rest medium
  // Only swap if we have replacements available
  const selectedIds = new Set(selected.map((q) => q.id));
  const unused = pool.filter((q) => !selectedIds.has(q.id));

  if (easy.length === 0) {
    const easyOption = unused.find((q) => q.difficulty === "easy");
    if (easyOption && medium.length > 2) {
      // Replace a medium with an easy
      const idx = selected.findIndex((q) => q.difficulty === "medium");
      if (idx !== -1) selected[idx] = easyOption;
    }
  }

  if (hard.length === 0) {
    const hardOption = unused.find((q) => q.difficulty === "hard");
    if (hardOption && medium.length > 2) {
      const idx = selected.findLastIndex((q) => q.difficulty === "medium");
      if (idx !== -1) selected[idx] = hardOption;
    }
  }

  return selected.slice(0, DAILY_QUIZ_SIZE);
}

async function createAssignment(
  date: string,
  selectedQuestions: { id: string }[]
) {
  const assignmentId = createId();

  const [assignment] = await db
    .insert(dailyAssignments)
    .values({
      id: assignmentId,
      date,
      timeLimitSeconds: DEFAULT_TIME_LIMIT_SECONDS,
    })
    .returning();

  if (selectedQuestions.length > 0) {
    await db.insert(dailyAssignmentQuestions).values(
      selectedQuestions.map((q, i) => ({
        id: createId(),
        assignmentId,
        questionId: q.id,
        position: i + 1,
      }))
    );
  }

  return assignment;
}
