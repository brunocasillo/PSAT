"use client";

import { useState } from "react";
import {
  SECTIONS,
  DIFFICULTIES,
  QUESTION_TYPES,
  MATH_TOPICS,
  READING_WRITING_TOPICS,
  ANSWER_LABELS,
} from "@/lib/constants";
import type { CreateQuestionInput } from "@/lib/validators";

interface AnswerOption {
  label: string;
  optionText: string;
}

interface Props {
  onSubmit: (data: CreateQuestionInput) => void;
  loading: boolean;
  initialData?: Partial<CreateQuestionInput & { answerOptions?: AnswerOption[] }>;
}

export default function QuestionForm({ onSubmit, loading, initialData }: Props) {
  const [section, setSection] = useState<string>(initialData?.section || "math");
  const [topic, setTopic] = useState(initialData?.topic || "");
  const [difficulty, setDifficulty] = useState<string>(initialData?.difficulty || "medium");
  const [questionType, setQuestionType] = useState<string>(initialData?.questionType || "multiple_choice");
  const [passage, setPassage] = useState(initialData?.passage || "");
  const [questionText, setQuestionText] = useState(initialData?.questionText || "");
  const [correctAnswer, setCorrectAnswer] = useState(initialData?.correctAnswer || "");
  const [explanation, setExplanation] = useState(initialData?.explanation || "");
  const [source, setSource] = useState(initialData?.source || "");
  const [options, setOptions] = useState<AnswerOption[]>(
    initialData?.answerOptions || ANSWER_LABELS.map((label) => ({ label, optionText: "" }))
  );

  const topics = section === "math" ? MATH_TOPICS : READING_WRITING_TOPICS;

  function updateOption(index: number, text: string) {
    setOptions((prev) => prev.map((o, i) => (i === index ? { ...o, optionText: text } : o)));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const data: CreateQuestionInput = {
      section: section as "math" | "reading_writing",
      topic,
      difficulty: difficulty as "easy" | "medium" | "hard",
      questionType: questionType as "multiple_choice" | "grid_in",
      passage: passage || undefined,
      questionText,
      correctAnswer,
      explanation,
      source: source || undefined,
    };

    if (questionType === "multiple_choice") {
      data.answerOptions = options
        .filter((o) => o.optionText.trim())
        .map((o) => ({
          label: o.label as "A" | "B" | "C" | "D",
          optionText: o.optionText,
        }));
    }

    onSubmit(data);
  }

  const inputClass =
    "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";
  const labelClass = "block text-sm font-medium text-gray-700 mb-1";

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 space-y-5 max-w-3xl">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Section</label>
          <select value={section} onChange={(e) => { setSection(e.target.value); setTopic(""); }} className={inputClass}>
            {SECTIONS.map((s) => (
              <option key={s} value={s}>
                {s === "math" ? "Math" : "Reading & Writing"}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Topic</label>
          <select value={topic} onChange={(e) => setTopic(e.target.value)} required className={inputClass}>
            <option value="">Select topic</option>
            {topics.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className={labelClass}>Difficulty</label>
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className={inputClass}>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Type</label>
          <select value={questionType} onChange={(e) => setQuestionType(e.target.value)} className={inputClass}>
            {QUESTION_TYPES.map((t) => (
              <option key={t} value={t}>
                {t === "multiple_choice" ? "Multiple Choice" : "Grid-In"}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Source</label>
          <input
            type="text"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="e.g. Practice Test 1"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Passage (optional)</label>
        <textarea
          value={passage}
          onChange={(e) => setPassage(e.target.value)}
          rows={3}
          placeholder="Reading passage or context..."
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Question Text</label>
        <textarea
          value={questionText}
          onChange={(e) => setQuestionText(e.target.value)}
          required
          rows={3}
          placeholder="Enter the question (LaTeX supported with $...$ and $$...$$)"
          className={inputClass}
        />
      </div>

      {questionType === "multiple_choice" && (
        <div>
          <label className={labelClass}>Answer Options</label>
          <div className="space-y-2">
            {options.map((opt, i) => (
              <div key={opt.label} className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-500 w-6">{opt.label}.</span>
                <input
                  type="text"
                  value={opt.optionText}
                  onChange={(e) => updateOption(i, e.target.value)}
                  placeholder={`Option ${opt.label}`}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <label className={labelClass}>Correct Answer</label>
        <input
          type="text"
          value={correctAnswer}
          onChange={(e) => setCorrectAnswer(e.target.value)}
          required
          placeholder={questionType === "multiple_choice" ? "A, B, C, or D" : "Numeric answer"}
          className={`${inputClass} max-w-xs`}
        />
      </div>

      <div>
        <label className={labelClass}>Explanation</label>
        <textarea
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          required
          rows={4}
          placeholder="Step-by-step explanation..."
          className={inputClass}
        />
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {loading ? "Saving..." : "Save Question"}
        </button>
        <button
          type="button"
          onClick={() => history.back()}
          className="px-6 py-2.5 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
