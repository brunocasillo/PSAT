"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import MathText from "@/components/math-text";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface QuizQuestion {
  position: number;
  questionId: string;
  section: string;
  topic: string;
  difficulty: string;
  questionType: string;
  passage: string | null;
  questionText: string;
  correctAnswer: string;
  explanation: string;
  answerOptions: { label: string; optionText: string }[];
  attempt: {
    studentAnswer: string | null;
    isCorrect: boolean;
    timeSpentSeconds: number | null;
  } | null;
}

interface QuizData {
  assignment: { id: string; date: string; timeLimitSeconds: number };
  questions: QuizQuestion[];
  completed: boolean;
}

export default function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/quiz/today")
      .then((res) => res.json())
      .then(setQuiz)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-muted/40 flex items-center justify-center">
        <p className="text-muted-foreground">Loading results...</p>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="min-h-screen bg-muted/40 p-8 text-center">
        <p className="text-muted-foreground">Results not found.</p>
      </div>
    );
  }

  const answered = quiz.questions.filter((q) => q.attempt);
  const correct = answered.filter((q) => q.attempt?.isCorrect);
  const score = answered.length > 0 ? Math.round((correct.length / quiz.questions.length) * 100) : 0;
  const totalTime = answered.reduce(
    (sum, q) => sum + (q.attempt?.timeSpentSeconds || 0),
    0
  );

  const scoreColor =
    score >= 80
      ? "text-green-600"
      : score >= 60
      ? "text-yellow-600"
      : "text-destructive";

  return (
    <div className="min-h-screen bg-muted/40 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Quiz Results</h1>
          <Button asChild variant="ghost" size="sm">
            <Link href="/practice">Back to Practice</Link>
          </Button>
        </div>

        {/* Score summary */}
        <Card className="mb-6">
          <CardContent className="p-8 text-center">
            <div className={`text-5xl font-bold mb-2 ${scoreColor}`}>
              {score}%
            </div>
            <p className="text-muted-foreground">
              {correct.length} of {quiz.questions.length} correct
            </p>
            <div className="flex justify-center gap-8 mt-4 text-sm text-muted-foreground">
              <span>
                Time: {Math.floor(totalTime / 60)}m {totalTime % 60}s
              </span>
              <span>
                Avg:{" "}
                {answered.length > 0
                  ? Math.round(totalTime / answered.length)
                  : 0}
                s per question
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Per-question breakdown */}
        <div className="space-y-4">
          {quiz.questions.map((q, i) => {
            const attempt = q.attempt;
            const isCorrect = attempt?.isCorrect;
            const isSkipped = attempt && attempt.studentAnswer === null;

            return (
              <Card key={q.questionId} className="overflow-hidden">
                {/* Header */}
                <CardHeader
                  className={`px-5 py-3 flex flex-row items-center justify-between ${
                    isCorrect
                      ? "bg-green-50 border-l-4 border-green-500"
                      : isSkipped
                      ? "bg-muted/50 border-l-4 border-muted-foreground/40"
                      : "bg-red-50 border-l-4 border-red-500"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-muted-foreground">
                      Q{i + 1}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {q.section === "reading_writing" ? "R&W" : "Math"} · {q.topic}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {attempt?.timeSpentSeconds != null && (
                      <span className="text-xs text-muted-foreground">
                        {attempt.timeSpentSeconds}s
                      </span>
                    )}
                    <Badge
                      variant={
                        isCorrect ? "default" : isSkipped ? "secondary" : "destructive"
                      }
                    >
                      {isCorrect ? "Correct" : isSkipped ? "Skipped" : "Incorrect"}
                    </Badge>
                  </div>
                </CardHeader>

                {/* Question */}
                <CardContent className="p-5">
                  {q.passage && (
                    <p className="text-sm text-muted-foreground bg-blue-50 p-3 rounded-lg mb-3 leading-relaxed">
                      {q.passage.slice(0, 200)}
                      {q.passage.length > 200 ? "..." : ""}
                    </p>
                  )}

                  <p className="mb-3">
                    <MathText text={q.questionText} />
                  </p>

                  {/* Options */}
                  {q.questionType === "multiple_choice" && (
                    <div className="space-y-1.5 mb-3">
                      {q.answerOptions.map((opt) => {
                        let cls = "text-sm px-3 py-1.5 rounded ";
                        if (opt.label === q.correctAnswer) {
                          cls += "bg-green-50 text-green-800 font-medium";
                        } else if (
                          opt.label === attempt?.studentAnswer &&
                          !isCorrect
                        ) {
                          cls += "bg-red-50 text-red-800 line-through";
                        } else {
                          cls += "text-muted-foreground";
                        }
                        return (
                          <div key={opt.label} className={cls}>
                            <span className="font-medium mr-2">{opt.label}.</span>
                            <MathText text={opt.optionText} />
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {q.questionType === "grid_in" && (
                    <div className="text-sm mb-3">
                      <span className="text-muted-foreground">Your answer: </span>
                      <span className={isCorrect ? "text-green-700 font-medium" : "text-red-700 line-through"}>
                        {attempt?.studentAnswer || "(skipped)"}
                      </span>
                      {!isCorrect && (
                        <>
                          <span className="text-muted-foreground"> → Correct: </span>
                          <span className="text-green-700 font-medium">
                            {q.correctAnswer}
                          </span>
                        </>
                      )}
                    </div>
                  )}

                  {/* Explanation */}
                  <div className="bg-muted/50 rounded-lg p-3 text-sm">
                    <span className="font-medium">Explanation: </span>
                    <MathText text={q.explanation} />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="text-center mt-8">
          <Button asChild variant="ghost">
            <Link href="/dashboard">Back to Dashboard</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
