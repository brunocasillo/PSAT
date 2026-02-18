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
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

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

  const selectClass =
    "h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring w-full";

  return (
    <Card className="max-w-3xl">
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Section</Label>
              <select value={section} onChange={(e) => { setSection(e.target.value); setTopic(""); }} className={selectClass}>
                {SECTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s === "math" ? "Math" : "Reading & Writing"}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Topic</Label>
              <select value={topic} onChange={(e) => setTopic(e.target.value)} required className={selectClass}>
                <option value="">Select topic</option>
                {topics.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Difficulty</Label>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className={selectClass}>
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <select value={questionType} onChange={(e) => setQuestionType(e.target.value)} className={selectClass}>
                {QUESTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t === "multiple_choice" ? "Multiple Choice" : "Grid-In"}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Source</Label>
              <Input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="e.g. Practice Test 1"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Passage (optional)</Label>
            <Textarea
              value={passage}
              onChange={(e) => setPassage(e.target.value)}
              rows={3}
              placeholder="Reading passage or context..."
            />
          </div>

          <div className="space-y-2">
            <Label>Question Text</Label>
            <Textarea
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              required
              rows={3}
              placeholder="Enter the question (LaTeX supported with $...$ and $$...$$)"
            />
          </div>

          {questionType === "multiple_choice" && (
            <div className="space-y-2">
              <Label>Answer Options</Label>
              <div className="space-y-2">
                {options.map((opt, i) => (
                  <div key={opt.label} className="flex items-center gap-2">
                    <span className="text-sm font-medium text-muted-foreground w-6">{opt.label}.</span>
                    <Input
                      type="text"
                      value={opt.optionText}
                      onChange={(e) => updateOption(i, e.target.value)}
                      placeholder={`Option ${opt.label}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label>Correct Answer</Label>
            <Input
              type="text"
              value={correctAnswer}
              onChange={(e) => setCorrectAnswer(e.target.value)}
              required
              placeholder={questionType === "multiple_choice" ? "A, B, C, or D" : "Numeric answer"}
              className="max-w-xs"
            />
          </div>

          <div className="space-y-2">
            <Label>Explanation</Label>
            <Textarea
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              required
              rows={4}
              placeholder="Step-by-step explanation..."
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save Question"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => history.back()}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
