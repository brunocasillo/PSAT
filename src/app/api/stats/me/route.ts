import { NextResponse } from "next/server";
import { eq, sql, desc } from "drizzle-orm";
import { db } from "@/db";
import { attempts, questions, dailyAssignments } from "@/db/schema";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  // Overall stats
  const [overall] = await db
    .select({
      total: sql<number>`count(*)`,
      correct: sql<number>`sum(case when ${attempts.isCorrect} then 1 else 0 end)`,
      avgTime: sql<number>`round(avg(${attempts.timeSpentSeconds}))`,
    })
    .from(attempts)
    .where(eq(attempts.userId, userId));

  // Stats by section
  const bySection = await db
    .select({
      section: questions.section,
      total: sql<number>`count(*)`,
      correct: sql<number>`sum(case when ${attempts.isCorrect} then 1 else 0 end)`,
    })
    .from(attempts)
    .innerJoin(questions, eq(attempts.questionId, questions.id))
    .where(eq(attempts.userId, userId))
    .groupBy(questions.section);

  // Stats by topic
  const byTopic = await db
    .select({
      topic: questions.topic,
      section: questions.section,
      total: sql<number>`count(*)`,
      correct: sql<number>`sum(case when ${attempts.isCorrect} then 1 else 0 end)`,
    })
    .from(attempts)
    .innerJoin(questions, eq(attempts.questionId, questions.id))
    .where(eq(attempts.userId, userId))
    .groupBy(questions.topic, questions.section);

  // Stats by difficulty
  const byDifficulty = await db
    .select({
      difficulty: questions.difficulty,
      total: sql<number>`count(*)`,
      correct: sql<number>`sum(case when ${attempts.isCorrect} then 1 else 0 end)`,
    })
    .from(attempts)
    .innerJoin(questions, eq(attempts.questionId, questions.id))
    .where(eq(attempts.userId, userId))
    .groupBy(questions.difficulty);

  // Daily history (accuracy per day, last 30 days)
  const history = await db
    .select({
      date: dailyAssignments.date,
      total: sql<number>`count(*)`,
      correct: sql<number>`sum(case when ${attempts.isCorrect} then 1 else 0 end)`,
    })
    .from(attempts)
    .innerJoin(
      dailyAssignments,
      eq(attempts.assignmentId, dailyAssignments.id)
    )
    .where(eq(attempts.userId, userId))
    .groupBy(dailyAssignments.date)
    .orderBy(desc(dailyAssignments.date))
    .limit(30);

  // Quizzes completed count
  const quizzesCompleted = await db
    .select({
      assignmentId: attempts.assignmentId,
    })
    .from(attempts)
    .where(eq(attempts.userId, userId))
    .groupBy(attempts.assignmentId);

  // Streak calculation
  const allDates = history.map((h) => h.date).sort().reverse();
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < allDates.length; i++) {
    const expected = new Date(today);
    expected.setDate(expected.getDate() - i);
    const expectedStr = expected.toISOString().split("T")[0];
    if (allDates[i] === expectedStr) {
      streak++;
    } else {
      break;
    }
  }

  return NextResponse.json({
    overall: {
      totalAnswered: Number(overall.total) || 0,
      totalCorrect: Number(overall.correct) || 0,
      accuracy:
        Number(overall.total) > 0
          ? Math.round((Number(overall.correct) / Number(overall.total)) * 100)
          : 0,
      avgTimeSeconds: Number(overall.avgTime) || 0,
    },
    quizzesCompleted: quizzesCompleted.length,
    streak,
    bySection: bySection.map((s) => ({
      section: s.section,
      total: Number(s.total),
      correct: Number(s.correct),
      accuracy:
        Number(s.total) > 0
          ? Math.round((Number(s.correct) / Number(s.total)) * 100)
          : 0,
    })),
    byTopic: byTopic.map((t) => ({
      topic: t.topic,
      section: t.section,
      total: Number(t.total),
      correct: Number(t.correct),
      accuracy:
        Number(t.total) > 0
          ? Math.round((Number(t.correct) / Number(t.total)) * 100)
          : 0,
    })),
    byDifficulty: byDifficulty.map((d) => ({
      difficulty: d.difficulty,
      total: Number(d.total),
      correct: Number(d.correct),
      accuracy:
        Number(d.total) > 0
          ? Math.round((Number(d.correct) / Number(d.total)) * 100)
          : 0,
    })),
    history: history
      .map((h) => ({
        date: h.date,
        total: Number(h.total),
        correct: Number(h.correct),
        accuracy:
          Number(h.total) > 0
            ? Math.round((Number(h.correct) / Number(h.total)) * 100)
            : 0,
      }))
      .reverse(),
  });
}
