"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Loading today&apos;s quiz...</p>
      </div>
    );
  }

  if (!quiz || !quiz.assignment) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Daily Practice</h1>
          <p className="text-gray-600">No questions available yet. Ask your admin to add some!</p>
        </div>
      </div>
    );
  }

  const { assignment, completed, answeredCount, totalCount } = quiz;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Daily Practice</h1>
        <p className="text-gray-600 mb-8">
          {new Date(assignment.date + "T12:00:00").toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>

        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          {completed ? (
            <>
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Quiz Completed!</h2>
              <p className="text-gray-600 mb-6">
                You answered all {totalCount} questions.
              </p>
              <Link
                href={`/practice/${assignment.id}/results`}
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                View Results
              </Link>
            </>
          ) : answeredCount > 0 ? (
            <>
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Quiz In Progress</h2>
              <p className="text-gray-600 mb-6">
                {answeredCount} of {totalCount} questions answered.
              </p>
              <Link
                href={`/practice/${assignment.id}`}
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Continue Quiz
              </Link>
            </>
          ) : (
            <>
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Ready to Start</h2>
              <p className="text-gray-600 mb-2">
                {totalCount} questions &middot; {assignment.timeLimitSeconds}s per question
              </p>
              <p className="text-sm text-gray-500 mb-6">
                Mix of Math and Reading &amp; Writing
              </p>
              <Link
                href={`/practice/${assignment.id}`}
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Start Quiz
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
