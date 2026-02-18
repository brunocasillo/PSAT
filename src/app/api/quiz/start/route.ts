import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createNewQuiz, countUserQuizzesToday } from "@/lib/quiz-algorithm";
import { getDailyQuizLimit } from "@/lib/settings";

export async function POST() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  const dailyLimit = await getDailyQuizLimit();
  const quizzesToday = await countUserQuizzesToday(userId);

  if (dailyLimit > 0 && quizzesToday >= dailyLimit) {
    return NextResponse.json(
      { error: "Daily quiz limit reached" },
      { status: 429 }
    );
  }

  const assignment = await createNewQuiz(userId);

  return NextResponse.json({
    assignment: {
      id: assignment.id,
      date: assignment.date,
      timeLimitSeconds: assignment.timeLimitSeconds,
    },
  });
}
