"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, Zap } from "lucide-react";

interface QuizStatus {
  assignment: { id: string; date: string; timeLimitSeconds: number };
  completed: boolean;
  answeredCount: number;
  totalCount: number;
}

export default function PracticePage() {
  const [quiz, setQuiz] = useState<QuizStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/quiz/today")
      .then((res) => res.json())
      .then(setQuiz)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-muted/40 flex items-center justify-center">
        <p className="text-muted-foreground">Loading today&apos;s quiz...</p>
      </div>
    );
  }

  if (!quiz || !quiz.assignment) {
    return (
      <div className="min-h-screen bg-muted/40 p-8">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold mb-4">Daily Practice</h1>
          <p className="text-muted-foreground">No questions available yet. Ask your admin to add some!</p>
        </div>
      </div>
    );
  }

  const { assignment, completed, answeredCount, totalCount } = quiz;

  return (
    <div className="min-h-screen bg-muted/40 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-2">Daily Practice</h1>
        <p className="text-muted-foreground mb-8">
          {new Date(assignment.date + "T12:00:00").toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>

        <Card>
          <CardContent className="p-8 text-center">
            {completed ? (
              <>
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <h2 className="text-xl font-semibold mb-2">Quiz Completed!</h2>
                <p className="text-muted-foreground mb-6">
                  You answered all {totalCount} questions.
                </p>
                <Button asChild>
                  <Link href={`/practice/${assignment.id}/results`}>
                    View Results
                  </Link>
                </Button>
              </>
            ) : answeredCount > 0 ? (
              <>
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-yellow-600" />
                </div>
                <h2 className="text-xl font-semibold mb-2">Quiz In Progress</h2>
                <p className="text-muted-foreground mb-6">
                  {answeredCount} of {totalCount} questions answered.
                </p>
                <Button asChild>
                  <Link href={`/practice/${assignment.id}`}>
                    Continue Quiz
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Zap className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-xl font-semibold mb-2">Ready to Start</h2>
                <p className="text-muted-foreground mb-2">
                  {totalCount} questions &middot; {assignment.timeLimitSeconds}s per question
                </p>
                <p className="text-sm text-muted-foreground mb-6">
                  Mix of Math and Reading &amp; Writing
                </p>
                <Button asChild>
                  <Link href={`/practice/${assignment.id}`}>
                    Start Quiz
                  </Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
