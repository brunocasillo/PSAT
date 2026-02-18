import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { createId } from "@paralleldrive/cuid2";
import { db } from "@/db";
import { attempts, questions, dailyAssignmentQuestions } from "@/db/schema";
import { auth } from "@/lib/auth";
import { submitAnswerSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = submitAnswerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { assignmentId, questionId, studentAnswer, timeSpentSeconds } =
      parsed.data;

    // Verify the question belongs to this assignment
    const [assignmentQuestion] = await db
      .select()
      .from(dailyAssignmentQuestions)
      .where(
        and(
          eq(dailyAssignmentQuestions.assignmentId, assignmentId),
          eq(dailyAssignmentQuestions.questionId, questionId)
        )
      )
      .limit(1);

    if (!assignmentQuestion) {
      return NextResponse.json(
        { error: "Question not in this assignment" },
        { status: 400 }
      );
    }

    // Check if already answered
    const [existingAttempt] = await db
      .select()
      .from(attempts)
      .where(
        and(
          eq(attempts.userId, session.user.id),
          eq(attempts.assignmentId, assignmentId),
          eq(attempts.questionId, questionId)
        )
      )
      .limit(1);

    if (existingAttempt) {
      return NextResponse.json(
        { error: "Already answered this question" },
        { status: 409 }
      );
    }

    // Get the correct answer
    const [question] = await db
      .select({ correctAnswer: questions.correctAnswer })
      .from(questions)
      .where(eq(questions.id, questionId))
      .limit(1);

    if (!question) {
      return NextResponse.json(
        { error: "Question not found" },
        { status: 404 }
      );
    }

    const isCorrect =
      studentAnswer !== null &&
      studentAnswer.trim().toLowerCase() ===
        question.correctAnswer.trim().toLowerCase();

    const [attempt] = await db
      .insert(attempts)
      .values({
        id: createId(),
        userId: session.user.id,
        assignmentId,
        questionId,
        studentAnswer,
        isCorrect,
        timeSpentSeconds,
      })
      .returning();

    return NextResponse.json({
      isCorrect,
      correctAnswer: question.correctAnswer,
      attempt,
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
