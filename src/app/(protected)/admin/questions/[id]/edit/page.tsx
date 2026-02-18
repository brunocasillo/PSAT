"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import QuestionForm from "../../_components/question-form";
import type { CreateQuestionInput } from "@/lib/validators";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface QuestionData extends CreateQuestionInput {
  id: string;
}

export default function EditQuestionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [question, setQuestion] = useState<QuestionData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/questions/${id}`)
      .then((res) => res.json())
      .then(setQuestion);
  }, [id]);

  async function handleSubmit(data: CreateQuestionInput) {
    setError("");
    setLoading(true);

    const res = await fetch(`/api/questions/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const json = await res.json();
      setError(json.error || "Failed to update question");
      setLoading(false);
      return;
    }

    router.push("/admin/questions");
  }

  if (!question) {
    return <div className="text-muted-foreground">Loading...</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Edit Question</h1>
      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <QuestionForm onSubmit={handleSubmit} loading={loading} initialData={question} />
    </div>
  );
}
