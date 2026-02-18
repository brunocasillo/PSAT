import { requireAuth } from "@/lib/session";
import Link from "next/link";
import DashboardStats from "./_components/dashboard-stats";

export default async function DashboardPage() {
  const session = await requireAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {session.user.name}!
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        <DashboardStats />

        {/* Quick actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <Link
            href="/practice"
            className="bg-blue-600 text-white rounded-xl p-6 hover:bg-blue-700 transition-colors"
          >
            <h3 className="font-semibold text-lg mb-1">Daily Quiz</h3>
            <p className="text-blue-100 text-sm">Take today&apos;s practice quiz</p>
          </Link>
          <Link
            href="/stats"
            className="bg-white border border-gray-200 rounded-xl p-6 hover:border-gray-300 transition-colors"
          >
            <h3 className="font-semibold text-lg text-gray-900 mb-1">My Stats</h3>
            <p className="text-gray-500 text-sm">View detailed performance</p>
          </Link>
          <Link
            href="/leaderboard"
            className="bg-white border border-gray-200 rounded-xl p-6 hover:border-gray-300 transition-colors"
          >
            <h3 className="font-semibold text-lg text-gray-900 mb-1">Leaderboard</h3>
            <p className="text-gray-500 text-sm">See how you rank</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
