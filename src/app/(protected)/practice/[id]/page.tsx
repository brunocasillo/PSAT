"use client";

import { useState, useEffect, useCallback, useRef, use } from "react";
import { useRouter } from "next/navigation";
import MathText from "@/components/math-text";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircle, XCircle } from "lucide-react";

interface AnswerOption {
  label: string;
  optionText: string;
}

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
  answerOptions: AnswerOption[];
  attempt: { studentAnswer: string | null; isCorrect: boolean } | null;
}

interface QuizData {
  assignment: { id: string; date: string; timeLimitSeconds: number };
  questions: QuizQuestion[];
  completed: boolean;
  answeredCount: number;
}

export default function QuizSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: assignmentId } = use(params);
  const router = useRouter();

  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [gridAnswer, setGridAnswer] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    correctAnswer: string;
  } | null>(null);
  const startTimeRef = useRef(Date.now());
  const submittingRef = useRef(false);

  useEffect(() => {
    fetch(`/api/quiz/${assignmentId}`)
      .then((res) => res.json())
      .then((data: QuizData) => {
        if (data.completed) {
          router.push(`/practice/${assignmentId}/results`);
          return;
        }
        setQuiz(data);
        // Find first unanswered question
        const firstUnanswered = data.questions.findIndex((q) => !q.attempt);
        setCurrentIndex(firstUnanswered >= 0 ? firstUnanswered : 0);
        setTimeLeft(data.assignment.timeLimitSeconds);
        startTimeRef.current = Date.now();
      });
  }, [assignmentId, router]);

  const currentQuestion = quiz?.questions[currentIndex];

  const submitAnswer = useCallback(
    async (answer: string | null) => {
      if (!quiz || !currentQuestion || submittingRef.current || feedback) return;
      submittingRef.current = true;
      setSubmitting(true);

      const timeSpent = Math.round((Date.now() - startTimeRef.current) / 1000);

      try {
        const res = await fetch("/api/quiz/answer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            assignmentId: quiz.assignment.id,
            questionId: currentQuestion.questionId,
            studentAnswer: answer,
            timeSpentSeconds: Math.min(timeSpent, quiz.assignment.timeLimitSeconds),
          }),
        });

        const data = await res.json();

        if (res.ok) {
          // Update the local quiz state so this question is marked as answered
          setQuiz((prev) => {
            if (!prev) return prev;
            const updatedQuestions = prev.questions.map((q, i) =>
              i === currentIndex
                ? { ...q, attempt: { studentAnswer: answer, isCorrect: data.isCorrect } }
                : q
            );
            return { ...prev, questions: updatedQuestions };
          });

          setFeedback({
            isCorrect: data.isCorrect,
            correctAnswer: data.correctAnswer,
          });
        }
      } finally {
        submittingRef.current = false;
        setSubmitting(false);
      }
    },
    [quiz, currentQuestion, currentIndex, feedback]
  );

  // Keep a ref to the latest submitAnswer so the timer doesn't re-create
  const submitAnswerRef = useRef(submitAnswer);
  submitAnswerRef.current = submitAnswer;

  // Keep refs for selected/grid answers so timer can read latest values
  const selectedAnswerRef = useRef(selectedAnswer);
  selectedAnswerRef.current = selectedAnswer;
  const gridAnswerRef = useRef(gridAnswer);
  gridAnswerRef.current = gridAnswer;

  // Timer — only depends on quiz and currentIndex to avoid re-creation
  useEffect(() => {
    if (!quiz || feedback) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          // Auto-submit on timeout using refs to get latest values
          submitAnswerRef.current(
            selectedAnswerRef.current || gridAnswerRef.current || null
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [quiz, currentIndex, feedback]);

  function goToNext() {
    if (!quiz) return;

    // Count how many are answered (including the one we just answered via feedback)
    const totalAnswered = quiz.questions.filter((q) => q.attempt).length;

    if (totalAnswered >= quiz.questions.length) {
      router.push(`/practice/${assignmentId}/results`);
      return;
    }

    // Find next unanswered after current
    const nextUnanswered = quiz.questions.findIndex(
      (q, i) => i > currentIndex && !q.attempt
    );

    if (nextUnanswered >= 0) {
      setCurrentIndex(nextUnanswered);
    } else {
      // Wrap around: find any unanswered
      const anyUnanswered = quiz.questions.findIndex((q) => !q.attempt);
      if (anyUnanswered >= 0) {
        setCurrentIndex(anyUnanswered);
      } else {
        router.push(`/practice/${assignmentId}/results`);
        return;
      }
    }

    // Reset state for new question
    setSelectedAnswer(null);
    setGridAnswer("");
    setFeedback(null);
    setTimeLeft(quiz.assignment.timeLimitSeconds);
    startTimeRef.current = Date.now();
  }

  function handleSubmit() {
    if (currentQuestion?.questionType === "grid_in") {
      submitAnswer(gridAnswer || null);
    } else {
      submitAnswer(selectedAnswer);
    }
  }

  if (!quiz || !currentQuestion) {
    return (
      <div className="min-h-screen bg-muted/40 flex items-center justify-center">
        <p className="text-muted-foreground">Loading quiz...</p>
      </div>
    );
  }

  const timerColor =
    timeLeft <= 10 ? "text-destructive" : timeLeft <= 30 ? "text-yellow-600" : "text-foreground";

  const answeredCount = quiz.questions.filter((q) => q.attempt).length;
  const progressPct = (answeredCount / quiz.questions.length) * 100;

  return (
    <div className="min-h-screen bg-muted/40">
      {/* Top bar */}
      <div className="bg-background border-b px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Question {currentIndex + 1} of {quiz.questions.length}
          </div>
          <div className={`text-lg font-mono font-bold ${timerColor}`}>
            {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline">
              {currentQuestion.section === "reading_writing" ? "R&W" : "Math"}
            </Badge>
            <Badge variant="secondary" className="capitalize">
              {currentQuestion.difficulty}
            </Badge>
          </div>
        </div>
        {/* Progress bar */}
        <div className="max-w-3xl mx-auto mt-2">
          <Progress value={progressPct} className="h-1.5" />
        </div>
      </div>

      {/* Question content */}
      <div className="max-w-3xl mx-auto p-6">
        {/* Passage */}
        {currentQuestion.passage && (
          <Card className="mb-6 border-blue-200 bg-blue-50/50">
            <CardContent className="p-5">
              <p className="text-sm leading-relaxed whitespace-pre-wrap">
                {currentQuestion.passage}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Question text */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <p className="text-lg leading-relaxed">
              <MathText text={currentQuestion.questionText} />
            </p>
          </CardContent>
        </Card>

        {/* Answer options */}
        {currentQuestion.questionType === "multiple_choice" ? (
          <div className="space-y-3 mb-6">
            {currentQuestion.answerOptions.map((opt) => {
              let optionClass =
                "w-full text-left p-4 rounded-xl border-2 transition-all ";

              if (feedback) {
                if (opt.label === feedback.correctAnswer) {
                  optionClass += "border-green-500 bg-green-50";
                } else if (
                  opt.label === selectedAnswer &&
                  !feedback.isCorrect
                ) {
                  optionClass += "border-red-500 bg-red-50";
                } else {
                  optionClass += "border-muted bg-muted/50 opacity-50";
                }
              } else if (opt.label === selectedAnswer) {
                optionClass += "border-primary bg-primary/5";
              } else {
                optionClass +=
                  "border-border bg-background hover:border-muted-foreground/30 hover:bg-muted/50";
              }

              return (
                <button
                  key={opt.label}
                  onClick={() => !feedback && setSelectedAnswer(opt.label)}
                  disabled={!!feedback}
                  className={optionClass}
                >
                  <span className="font-medium text-muted-foreground mr-3">
                    {opt.label}.
                  </span>
                  <MathText text={opt.optionText} />
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mb-6">
            <Input
              type="text"
              value={gridAnswer}
              onChange={(e) => !feedback && setGridAnswer(e.target.value)}
              disabled={!!feedback}
              placeholder="Type your answer..."
              className="max-w-xs text-lg h-12"
            />
          </div>
        )}

        {/* Feedback */}
        {feedback && (
          <Alert variant={feedback.isCorrect ? "default" : "destructive"} className="mb-6">
            {feedback.isCorrect ? (
              <CheckCircle className="h-4 w-4" />
            ) : (
              <XCircle className="h-4 w-4" />
            )}
            <AlertTitle>
              {feedback.isCorrect ? "Correct!" : `Incorrect — Answer: ${feedback.correctAnswer}`}
            </AlertTitle>
            <AlertDescription className="mt-1">
              <MathText text={currentQuestion.explanation} />
            </AlertDescription>
          </Alert>
        )}

        {/* Action buttons */}
        <div className="flex gap-3">
          {!feedback ? (
            <Button
              onClick={handleSubmit}
              disabled={
                submitting ||
                (currentQuestion.questionType === "multiple_choice"
                  ? !selectedAnswer
                  : !gridAnswer.trim())
              }
            >
              {submitting ? "Submitting..." : "Submit Answer"}
            </Button>
          ) : (
            <Button onClick={goToNext}>
              {answeredCount >= quiz.questions.length
                ? "View Results"
                : "Next Question"}
            </Button>
          )}

          {!feedback && (
            <Button
              variant="secondary"
              onClick={() => submitAnswer(null)}
              disabled={submitting}
            >
              Skip
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
