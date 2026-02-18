import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";

export default async function Home() {
  const session = await auth();

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center max-w-lg">
        <h1 className="text-4xl font-bold text-gray-900 mb-3">
          PSAT Study Club
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          Daily practice quizzes, track your progress, and compete with your study group.
        </p>

        <div className="flex gap-4 justify-center">
          <Link
            href="/login"
            className="px-8 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="px-8 py-3 bg-white text-gray-700 border border-gray-300 rounded-xl font-medium hover:bg-gray-50 transition-colors"
          >
            Register
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-3 gap-6 text-center">
          <div>
            <div className="text-2xl font-bold text-blue-600">5</div>
            <div className="text-sm text-gray-500">Questions daily</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-600">90s</div>
            <div className="text-sm text-gray-500">Per question</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-600">100%</div>
            <div className="text-sm text-gray-500">Free</div>
          </div>
        </div>
      </div>
    </div>
  );
}
