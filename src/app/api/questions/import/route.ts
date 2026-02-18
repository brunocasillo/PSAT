import { NextResponse } from "next/server";
import { createId } from "@paralleldrive/cuid2";
import { db } from "@/db";
import { questions, answerOptions } from "@/db/schema";
import { bulkImportSchema } from "@/lib/validators";
import { auth } from "@/lib/auth";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = bulkImportSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.issues.map((i) => ({
            path: i.path.join("."),
            message: i.message,
          })),
        },
        { status: 400 }
      );
    }

    let imported = 0;

    for (const item of parsed.data) {
      const { answerOptions: options, ...questionData } = item;
      const questionId = createId();

      await db.insert(questions).values({ id: questionId, ...questionData });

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

      imported++;
    }

    return NextResponse.json({ imported }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
