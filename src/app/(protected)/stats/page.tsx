"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface StatsData {
  overall: {
    totalAnswered: number;
    totalCorrect: number;
    accuracy: number;
    avgTimeSeconds: number;
  };
  quizzesCompleted: number;
  streak: number;
  bySection: { section: string; total: number; correct: number; accuracy: number }[];
  byTopic: { topic: string; section: string; total: number; correct: number; accuracy: number }[];
  byDifficulty: { difficulty: string; total: number; correct: number; accuracy: number }[];
  history: { date: string; total: number; correct: number; accuracy: number }[];
}

const COLORS = {
  blue: "#3b82f6",
  green: "#22c55e",
  yellow: "#eab308",
  red: "#ef4444",
  purple: "#a855f7",
  cyan: "#06b6d4",
  orange: "#f97316",
  pink: "#ec4899",
};

const TOPIC_COLORS = Object.values(COLORS);

const difficultyColor: Record<string, string> = {
  easy: COLORS.green,
  medium: COLORS.yellow,
  hard: COLORS.red,
};

export default function StatsPage() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/stats/me")
      .then((res) => res.json())
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Loading stats...</p>
      </div>
    );
  }

  if (!stats || stats.overall.totalAnswered === 0) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">My Stats</h1>
          <p className="text-gray-600 mb-6">
            No data yet. Complete your first quiz to see your stats!
          </p>
          <Link
            href="/practice"
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
          >
            Take a Quiz
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">My Stats</h1>
          <Link href="/dashboard" className="text-sm text-blue-600 hover:underline">
            Back to Dashboard
          </Link>
        </div>

        {/* Overview cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-5">
            <p className="text-sm text-gray-500">Total Questions</p>
            <p className="text-2xl font-bold text-gray-900">{stats.overall.totalAnswered}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-5">
            <p className="text-sm text-gray-500">Accuracy</p>
            <p className="text-2xl font-bold text-gray-900">{stats.overall.accuracy}%</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-5">
            <p className="text-sm text-gray-500">Streak</p>
            <p className="text-2xl font-bold text-gray-900">{stats.streak} days</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-5">
            <p className="text-sm text-gray-500">Avg Time</p>
            <p className="text-2xl font-bold text-gray-900">{stats.overall.avgTimeSeconds}s</p>
          </div>
        </div>

        {/* Accuracy over time */}
        {stats.history.length > 1 && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Accuracy Over Time</h2>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={stats.history}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12 }}
                  tickFormatter={(d) => {
                    const date = new Date(d + "T12:00:00");
                    return `${date.getMonth() + 1}/${date.getDate()}`;
                  }}
                />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} unit="%" />
                <Tooltip
                  formatter={(value) => [`${value}%`, "Accuracy"]}
                  labelFormatter={(d) => {
                    const date = new Date(d + "T12:00:00");
                    return date.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    });
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="accuracy"
                  stroke={COLORS.blue}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* By Section */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">By Section</h2>
            {stats.bySection.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={stats.bySection} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
                  <YAxis
                    type="category"
                    dataKey="section"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(s) => (s === "math" ? "Math" : "R&W")}
                    width={40}
                  />
                  <Tooltip formatter={(value) => [`${value}%`, "Accuracy"]} />
                  <Bar dataKey="accuracy" radius={[0, 4, 4, 0]}>
                    {stats.bySection.map((_, i) => (
                      <Cell key={i} fill={i === 0 ? COLORS.blue : COLORS.purple} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500 text-sm">No data yet</p>
            )}
          </div>

          {/* By Difficulty */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">By Difficulty</h2>
            {stats.byDifficulty.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={stats.byDifficulty} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
                  <YAxis
                    type="category"
                    dataKey="difficulty"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(d) => d.charAt(0).toUpperCase() + d.slice(1)}
                    width={60}
                  />
                  <Tooltip formatter={(value) => [`${value}%`, "Accuracy"]} />
                  <Bar dataKey="accuracy" radius={[0, 4, 4, 0]}>
                    {stats.byDifficulty.map((entry) => (
                      <Cell key={entry.difficulty} fill={difficultyColor[entry.difficulty] || COLORS.blue} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500 text-sm">No data yet</p>
            )}
          </div>
        </div>

        {/* By Topic */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">By Topic</h2>
          {stats.byTopic.length > 0 ? (
            <ResponsiveContainer width="100%" height={Math.max(200, stats.byTopic.length * 40)}>
              <BarChart data={stats.byTopic} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
                <YAxis
                  type="category"
                  dataKey="topic"
                  tick={{ fontSize: 11 }}
                  width={180}
                />
                <Tooltip
                  formatter={(value) => [`${value}%`, "Accuracy"]}
                  labelFormatter={(label) => label}
                />
                <Bar dataKey="accuracy" radius={[0, 4, 4, 0]}>
                  {stats.byTopic.map((_, i) => (
                    <Cell key={i} fill={TOPIC_COLORS[i % TOPIC_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-sm">No data yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
