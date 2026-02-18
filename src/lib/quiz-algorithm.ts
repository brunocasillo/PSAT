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
  RECENT_DAYS_EXCLUSION,
  TIME_PER_QUESTION,
  MIN_QUIZ_TIME_SECONDS,
  type Section,
  type Difficulty,
} from "./constants";

/** Get or create today's quiz for a specific user. */
export async function getOrCreateTodayQuiz(userId: string) {
  const today = new Date().toISOString().split("T")[0];

  // Find user's latest assignment for today
  const [existing] = await db
    .select()
    .from(dailyAssignments)
    .where(
      and(
        eq(dailyAssignments.date, today),
        eq(dailyAssignments.userId, userId)
      )
    )
    .orderBy(sql`${dailyAssignments.sequenceNumber} DESC`)
    .limit(1);

  if (existing) return existing;

  // No quiz for today — create first one
  return await generateUserQuiz(userId, today, 1);
}

/** Create a brand-new quiz for the user (for "Start New Quiz"). */
export async function createNewQuiz(userId: string) {
  const today = new Date().toISOString().split("T")[0];

  // Find max sequence number for user today
  const [latest] = await db
    .select({ seq: sql<number>`COALESCE(MAX(${dailyAssignments.sequenceNumber}), 0)` })
    .from(dailyAssignments)
    .where(
      and(
        eq(dailyAssignments.date, today),
        eq(dailyAssignments.userId, userId)
      )
    );

  const nextSeq = (Number(latest?.seq) || 0) + 1;
  return await generateUserQuiz(userId, today, nextSeq);
}

/** Count how many quizzes the user has today. */
export async function countUserQuizzesToday(userId: string): Promise<number> {
  const today = new Date().toISOString().split("T")[0];
  const [result] = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(dailyAssignments)
    .where(
      and(
        eq(dailyAssignments.date, today),
        eq(dailyAssignments.userId, userId)
      )
    );
  return Number(result?.count) || 0;
}

async function generateUserQuiz(userId: string, date: string, sequenceNumber: number) {
  // 1. Get question IDs used in the last 14 days (global)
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

  // 2. Also exclude questions already assigned to this user today
  const todayAssignments = await db
    .select({ id: dailyAssignments.id })
    .from(dailyAssignments)
    .where(
      and(
        eq(dailyAssignments.date, date),
        eq(dailyAssignments.userId, userId)
      )
    );

  if (todayAssignments.length > 0) {
    const todayQuestions = await db
      .select({ questionId: dailyAssignmentQuestions.questionId })
      .from(dailyAssignmentQuestions)
      .where(
        sql`${dailyAssignmentQuestions.assignmentId} IN ${todayAssignments.map((a) => a.id)}`
      );
    const todayQuestionIds = todayQuestions.map((q) => q.questionId);
    // Merge with recent exclusions
    const combined = new Set([...recentQuestionIds, ...todayQuestionIds]);
    recentQuestionIds = Array.from(combined);
  }

  // 3. Get topic accuracy stats (collective, all students)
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

  // 4. Get available questions (excluding recent + today's)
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

    return await createAssignment(date, userId, sequenceNumber, selectQuestions(allQuestions, topicAccuracy));
  }

  return await createAssignment(
    date,
    userId,
    sequenceNumber,
    selectQuestions(allAvailable, topicAccuracy)
  );
}

function selectQuestions(
  pool: { id: string; section: string; topic: string; difficulty: string }[],
  topicAccuracy: Record<string, number>
) {
  const mathQuestions = pool.filter((q) => q.section === "math");
  const rwQuestions = pool.filter((q) => q.section === "reading_writing");

  const selected: typeof pool = [];

  const mathCount = Math.min(3, mathQuestions.length);
  const mathPicked = pickWeighted(mathQuestions, topicAccuracy, mathCount);
  selected.push(...mathPicked);

  const rwCount = Math.min(DAILY_QUIZ_SIZE - selected.length, rwQuestions.length);
  const rwPicked = pickWeighted(rwQuestions, topicAccuracy, rwCount);
  selected.push(...rwPicked);

  if (selected.length < DAILY_QUIZ_SIZE) {
    const selectedIds = new Set(selected.map((q) => q.id));
    const remaining = pool.filter((q) => !selectedIds.has(q.id));
    const needed = DAILY_QUIZ_SIZE - selected.length;
    selected.push(...pickWeighted(remaining, topicAccuracy, needed));
  }

  return balanceDifficulty(selected, pool, topicAccuracy);
}

function pickWeighted(
  pool: { id: string; section: string; topic: string; difficulty: string }[],
  topicAccuracy: Record<string, number>,
  count: number
) {
  if (pool.length === 0 || count === 0) return [];

  const weighted = pool.map((q) => ({
    ...q,
    weight: 1 - (topicAccuracy[q.topic] ?? 0.5) + 0.1,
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
  _topicAccuracy: Record<string, number>
) {
  const easy = selected.filter((q) => q.difficulty === "easy");
  const medium = selected.filter((q) => q.difficulty === "medium");
  const hard = selected.filter((q) => q.difficulty === "hard");

  const selectedIds = new Set(selected.map((q) => q.id));
  const unused = pool.filter((q) => !selectedIds.has(q.id));

  if (easy.length === 0) {
    const easyOption = unused.find((q) => q.difficulty === "easy");
    if (easyOption && medium.length > 2) {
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

/** Sum per-question time budgets; enforce minimum floor. */
export function computeQuizTimeLimit(
  questionsList: { section: string; difficulty: string }[]
): number {
  const total = questionsList.reduce((sum, q) => {
    const sec = q.section as Section;
    const diff = q.difficulty as Difficulty;
    return sum + (TIME_PER_QUESTION[diff]?.[sec] ?? 60);
  }, 0);
  return Math.max(total, MIN_QUIZ_TIME_SECONDS);
}

async function createAssignment(
  date: string,
  userId: string,
  sequenceNumber: number,
  selectedQuestions: { id: string; section: string; difficulty: string }[]
) {
  const assignmentId = createId();

  const [assignment] = await db
    .insert(dailyAssignments)
    .values({
      id: assignmentId,
      date,
      userId,
      sequenceNumber,
      timeLimitSeconds: computeQuizTimeLimit(selectedQuestions),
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
