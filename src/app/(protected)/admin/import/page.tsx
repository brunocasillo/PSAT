"use client";

import { useState } from "react";

const exampleJson = `[
  {
    "section": "math",
    "topic": "Algebra",
    "difficulty": "easy",
    "questionType": "multiple_choice",
    "questionText": "If 2x + 3 = 11, what is the value of x?",
    "correctAnswer": "B",
    "explanation": "2x + 3 = 11 → 2x = 8 → x = 4",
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
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Bulk Import</h1>

      <div className="max-w-3xl space-y-4">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Paste JSON array of questions
          </label>
          <textarea
            value={json}
            onChange={(e) => setJson(e.target.value)}
            rows={16}
            placeholder={exampleJson}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />

          {result && (
            <div
              className={`mt-4 p-3 rounded-lg text-sm whitespace-pre-wrap ${
                result.success
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-600"
              }`}
            >
              {result.message}
            </div>
          )}

          <div className="flex gap-3 mt-4">
            <button
              onClick={handleImport}
              disabled={loading || !json.trim()}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {loading ? "Importing..." : "Import Questions"}
            </button>
            <button
              onClick={() => setJson(exampleJson)}
              className="px-4 py-2.5 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300 transition-colors"
            >
              Load Example
            </button>
          </div>
        </div>

        <div className="bg-gray-100 rounded-xl p-4">
          <p className="text-sm font-medium text-gray-700 mb-2">JSON Format</p>
          <pre className="text-xs text-gray-600 overflow-x-auto">{exampleJson}</pre>
        </div>
      </div>
    </div>
  );
}
