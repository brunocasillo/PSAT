"use client";

import { useState, useEffect } from "react";

interface Stats {
  overall: {
    totalAnswered: number;
    totalCorrect: number;
    accuracy: number;
    avgTimeSeconds: number;
  };
  quizzesCompleted: number;
  streak: number;
}

export default function DashboardStats() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetch("/api/stats/me")
      .then((res) => res.json())
      .then(setStats);
  }, []);

  if (!stats) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl shadow-sm p-5 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-20 mb-3" />
            <div className="h-8 bg-gray-200 rounded w-16" />
          </div>
        ))}
      </div>
    );
  }

  const cards = [
    {
      label: "Quizzes Done",
      value: stats.quizzesCompleted,
      sub: `${stats.overall.totalAnswered} questions`,
    },
    {
      label: "Accuracy",
      value: `${stats.overall.accuracy}%`,
      sub: `${stats.overall.totalCorrect}/${stats.overall.totalAnswered} correct`,
    },
    {
      label: "Streak",
      value: `${stats.streak} day${stats.streak !== 1 ? "s" : ""}`,
      sub: stats.streak > 0 ? "Keep it going!" : "Start today!",
    },
    {
      label: "Avg Time",
      value: `${stats.overall.avgTimeSeconds}s`,
      sub: "per question",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div key={card.label} className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-sm text-gray-500 mb-1">{card.label}</p>
          <p className="text-2xl font-bold text-gray-900">{card.value}</p>
          <p className="text-xs text-gray-400 mt-1">{card.sub}</p>
        </div>
      ))}
    </div>
  );
}
