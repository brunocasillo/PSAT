"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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
        <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>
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
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {cards.map((card) => (
          <Card key={card.label}>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground mb-1">{card.label}</p>
              <p className={`text-3xl font-bold ${card.color}`}>{card.value}</p>
              {card.href && (
                <Link href={card.href} className="text-xs text-primary hover:underline mt-2 inline-block">
                  View all
                </Link>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent quizzes */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Quizzes</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {metrics.recentQuizzes.length === 0 ? (
            <div className="p-5 text-center text-muted-foreground text-sm">
              No quizzes generated yet.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-center">Students</TableHead>
                  <TableHead className="text-center">Attempts</TableHead>
                  <TableHead className="text-center">Accuracy</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {metrics.recentQuizzes.map((quiz) => (
                  <TableRow key={quiz.date}>
                    <TableCell>
                      {new Date(quiz.date + "T12:00:00").toLocaleDateString("en-US", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}
                    </TableCell>
                    <TableCell className="text-center text-muted-foreground">
                      {quiz.students}
                    </TableCell>
                    <TableCell className="text-center text-muted-foreground">
                      {quiz.attempts}
                    </TableCell>
                    <TableCell className="text-center">
                      <span
                        className={`font-medium ${
                          quiz.accuracy >= 80
                            ? "text-green-600"
                            : quiz.accuracy >= 60
                            ? "text-yellow-600"
                            : quiz.attempts > 0
                            ? "text-destructive"
                            : "text-muted-foreground"
                        }`}
                      >
                        {quiz.attempts > 0 ? `${quiz.accuracy}%` : "\u2014"}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
