export const SECTIONS = ["math", "reading_writing"] as const;
export type Section = (typeof SECTIONS)[number];

export const DIFFICULTIES = ["easy", "medium", "hard"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const QUESTION_TYPES = ["multiple_choice", "grid_in"] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

export const ROLES = ["admin", "student"] as const;
export type Role = (typeof ROLES)[number];

export const ANSWER_LABELS = ["A", "B", "C", "D"] as const;
export type AnswerLabel = (typeof ANSWER_LABELS)[number];

export const DAILY_QUIZ_SIZE = 5;
export const RECENT_DAYS_EXCLUSION = 14;

// Per-quiz timer: time budget per question (seconds) by difficulty × section
export const TIME_PER_QUESTION: Record<Difficulty, Record<Section, number>> = {
  easy:   { math: 55, reading_writing: 45 },
  medium: { math: 70, reading_writing: 60 },
  hard:   { math: 85, reading_writing: 75 },
};

export const MIN_QUIZ_TIME_SECONDS = 180;    // 3 min floor
export const TIMER_WARNING_THRESHOLD = 60;   // yellow at 60s
export const TIMER_CRITICAL_THRESHOLD = 30;  // red at 30s

export const MATH_TOPICS = [
  "Algebra",
  "Advanced Math",
  "Problem Solving & Data Analysis",
  "Geometry & Trigonometry",
] as const;

export const READING_WRITING_TOPICS = [
  "Information and Ideas",
  "Craft and Structure",
  "Expression of Ideas",
  "Standard English Conventions",
] as const;

export const ALL_TOPICS = [...MATH_TOPICS, ...READING_WRITING_TOPICS] as const;
