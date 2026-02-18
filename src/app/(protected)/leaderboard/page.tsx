"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  totalAnswered: number;
  totalCorrect: number;
  accuracy: number;
  quizzesCompleted: number;
}

interface LeaderboardData {
  leaderboard: LeaderboardEntry[];
  currentUserId: string;
}

export default function LeaderboardPage() {
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/stats/leaderboard")
      .then((res) => res.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-muted/40 flex items-center justify-center">
        <p className="text-muted-foreground">Loading leaderboard...</p>
      </div>
    );
  }

  const medals = ["", "\u{1F947}", "\u{1F948}", "\u{1F949}"];

  return (
    <div className="min-h-screen bg-muted/40 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Leaderboard</h1>
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard">Back to Dashboard</Link>
          </Button>
        </div>

        {!data || data.leaderboard.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">
                No data yet. Complete quizzes to appear on the leaderboard!
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="sr-only">
              <CardTitle>Rankings</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">Rank</TableHead>
                    <TableHead>Student</TableHead>
                    <TableHead className="text-center w-24">Correct</TableHead>
                    <TableHead className="text-center w-24">Accuracy</TableHead>
                    <TableHead className="text-center w-24">Quizzes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.leaderboard.map((entry) => {
                    const isMe = entry.userId === data.currentUserId;
                    return (
                      <TableRow
                        key={entry.userId}
                        className={isMe ? "bg-primary/5" : ""}
                      >
                        <TableCell className="font-medium">
                          {medals[entry.rank] || `#${entry.rank}`}
                        </TableCell>
                        <TableCell>
                          <span className={`font-medium ${isMe ? "text-primary" : ""}`}>
                            {entry.name}
                            {isMe && (
                              <Badge variant="secondary" className="ml-2">
                                You
                              </Badge>
                            )}
                          </span>
                        </TableCell>
                        <TableCell className="text-center font-medium">
                          {entry.totalCorrect}
                        </TableCell>
                        <TableCell className="text-center">
                          <span
                            className={`font-medium ${
                              entry.accuracy >= 80
                                ? "text-green-600"
                                : entry.accuracy >= 60
                                ? "text-yellow-600"
                                : "text-destructive"
                            }`}
                          >
                            {entry.accuracy}%
                          </span>
                        </TableCell>
                        <TableCell className="text-center text-muted-foreground">
                          {entry.quizzesCompleted}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
