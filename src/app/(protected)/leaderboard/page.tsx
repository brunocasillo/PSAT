"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Loading leaderboard...</p>
      </div>
    );
  }

  const medals = ["", "🥇", "🥈", "🥉"];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Leaderboard</h1>
          <Link href="/dashboard" className="text-sm text-blue-600 hover:underline">
            Back to Dashboard
          </Link>
        </div>

        {!data || data.leaderboard.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <p className="text-gray-500">
              No data yet. Complete quizzes to appear on the leaderboard!
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-gray-600">
                <tr>
                  <th className="px-4 py-3 font-medium w-16">Rank</th>
                  <th className="px-4 py-3 font-medium">Student</th>
                  <th className="px-4 py-3 font-medium text-center w-24">Correct</th>
                  <th className="px-4 py-3 font-medium text-center w-24">Accuracy</th>
                  <th className="px-4 py-3 font-medium text-center w-24">Quizzes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.leaderboard.map((entry) => {
                  const isMe = entry.userId === data.currentUserId;
                  return (
                    <tr
                      key={entry.userId}
                      className={isMe ? "bg-blue-50" : "hover:bg-gray-50"}
                    >
                      <td className="px-4 py-3">
                        <span className="font-medium text-gray-900">
                          {medals[entry.rank] || `#${entry.rank}`}
                          {entry.rank <= 3 ? "" : ""}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`font-medium ${isMe ? "text-blue-700" : "text-gray-900"}`}>
                          {entry.name}
                          {isMe && (
                            <span className="ml-2 text-xs bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded">
                              You
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-gray-700 font-medium">
                        {entry.totalCorrect}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`font-medium ${
                            entry.accuracy >= 80
                              ? "text-green-600"
                              : entry.accuracy >= 60
                              ? "text-yellow-600"
                              : "text-red-600"
                          }`}
                        >
                          {entry.accuracy}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-gray-600">
                        {entry.quizzesCompleted}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
