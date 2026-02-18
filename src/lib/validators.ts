import { z } from "zod";
import {
  SECTIONS,
  DIFFICULTIES,
  QUESTION_TYPES,
  ROLES,
  ANSWER_LABELS,
} from "./constants";

// ─── Auth ───────────────────────────────────────────
export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

// ─── Questions ──────────────────────────────────────
export const answerOptionSchema = z.object({
  label: z.enum(ANSWER_LABELS),
  optionText: z.string().min(1, "Option text is required"),
});

export const createQuestionSchema = z.object({
  section: z.enum(SECTIONS),
  topic: z.string().min(1, "Topic is required"),
  difficulty: z.enum(DIFFICULTIES),
  questionType: z.enum(QUESTION_TYPES),
  passage: z.string().optional(),
  questionText: z.string().min(1, "Question text is required"),
  correctAnswer: z.string().min(1, "Correct answer is required"),
  explanation: z.string().min(1, "Explanation is required"),
  source: z.string().optional(),
  answerOptions: z.array(answerOptionSchema).optional(),
});

export const updateQuestionSchema = createQuestionSchema.partial();

// ─── Bulk Import ────────────────────────────────────
export const bulkImportSchema = z.array(createQuestionSchema);

// ─── Daily Assignment ───────────────────────────────
export const createAssignmentSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  timeLimitSeconds: z.number().int().min(30).max(600).optional(),
  questionIds: z.array(z.string()).length(5, "Must select exactly 5 questions"),
});

// ─── Attempt ────────────────────────────────────────
export const submitAnswerSchema = z.object({
  assignmentId: z.string().min(1),
  questionId: z.string().min(1),
  studentAnswer: z.string().nullable(),
  timeSpentSeconds: z.number().int().min(0),
});

// ─── Finish Quiz (timer expired) ────────────────────
export const finishQuizSchema = z.object({
  assignmentId: z.string().min(1),
});

// ─── User Management ────────────────────────────────
export const updateUserRoleSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(ROLES),
});

// ─── Settings ──────────────────────────────────────
export const updateSettingSchema = z.object({
  key: z.string().min(1).max(100),
  value: z.string(),
});

// ─── Types ──────────────────────────────────────────
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type CreateQuestionInput = z.infer<typeof createQuestionSchema>;
export type UpdateQuestionInput = z.infer<typeof updateQuestionSchema>;
export type CreateAssignmentInput = z.infer<typeof createAssignmentSchema>;
export type SubmitAnswerInput = z.infer<typeof submitAnswerSchema>;
