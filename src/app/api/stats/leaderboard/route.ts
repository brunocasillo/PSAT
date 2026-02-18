import { NextResponse } from "next/server";
import { eq, sql, desc } from "drizzle-orm";
import { db } from "@/db";
import { attempts, users } from "@/db/schema";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const leaderboard = await db
    .select({
      userId: users.id,
      name: users.name,
      totalAnswered: sql<number>`count(${attempts.id})`,
      totalCorrect: sql<number>`sum(case when ${attempts.isCorrect} then 1 else 0 end)`,
      quizzesCompleted: sql<number>`count(distinct ${attempts.assignmentId})`,
    })
    .from(users)
    .innerJoin(attempts, eq(users.id, attempts.userId))
    .where(eq(users.role, "student"))
    .groupBy(users.id, users.name)
    .orderBy(
      desc(sql`sum(case when ${attempts.isCorrect} then 1 else 0 end)`),
      desc(sql`count(${attempts.id})`)
    )
    .limit(50);

  const ranked = leaderboard.map((entry, i) => ({
    rank: i + 1,
    userId: entry.userId,
    name: entry.name,
    totalAnswered: Number(entry.totalAnswered),
    totalCorrect: Number(entry.totalCorrect),
    accuracy:
      Number(entry.totalAnswered) > 0
        ? Math.round(
            (Number(entry.totalCorrect) / Number(entry.totalAnswered)) * 100
          )
        : 0,
    quizzesCompleted: Number(entry.quizzesCompleted),
  }));

  return NextResponse.json({
    leaderboard: ranked,
    currentUserId: session.user.id,
  });
}
