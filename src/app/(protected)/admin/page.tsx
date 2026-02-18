"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface Metrics {
  students: number;
  questions: number;
  quizzes: number;
  totalAttempts: number;
  avgAccuracy: number;
  recentQuizzes: {
    date: string;
    attempts: number;
    correct: number;
    students: number;
    accuracy: number;
  }[];
}

export default function AdminDashboardPage() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/metrics")
      .then((res) => res.json())
      .then(setMetrics)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm p-5 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-20 mb-3" />
              <div className="h-8 bg-gray-200 rounded w-16" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!metrics) return null;

  const cards = [
    { label: "Students", value: metrics.students, href: "/admin/students", color: "text-blue-600" },
    { label: "Questions", value: metrics.questions, href: "/admin/questions", color: "text-green-600" },
    { label: "Quizzes Generated", value: metrics.quizzes, href: null, color: "text-purple-600" },
    { label: "Avg Accuracy", value: `${metrics.avgAccuracy}%`, href: null, color: "text-yellow-600" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl shadow-sm p-5">
            <p className="text-sm text-gray-500 mb-1">{card.label}</p>
            <p className={`text-3xl font-bold ${card.color}`}>{card.value}</p>
            {card.href && (
              <Link href={card.href} className="text-xs text-blue-600 hover:underline mt-2 inline-block">
                View all
              </Link>
            )}
          </div>
        ))}
      </div>

      {/* Recent quizzes */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Recent Quizzes</h2>
        </div>
        {metrics.recentQuizzes.length === 0 ? (
          <div className="p-5 text-center text-gray-500 text-sm">
            No quizzes generated yet.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-600">
              <tr>
                <th className="px-5 py-2 font-medium">Date</th>
                <th className="px-5 py-2 font-medium text-center">Students</th>
                <th className="px-5 py-2 font-medium text-center">Attempts</th>
                <th className="px-5 py-2 font-medium text-center">Accuracy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {metrics.recentQuizzes.map((quiz) => (
                <tr key={quiz.date} className="hover:bg-gray-50">
                  <td className="px-5 py-3 text-gray-900">
                    {new Date(quiz.date + "T12:00:00").toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                  <td className="px-5 py-3 text-center text-gray-600">
                    {quiz.students}
                  </td>
                  <td className="px-5 py-3 text-center text-gray-600">
                    {quiz.attempts}
                  </td>
                  <td className="px-5 py-3 text-center">
                    <span
                      className={`font-medium ${
                        quiz.accuracy >= 80
                          ? "text-green-600"
                          : quiz.accuracy >= 60
                          ? "text-yellow-600"
                          : quiz.attempts > 0
                          ? "text-red-600"
                          : "text-gray-400"
                      }`}
                    >
                      {quiz.attempts > 0 ? `${quiz.accuracy}%` : "—"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
