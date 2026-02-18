"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

const exampleJson = `[
  {
    "section": "math",
    "topic": "Algebra",
    "difficulty": "easy",
    "questionType": "multiple_choice",
    "questionText": "If 2x + 3 = 11, what is the value of x?",
    "correctAnswer": "B",
    "explanation": "2x + 3 = 11 \u2192 2x = 8 \u2192 x = 4",
    "source": "Practice Test 1",
    "answerOptions": [
      { "label": "A", "optionText": "3" },
      { "label": "B", "optionText": "4" },
      { "label": "C", "optionText": "5" },
      { "label": "D", "optionText": "6" }
    ]
  }
]`;

export default function ImportPage() {
  const [json, setJson] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  async function handleImport() {
    setResult(null);
    setLoading(true);

    try {
      const parsed = JSON.parse(json);

      const res = await fetch("/api/questions/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });

      const data = await res.json();

      if (!res.ok) {
        const errorMsg = data.details
          ? data.details.map((d: { path: string; message: string }) => `${d.path}: ${d.message}`).join("\n")
          : data.error;
        setResult({ success: false, message: errorMsg });
      } else {
        setResult({ success: true, message: `Successfully imported ${data.imported} questions.` });
        setJson("");
      }
    } catch {
      setResult({ success: false, message: "Invalid JSON format" });
    }

    setLoading(false);
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Bulk Import</h1>

      <div className="max-w-3xl space-y-4">
        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-2">
              <Label>Paste JSON array of questions</Label>
              <Textarea
                value={json}
                onChange={(e) => setJson(e.target.value)}
                rows={16}
                placeholder={exampleJson}
                className="font-mono text-sm"
              />
            </div>

            {result && (
              <Alert variant={result.success ? "default" : "destructive"}>
                <AlertDescription className="whitespace-pre-wrap">
                  {result.message}
                </AlertDescription>
              </Alert>
            )}

            <div className="flex gap-3">
              <Button
                onClick={handleImport}
                disabled={loading || !json.trim()}
              >
                {loading ? "Importing..." : "Import Questions"}
              </Button>
              <Button
                variant="secondary"
                onClick={() => setJson(exampleJson)}
              >
                Load Example
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">JSON Format</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-xs text-muted-foreground overflow-x-auto">{exampleJson}</pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
