import {
  pgTable,
  text,
  varchar,
  integer,
  boolean,
  timestamp,
  unique,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ─── Users ──────────────────────────────────────────
export const users = pgTable("users", {
  id: text("id").primaryKey(), // cuid2
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: varchar("role", { length: 10 }).notNull().default("student"), // admin | student
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  attempts: many(attempts),
}));

// ─── Practice Tests (provas oficiais – base da base de questões) ───
export const practiceTests = pgTable("practice_tests", {
  id: text("id").primaryKey(), // cuid2
  name: varchar("name", { length: 200 }).notNull(), // e.g. "PSAT 10 Practice Test 1"
  slug: varchar("slug", { length: 80 }).notNull().unique(), // e.g. "psat-10-practice-test-1"
  testType: varchar("test_type", { length: 20 }).notNull(), // psat10 | psat_nmsqt
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const practiceTestsRelations = relations(practiceTests, ({ many }) => ({
  practiceTestQuestions: many(practiceTestQuestions),
}));

// ─── Practice Test ↔ Questions (ordem e seção como na prova oficial) ───
export const practiceTestQuestions = pgTable(
  "practice_test_questions",
  {
    id: text("id").primaryKey(), // cuid2
    practiceTestId: text("practice_test_id")
      .notNull()
      .references(() => practiceTests.id, { onDelete: "cascade" }),
    questionId: text("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    section: varchar("section", { length: 20 }).notNull(), // reading_writing | math
    moduleNumber: integer("module_number").notNull(), // 1 | 2
    positionInModule: integer("position_in_module").notNull(), // 1-based
  },
  (table) => [
    index("ptq_practice_test_idx").on(table.practiceTestId),
    index("ptq_question_idx").on(table.questionId),
    unique("ptq_unique").on(table.practiceTestId, table.questionId),
  ]
);

export const practiceTestQuestionsRelations = relations(
  practiceTestQuestions,
  ({ one }) => ({
    practiceTest: one(practiceTests, {
      fields: [practiceTestQuestions.practiceTestId],
      references: [practiceTests.id],
    }),
    question: one(questions, {
      fields: [practiceTestQuestions.questionId],
      references: [questions.id],
    }),
  })
);

// ─── Questions (base de questões: oficiais + novas no mesmo formato) ───
export const questions = pgTable(
  "questions",
  {
    id: text("id").primaryKey(), // cuid2
    section: varchar("section", { length: 20 }).notNull(), // math | reading_writing
    topic: varchar("topic", { length: 100 }).notNull(),
    difficulty: varchar("difficulty", { length: 10 }).notNull(), // easy | medium | hard
    questionType: varchar("question_type", { length: 20 })
      .notNull()
      .default("multiple_choice"), // multiple_choice | grid_in
    passage: text("passage"),
    questionText: text("question_text").notNull(),
    correctAnswer: varchar("correct_answer", { length: 50 }).notNull(),
    explanation: text("explanation").notNull(),
    source: varchar("source", { length: 200 }), // e.g. "PSAT 10 Practice Test 1" or null for created
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("questions_section_idx").on(table.section),
    index("questions_difficulty_idx").on(table.difficulty),
    index("questions_topic_idx").on(table.topic),
  ]
);

export const questionsRelations = relations(questions, ({ many }) => ({
  answerOptions: many(answerOptions),
  dailyAssignmentQuestions: many(dailyAssignmentQuestions),
  practiceTestQuestions: many(practiceTestQuestions),
  attempts: many(attempts),
}));

// ─── Answer Options ─────────────────────────────────
export const answerOptions = pgTable(
  "answer_options",
  {
    id: text("id").primaryKey(), // cuid2
    questionId: text("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    label: varchar("label", { length: 5 }).notNull(), // A, B, C, D
    optionText: text("option_text").notNull(),
  },
  (table) => [index("answer_options_question_idx").on(table.questionId)]
);

export const answerOptionsRelations = relations(answerOptions, ({ one }) => ({
  question: one(questions, {
    fields: [answerOptions.questionId],
    references: [questions.id],
  }),
}));

// ─── Daily Assignments ──────────────────────────────
export const dailyAssignments = pgTable(
  "daily_assignments",
  {
    id: text("id").primaryKey(), // cuid2
    date: varchar("date", { length: 10 }).notNull(), // YYYY-MM-DD
    userId: text("user_id").references(() => users.id, { onDelete: "cascade" }),
    sequenceNumber: integer("sequence_number").notNull().default(1),
    timeLimitSeconds: integer("time_limit_seconds").notNull().default(300),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    unique("da_user_date_seq").on(table.userId, table.date, table.sequenceNumber),
    index("da_user_date_idx").on(table.userId, table.date),
  ]
);

export const dailyAssignmentsRelations = relations(
  dailyAssignments,
  ({ one, many }) => ({
    user: one(users, {
      fields: [dailyAssignments.userId],
      references: [users.id],
    }),
    questions: many(dailyAssignmentQuestions),
    attempts: many(attempts),
  })
);

// ─── Daily Assignment Questions (join table) ────────
export const dailyAssignmentQuestions = pgTable(
  "daily_assignment_questions",
  {
    id: text("id").primaryKey(), // cuid2
    assignmentId: text("assignment_id")
      .notNull()
      .references(() => dailyAssignments.id, { onDelete: "cascade" }),
    questionId: text("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    position: integer("position").notNull(), // 1-5
  },
  (table) => [
    index("daq_assignment_idx").on(table.assignmentId),
    unique("daq_unique").on(table.assignmentId, table.questionId),
  ]
);

export const dailyAssignmentQuestionsRelations = relations(
  dailyAssignmentQuestions,
  ({ one }) => ({
    assignment: one(dailyAssignments, {
      fields: [dailyAssignmentQuestions.assignmentId],
      references: [dailyAssignments.id],
    }),
    question: one(questions, {
      fields: [dailyAssignmentQuestions.questionId],
      references: [questions.id],
    }),
  })
);

// ─── Attempts ───────────────────────────────────────
export const attempts = pgTable(
  "attempts",
  {
    id: text("id").primaryKey(), // cuid2
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    assignmentId: text("assignment_id")
      .notNull()
      .references(() => dailyAssignments.id, { onDelete: "cascade" }),
    questionId: text("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    studentAnswer: varchar("student_answer", { length: 50 }),
    isCorrect: boolean("is_correct").notNull(),
    timeSpentSeconds: integer("time_spent_seconds"),
    answeredAt: timestamp("answered_at").notNull().defaultNow(),
  },
  (table) => [
    unique("attempt_unique").on(
      table.userId,
      table.assignmentId,
      table.questionId
    ),
    index("attempts_user_idx").on(table.userId),
    index("attempts_assignment_idx").on(table.assignmentId),
  ]
);

export const attemptsRelations = relations(attempts, ({ one }) => ({
  user: one(users, {
    fields: [attempts.userId],
    references: [users.id],
  }),
  assignment: one(dailyAssignments, {
    fields: [attempts.assignmentId],
    references: [dailyAssignments.id],
  }),
  question: one(questions, {
    fields: [attempts.questionId],
    references: [questions.id],
  }),
}));

// ─── Settings (key-value store) ─────────────────────
export const settings = pgTable("settings", {
  key: varchar("key", { length: 100 }).primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
