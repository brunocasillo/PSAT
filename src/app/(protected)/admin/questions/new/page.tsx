"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import QuestionForm from "../_components/question-form";
import type { CreateQuestionInput } from "@/lib/validators";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function NewQuestionPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(data: CreateQuestionInput) {
    setError("");
    setLoading(true);

    const res = await fetch("/api/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const json = await res.json();
      setError(json.error || "Failed to create question");
      setLoading(false);
      return;
    }

    router.push("/admin/questions");
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">New Question</h1>
      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <QuestionForm onSubmit={handleSubmit} loading={loading} />
    </div>
  );
}
