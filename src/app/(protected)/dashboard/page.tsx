import { requireAuth } from "@/lib/session";
import Link from "next/link";
import DashboardStats from "./_components/dashboard-stats";
import { Card, CardContent } from "@/components/ui/card";

export default async function DashboardPage() {
  const session = await requireAuth();

  return (
    <div className="min-h-screen bg-muted/40">
      <div className="max-w-5xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">
            Welcome back, {session.user.name}!
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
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
          <Link href="/practice">
            <Card className="bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-1">Daily Quiz</h3>
                <p className="text-primary-foreground/80 text-sm">Take today&apos;s practice quiz</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/stats">
            <Card className="hover:border-primary/30 transition-colors">
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-1">My Stats</h3>
                <p className="text-muted-foreground text-sm">View detailed performance</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/leaderboard">
            <Card className="hover:border-primary/30 transition-colors">
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-1">Leaderboard</h3>
                <p className="text-muted-foreground text-sm">See how you rank</p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}
