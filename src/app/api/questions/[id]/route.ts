import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { createId } from "@paralleldrive/cuid2";
import { db } from "@/db";
import { questions, answerOptions } from "@/db/schema";
import { updateQuestionSchema } from "@/lib/validators";
import { auth } from "@/lib/auth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const [question] = await db
    .select()
    .from(questions)
    .where(eq(questions.id, id))
    .limit(1);

  if (!question) {
    return NextResponse.json({ error: "Question not found" }, { status: 404 });
  }

  const options = await db
    .select()
    .from(answerOptions)
    .where(eq(answerOptions.questionId, id))
    .orderBy(answerOptions.label);

  return NextResponse.json({ ...question, answerOptions: options });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const body = await request.json();
    const parsed = updateQuestionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { answerOptions: options, ...questionData } = parsed.data;

    const [updated] = await db
      .update(questions)
      .set(questionData)
      .where(eq(questions.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    if (options) {
      await db.delete(answerOptions).where(eq(answerOptions.questionId, id));
      if (options.length > 0) {
        await db.insert(answerOptions).values(
          options.map((opt) => ({
            id: createId(),
            questionId: id,
            label: opt.label,
            optionText: opt.optionText,
          }))
        );
      }
    }

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const [deleted] = await db
    .delete(questions)
    .where(eq(questions.id, id))
    .returning({ id: questions.id });

  if (!deleted) {
    return NextResponse.json({ error: "Question not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
