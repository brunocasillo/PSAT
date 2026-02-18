import { NextResponse } from "next/server";
import { eq, sql, desc } from "drizzle-orm";
import { db } from "@/db";
import { users, questions, dailyAssignments, attempts } from "@/db/schema";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [[studentCount], [questionCount], [quizCount], [attemptStats], recentQuizzes] =
    await Promise.all([
      db
        .select({ count: sql<number>`count(*)` })
        .from(users)
        .where(eq(users.role, "student")),
      db.select({ count: sql<number>`count(*)` }).from(questions),
      db.select({ count: sql<number>`count(*)` }).from(dailyAssignments),
      db
        .select({
          total: sql<number>`count(*)`,
          correct: sql<number>`sum(case when ${attempts.isCorrect} then 1 else 0 end)`,
        })
        .from(attempts),
      db
        .select({
          date: dailyAssignments.date,
          attempts: sql<number>`count(${attempts.id})`,
          correct: sql<number>`sum(case when ${attempts.isCorrect} then 1 else 0 end)`,
          students: sql<number>`count(distinct ${attempts.userId})`,
        })
        .from(dailyAssignments)
        .leftJoin(attempts, eq(dailyAssignments.id, attempts.assignmentId))
        .groupBy(dailyAssignments.date)
        .orderBy(desc(dailyAssignments.date))
        .limit(7),
    ]);

  const totalAttempts = Number(attemptStats.total) || 0;
  const totalCorrect = Number(attemptStats.correct) || 0;

  return NextResponse.json({
    students: Number(studentCount.count),
    questions: Number(questionCount.count),
    quizzes: Number(quizCount.count),
    totalAttempts,
    avgAccuracy:
      totalAttempts > 0
        ? Math.round((totalCorrect / totalAttempts) * 100)
        : 0,
    recentQuizzes: recentQuizzes.map((q) => ({
      date: q.date,
      attempts: Number(q.attempts) || 0,
      correct: Number(q.correct) || 0,
      students: Number(q.students) || 0,
      accuracy:
        Number(q.attempts) > 0
          ? Math.round((Number(q.correct) / Number(q.attempts)) * 100)
          : 0,
    })),
  });
}
