import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { users, attempts } from "@/db/schema";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const students = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
      totalAnswered: sql<number>`count(${attempts.id})`,
      totalCorrect: sql<number>`sum(case when ${attempts.isCorrect} then 1 else 0 end)`,
      quizzesCompleted: sql<number>`count(distinct ${attempts.assignmentId})`,
    })
    .from(users)
    .leftJoin(attempts, eq(users.id, attempts.userId))
    .groupBy(users.id, users.name, users.email, users.role, users.createdAt)
    .orderBy(users.createdAt);

  return NextResponse.json(
    students.map((s) => ({
      ...s,
      totalAnswered: Number(s.totalAnswered) || 0,
      totalCorrect: Number(s.totalCorrect) || 0,
      quizzesCompleted: Number(s.quizzesCompleted) || 0,
      accuracy:
        Number(s.totalAnswered) > 0
          ? Math.round((Number(s.totalCorrect) / Number(s.totalAnswered)) * 100)
          : 0,
    }))
  );
}
