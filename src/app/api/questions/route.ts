import { NextRequest, NextResponse } from "next/server";
import { createId } from "@paralleldrive/cuid2";
import { eq, and, ilike, sql } from "drizzle-orm";
import { db } from "@/db";
import { questions, answerOptions } from "@/db/schema";
import { createQuestionSchema } from "@/lib/validators";
import { auth } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const section = searchParams.get("section");
  const difficulty = searchParams.get("difficulty");
  const topic = searchParams.get("topic");
  const search = searchParams.get("search");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const offset = (page - 1) * limit;

  const conditions = [];
  if (section) conditions.push(eq(questions.section, section));
  if (difficulty) conditions.push(eq(questions.difficulty, difficulty));
  if (topic) conditions.push(eq(questions.topic, topic));
  if (search) conditions.push(ilike(questions.questionText, `%${search}%`));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [data, countResult] = await Promise.all([
    db
      .select()
      .from(questions)
      .where(where)
      .orderBy(questions.createdAt)
      .limit(limit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(questions)
      .where(where),
  ]);

  return NextResponse.json({
    questions: data,
    total: Number(countResult[0].count),
    page,
    totalPages: Math.ceil(Number(countResult[0].count) / limit),
  });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createQuestionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { answerOptions: options, ...questionData } = parsed.data;
    const questionId = createId();

    const [question] = await db
      .insert(questions)
      .values({ id: questionId, ...questionData })
      .returning();

    if (options && options.length > 0) {
      await db.insert(answerOptions).values(
        options.map((opt) => ({
          id: createId(),
          questionId,
          label: opt.label,
          optionText: opt.optionText,
        }))
      );
    }

    return NextResponse.json(question, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
