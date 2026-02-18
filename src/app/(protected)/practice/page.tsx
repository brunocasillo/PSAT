"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, Zap, Plus } from "lucide-react";

interface QuizStatus {
  assignment: { id: string; date: string; timeLimitSeconds: number };
  completed: boolean;
  answeredCount: number;
  totalCount: number;
  canStartNew: boolean;
  quizzesToday: number;
  dailyLimit: number;
}

export default function PracticePage() {
  const router = useRouter();
  const [quiz, setQuiz] = useState<QuizStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    fetch("/api/quiz/today")
      .then((res) => res.json())
      .then(setQuiz)
      .finally(() => setLoading(false));
  }, []);

  async function handleStartNew() {
    setStarting(true);
    try {
      const res = await fetch("/api/quiz/start", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        router.push(`/practice/${data.assignment.id}`);
      }
    } finally {
      setStarting(false);
    }
  }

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

  const { assignment, completed, answeredCount, totalCount, canStartNew, quizzesToday, dailyLimit } = quiz;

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
          {quizzesToday > 0 && (
            <span className="ml-2">
              &middot; Quiz {quizzesToday}{dailyLimit > 0 ? ` of ${dailyLimit}` : ""} today
            </span>
          )}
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
                <div className="flex flex-col items-center gap-3">
                  <Button asChild>
                    <Link href={`/practice/${assignment.id}/results`}>
                      View Results
                    </Link>
                  </Button>
                  {canStartNew && (
                    <Button
                      variant="outline"
                      onClick={handleStartNew}
                      disabled={starting}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      {starting ? "Starting..." : "Start New Quiz"}
                    </Button>
                  )}
                </div>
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
                  {totalCount} questions &middot; {Math.floor(assignment.timeLimitSeconds / 60)}:{String(assignment.timeLimitSeconds % 60).padStart(2, "0")} total time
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
