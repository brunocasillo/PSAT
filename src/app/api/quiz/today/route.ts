import { NextResponse } from "next/server";
import { eq, and, asc } from "drizzle-orm";
import { db } from "@/db";
import {
  dailyAssignmentQuestions,
  questions,
  answerOptions,
  attempts,
} from "@/db/schema";
import { auth } from "@/lib/auth";
import { getOrCreateTodayQuiz, countUserQuizzesToday } from "@/lib/quiz-algorithm";
import { getDailyQuizLimit } from "@/lib/settings";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  const assignment = await getOrCreateTodayQuiz(userId);

  // Get questions for this assignment
  const assignmentQuestions = await db
    .select({
      position: dailyAssignmentQuestions.position,
      questionId: dailyAssignmentQuestions.questionId,
      section: questions.section,
      topic: questions.topic,
      difficulty: questions.difficulty,
      questionType: questions.questionType,
      passage: questions.passage,
      questionText: questions.questionText,
      correctAnswer: questions.correctAnswer,
      explanation: questions.explanation,
    })
    .from(dailyAssignmentQuestions)
    .innerJoin(
      questions,
      eq(dailyAssignmentQuestions.questionId, questions.id)
    )
    .where(eq(dailyAssignmentQuestions.assignmentId, assignment.id))
    .orderBy(asc(dailyAssignmentQuestions.position));

  // Get answer options for each question
  const questionIds = assignmentQuestions.map((q) => q.questionId);

  const optionsMap: Record<
    string,
    { label: string; optionText: string }[]
  > = {};

  for (const qId of questionIds) {
    const opts = await db
      .select({
        label: answerOptions.label,
        optionText: answerOptions.optionText,
      })
      .from(answerOptions)
      .where(eq(answerOptions.questionId, qId))
      .orderBy(asc(answerOptions.label));
    optionsMap[qId] = opts;
  }

  // Get user's existing attempts for this assignment
  const userAttempts = await db
    .select({
      questionId: attempts.questionId,
      studentAnswer: attempts.studentAnswer,
      isCorrect: attempts.isCorrect,
      timeSpentSeconds: attempts.timeSpentSeconds,
    })
    .from(attempts)
    .where(
      and(
        eq(attempts.assignmentId, assignment.id),
        eq(attempts.userId, userId)
      )
    );

  const attemptMap: Record<string, (typeof userAttempts)[0]> = {};
  for (const a of userAttempts) {
    attemptMap[a.questionId] = a;
  }

  const quizQuestions = assignmentQuestions.map((q) => ({
    ...q,
    answerOptions: optionsMap[q.questionId] || [],
    attempt: attemptMap[q.questionId] || null,
  }));

  const completed = userAttempts.length >= assignmentQuestions.length;

  // Multi-quiz info
  const dailyLimit = await getDailyQuizLimit();
  const quizzesToday = await countUserQuizzesToday(userId);
  const canStartNew = completed && (dailyLimit === 0 || quizzesToday < dailyLimit);

  return NextResponse.json({
    assignment: {
      id: assignment.id,
      date: assignment.date,
      timeLimitSeconds: assignment.timeLimitSeconds,
    },
    questions: quizQuestions,
    completed,
    answeredCount: userAttempts.length,
    totalCount: assignmentQuestions.length,
    canStartNew,
    quizzesToday,
    dailyLimit,
  });
}
