"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";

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
          <Card key={i}>
            <CardContent className="p-5 animate-pulse">
              <div className="h-4 bg-muted rounded w-20 mb-3" />
              <div className="h-8 bg-muted rounded w-16" />
            </CardContent>
          </Card>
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
        <Card key={card.label}>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground mb-1">{card.label}</p>
            <p className="text-2xl font-bold">{card.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{card.sub}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
