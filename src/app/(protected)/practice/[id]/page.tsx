"use client";

import { useState, useEffect, useCallback, useRef, use } from "react";
import { useRouter } from "next/navigation";
import MathText from "@/components/math-text";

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
    fetch("/api/quiz/today")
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Loading quiz...</p>
      </div>
    );
  }

  const timerColor =
    timeLeft <= 10 ? "text-red-600" : timeLeft <= 30 ? "text-yellow-600" : "text-gray-700";

  const answeredCount = quiz.questions.filter((q) => q.attempt).length;
  const progressPct = (answeredCount / quiz.questions.length) * 100;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Question {currentIndex + 1} of {quiz.questions.length}
          </div>
          <div className={`text-lg font-mono font-bold ${timerColor}`}>
            {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}
          </div>
          <div className="text-sm text-gray-600">
            <span className="capitalize">
              {currentQuestion.section === "reading_writing" ? "R&W" : "Math"}
            </span>
            {" · "}
            <span className="capitalize">{currentQuestion.difficulty}</span>
          </div>
        </div>
        {/* Progress bar */}
        <div className="max-w-3xl mx-auto mt-2">
          <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Question content */}
      <div className="max-w-3xl mx-auto p-6">
        {/* Passage */}
        {currentQuestion.passage && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 mb-6">
            <p className="text-sm text-blue-900 leading-relaxed whitespace-pre-wrap">
              {currentQuestion.passage}
            </p>
          </div>
        )}

        {/* Question text */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <p className="text-gray-900 text-lg leading-relaxed">
            <MathText text={currentQuestion.questionText} />
          </p>
        </div>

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
                  optionClass += "border-gray-200 bg-gray-50 opacity-50";
                }
              } else if (opt.label === selectedAnswer) {
                optionClass += "border-blue-500 bg-blue-50";
              } else {
                optionClass +=
                  "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50";
              }

              return (
                <button
                  key={opt.label}
                  onClick={() => !feedback && setSelectedAnswer(opt.label)}
                  disabled={!!feedback}
                  className={optionClass}
                >
                  <span className="font-medium text-gray-500 mr-3">
                    {opt.label}.
                  </span>
                  <MathText text={opt.optionText} className="text-gray-900" />
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mb-6">
            <input
              type="text"
              value={gridAnswer}
              onChange={(e) => !feedback && setGridAnswer(e.target.value)}
              disabled={!!feedback}
              placeholder="Type your answer..."
              className="w-full max-w-xs px-4 py-3 border-2 border-gray-200 rounded-xl text-lg text-gray-900 focus:outline-none focus:border-blue-500"
            />
          </div>
        )}

        {/* Feedback */}
        {feedback && (
          <div
            className={`rounded-xl p-5 mb-6 ${
              feedback.isCorrect
                ? "bg-green-50 border border-green-200"
                : "bg-red-50 border border-red-200"
            }`}
          >
            <p
              className={`font-semibold mb-2 ${
                feedback.isCorrect ? "text-green-700" : "text-red-700"
              }`}
            >
              {feedback.isCorrect ? "Correct!" : `Incorrect — Answer: ${feedback.correctAnswer}`}
            </p>
            <p className="text-sm text-gray-700 leading-relaxed">
              <MathText text={currentQuestion.explanation} />
            </p>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-3">
          {!feedback ? (
            <button
              onClick={handleSubmit}
              disabled={
                submitting ||
                (currentQuestion.questionType === "multiple_choice"
                  ? !selectedAnswer
                  : !gridAnswer.trim())
              }
              className="px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? "Submitting..." : "Submit Answer"}
            </button>
          ) : (
            <button
              onClick={goToNext}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
            >
              {answeredCount >= quiz.questions.length
                ? "View Results"
                : "Next Question"}
            </button>
          )}

          {!feedback && (
            <button
              onClick={() => submitAnswer(null)}
              disabled={submitting}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-300 transition-colors"
            >
              Skip
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
