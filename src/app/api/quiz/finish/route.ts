import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { createId } from "@paralleldrive/cuid2";
import { db } from "@/db";
import { attempts, dailyAssignmentQuestions } from "@/db/schema";
import { auth } from "@/lib/auth";
import { finishQuizSchema } from "@/lib/validators";

/** Called when the quiz timer expires — marks all unanswered questions as skipped. */
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = finishQuizSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { assignmentId } = parsed.data;
    const userId = session.user.id;

    // Get all questions for this assignment
    const assignmentQuestions = await db
      .select({
        questionId: dailyAssignmentQuestions.questionId,
      })
      .from(dailyAssignmentQuestions)
      .where(eq(dailyAssignmentQuestions.assignmentId, assignmentId));

    if (assignmentQuestions.length === 0) {
      return NextResponse.json(
        { error: "Assignment not found" },
        { status: 404 }
      );
    }

    // Find which questions already have attempts
    const existingAttempts = await db
      .select({ questionId: attempts.questionId })
      .from(attempts)
      .where(
        and(
          eq(attempts.userId, userId),
          eq(attempts.assignmentId, assignmentId)
        )
      );

    const answeredIds = new Set(existingAttempts.map((a) => a.questionId));
    const unanswered = assignmentQuestions.filter(
      (q) => !answeredIds.has(q.questionId)
    );

    if (unanswered.length > 0) {
      // Bulk insert skipped attempts — ON CONFLICT DO NOTHING for race safety
      await db
        .insert(attempts)
        .values(
          unanswered.map((q) => ({
            id: createId(),
            userId,
            assignmentId,
            questionId: q.questionId,
            studentAnswer: null,
            isCorrect: false,
            timeSpentSeconds: 0,
          }))
        )
        .onConflictDoNothing({
          target: [attempts.userId, attempts.assignmentId, attempts.questionId],
        });
    }

    return NextResponse.json({
      finished: true,
      skippedCount: unanswered.length,
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
