import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import bcrypt from "bcryptjs";
import { createId } from "@paralleldrive/cuid2";
import * as schema from "../src/db/schema";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

const seedQuestions = [
  // Math — Algebra
  {
    section: "math",
    topic: "Algebra",
    difficulty: "easy",
    questionType: "multiple_choice",
    questionText: "If 3x - 7 = 14, what is the value of x?",
    correctAnswer: "C",
    explanation: "3x - 7 = 14 → 3x = 21 → x = 7",
    source: "Seed Data",
    options: [
      { label: "A", optionText: "3" },
      { label: "B", optionText: "5" },
      { label: "C", optionText: "7" },
      { label: "D", optionText: "9" },
    ],
  },
  {
    section: "math",
    topic: "Algebra",
    difficulty: "medium",
    questionType: "multiple_choice",
    questionText:
      "Which of the following is equivalent to 2(x + 3) - 4(x - 1)?",
    correctAnswer: "A",
    explanation:
      "2(x + 3) - 4(x - 1) = 2x + 6 - 4x + 4 = -2x + 10",
    source: "Seed Data",
    options: [
      { label: "A", optionText: "-2x + 10" },
      { label: "B", optionText: "-2x + 2" },
      { label: "C", optionText: "2x + 10" },
      { label: "D", optionText: "6x + 2" },
    ],
  },
  {
    section: "math",
    topic: "Algebra",
    difficulty: "hard",
    questionType: "multiple_choice",
    questionText:
      "If f(x) = 2x² - 3x + 1, what is f(-2)?",
    correctAnswer: "B",
    explanation:
      "f(-2) = 2(-2)² - 3(-2) + 1 = 2(4) + 6 + 1 = 8 + 6 + 1 = 15",
    source: "Seed Data",
    options: [
      { label: "A", optionText: "11" },
      { label: "B", optionText: "15" },
      { label: "C", optionText: "3" },
      { label: "D", optionText: "7" },
    ],
  },
  // Math — Advanced Math
  {
    section: "math",
    topic: "Advanced Math",
    difficulty: "medium",
    questionType: "multiple_choice",
    questionText:
      "What are the solutions to x² - 5x + 6 = 0?",
    correctAnswer: "B",
    explanation:
      "x² - 5x + 6 = (x - 2)(x - 3) = 0, so x = 2 or x = 3",
    source: "Seed Data",
    options: [
      { label: "A", optionText: "x = 1, x = 6" },
      { label: "B", optionText: "x = 2, x = 3" },
      { label: "C", optionText: "x = -2, x = -3" },
      { label: "D", optionText: "x = 5, x = 1" },
    ],
  },
  {
    section: "math",
    topic: "Advanced Math",
    difficulty: "hard",
    questionType: "grid_in",
    questionText:
      "If the equation x² + bx + 12 = 0 has roots 3 and 4, what is the value of b?",
    correctAnswer: "-7",
    explanation:
      "Sum of roots = -b/1 = 3 + 4 = 7, so b = -7. Check: (x-3)(x-4) = x² - 7x + 12 ✓",
    source: "Seed Data",
    options: [],
  },
  // Math — Problem Solving & Data Analysis
  {
    section: "math",
    topic: "Problem Solving & Data Analysis",
    difficulty: "easy",
    questionType: "multiple_choice",
    questionText:
      "A store sells shirts for $25 each. If there is a 20% discount, what is the sale price?",
    correctAnswer: "B",
    explanation: "$25 × 0.80 = $20",
    source: "Seed Data",
    options: [
      { label: "A", optionText: "$15" },
      { label: "B", optionText: "$20" },
      { label: "C", optionText: "$22" },
      { label: "D", optionText: "$5" },
    ],
  },
  {
    section: "math",
    topic: "Problem Solving & Data Analysis",
    difficulty: "medium",
    questionType: "multiple_choice",
    questionText:
      "The mean of five numbers is 12. If four of the numbers are 8, 10, 14, and 16, what is the fifth number?",
    correctAnswer: "C",
    explanation:
      "Sum = 5 × 12 = 60. Known sum = 8 + 10 + 14 + 16 = 48. Fifth number = 60 - 48 = 12",
    source: "Seed Data",
    options: [
      { label: "A", optionText: "10" },
      { label: "B", optionText: "11" },
      { label: "C", optionText: "12" },
      { label: "D", optionText: "14" },
    ],
  },
  // Math — Geometry & Trigonometry
  {
    section: "math",
    topic: "Geometry & Trigonometry",
    difficulty: "easy",
    questionType: "multiple_choice",
    questionText:
      "What is the area of a rectangle with length 8 cm and width 5 cm?",
    correctAnswer: "A",
    explanation: "Area = length × width = 8 × 5 = 40 cm²",
    source: "Seed Data",
    options: [
      { label: "A", optionText: "40 cm²" },
      { label: "B", optionText: "26 cm²" },
      { label: "C", optionText: "13 cm²" },
      { label: "D", optionText: "80 cm²" },
    ],
  },
  {
    section: "math",
    topic: "Geometry & Trigonometry",
    difficulty: "hard",
    questionType: "multiple_choice",
    questionText:
      "In a right triangle, one leg is 5 and the hypotenuse is 13. What is the length of the other leg?",
    correctAnswer: "C",
    explanation:
      "a² + b² = c² → 5² + b² = 13² → 25 + b² = 169 → b² = 144 → b = 12",
    source: "Seed Data",
    options: [
      { label: "A", optionText: "8" },
      { label: "B", optionText: "10" },
      { label: "C", optionText: "12" },
      { label: "D", optionText: "14" },
    ],
  },
  // Reading & Writing — Information and Ideas
  {
    section: "reading_writing",
    topic: "Information and Ideas",
    difficulty: "easy",
    questionType: "multiple_choice",
    passage:
      "Scientists have discovered that honey bees communicate the location of food sources through a series of movements known as the waggle dance. By varying the angle and duration of this dance, bees can convey both the direction and distance of flowers from the hive.",
    questionText:
      "According to the passage, what does the waggle dance communicate?",
    correctAnswer: "B",
    explanation:
      "The passage states the dance conveys 'both the direction and distance of flowers from the hive.'",
    source: "Seed Data",
    options: [
      { label: "A", optionText: "The type of flower found" },
      { label: "B", optionText: "The direction and distance of food" },
      { label: "C", optionText: "The number of bees needed" },
      { label: "D", optionText: "The time of day to fly" },
    ],
  },
  {
    section: "reading_writing",
    topic: "Information and Ideas",
    difficulty: "medium",
    questionType: "multiple_choice",
    passage:
      "Recent studies suggest that urban green spaces—parks, gardens, and tree-lined streets—provide measurable mental health benefits. Researchers found that residents living within 300 meters of a green space reported 20% lower stress levels compared to those without nearby access to nature.",
    questionText:
      "Which finding from the study best supports the claim that green spaces benefit mental health?",
    correctAnswer: "A",
    explanation:
      "The 20% lower stress levels directly support the mental health benefit claim.",
    source: "Seed Data",
    options: [
      { label: "A", optionText: "Residents near green spaces had 20% lower stress" },
      { label: "B", optionText: "Parks are more common in suburban areas" },
      { label: "C", optionText: "Tree-lined streets improve property values" },
      { label: "D", optionText: "Urban areas have more hospitals" },
    ],
  },
  // Reading & Writing — Craft and Structure
  {
    section: "reading_writing",
    topic: "Craft and Structure",
    difficulty: "medium",
    questionType: "multiple_choice",
    passage:
      "The author argues that while social media has undeniably connected people across vast distances, it has simultaneously eroded the depth of those connections, replacing meaningful dialogue with superficial exchanges.",
    questionText:
      "The primary purpose of the passage is to:",
    correctAnswer: "C",
    explanation:
      "The passage presents a nuanced view — acknowledging benefits while arguing about drawbacks.",
    source: "Seed Data",
    options: [
      { label: "A", optionText: "Celebrate social media's achievements" },
      { label: "B", optionText: "Argue that social media should be banned" },
      { label: "C", optionText: "Present a nuanced critique of social media's impact" },
      { label: "D", optionText: "Compare old and new communication methods" },
    ],
  },
  // Reading & Writing — Expression of Ideas
  {
    section: "reading_writing",
    topic: "Expression of Ideas",
    difficulty: "easy",
    questionType: "multiple_choice",
    questionText:
      "Which choice most effectively combines these two sentences? 'The experiment was successful. The results were published in a journal.'",
    correctAnswer: "A",
    explanation:
      "Option A uses a comma with a conjunction to smoothly combine both ideas.",
    source: "Seed Data",
    options: [
      { label: "A", optionText: "The experiment was successful, and the results were published in a journal." },
      { label: "B", optionText: "The experiment was successful the results were published in a journal." },
      { label: "C", optionText: "The experiment was successful, the results were published in a journal." },
      { label: "D", optionText: "Being successful, the results were published in a journal." },
    ],
  },
  // Reading & Writing — Standard English Conventions
  {
    section: "reading_writing",
    topic: "Standard English Conventions",
    difficulty: "easy",
    questionType: "multiple_choice",
    questionText:
      "Select the correctly punctuated sentence:",
    correctAnswer: "B",
    explanation:
      "Items in a list of three or more should be separated by commas.",
    source: "Seed Data",
    options: [
      { label: "A", optionText: "She bought apples oranges and bananas." },
      { label: "B", optionText: "She bought apples, oranges, and bananas." },
      { label: "C", optionText: "She bought apples, oranges and, bananas." },
      { label: "D", optionText: "She, bought apples oranges and bananas." },
    ],
  },
  {
    section: "reading_writing",
    topic: "Standard English Conventions",
    difficulty: "medium",
    questionType: "multiple_choice",
    questionText:
      "The team of scientists ______ working late every night to meet the deadline.",
    correctAnswer: "A",
    explanation:
      "'Team' is a collective noun acting as a single unit, so it takes a singular verb 'was.'",
    source: "Seed Data",
    options: [
      { label: "A", optionText: "was" },
      { label: "B", optionText: "were" },
      { label: "C", optionText: "are" },
      { label: "D", optionText: "have been" },
    ],
  },
  // More math
  {
    section: "math",
    topic: "Algebra",
    difficulty: "medium",
    questionType: "multiple_choice",
    questionText:
      "A line passes through points (1, 3) and (4, 9). What is the slope of the line?",
    correctAnswer: "B",
    explanation: "slope = (9 - 3) / (4 - 1) = 6 / 3 = 2",
    source: "Seed Data",
    options: [
      { label: "A", optionText: "1" },
      { label: "B", optionText: "2" },
      { label: "C", optionText: "3" },
      { label: "D", optionText: "6" },
    ],
  },
  {
    section: "math",
    topic: "Problem Solving & Data Analysis",
    difficulty: "hard",
    questionType: "multiple_choice",
    questionText:
      "In a survey, 60% of respondents preferred Brand A. If 150 people were surveyed, and the margin of error is ±5%, which range represents the true percentage who prefer Brand A?",
    correctAnswer: "C",
    explanation:
      "60% ± 5% gives a range of 55% to 65%.",
    source: "Seed Data",
    options: [
      { label: "A", optionText: "50% to 60%" },
      { label: "B", optionText: "55% to 60%" },
      { label: "C", optionText: "55% to 65%" },
      { label: "D", optionText: "60% to 70%" },
    ],
  },
  {
    section: "reading_writing",
    topic: "Craft and Structure",
    difficulty: "hard",
    questionType: "multiple_choice",
    passage:
      "In the novel, the protagonist describes the abandoned factory as 'a cathedral of rust, its arches of corroded steel reaching heavenward as if in prayer to a god of industry long since departed.'",
    questionText:
      "The author's use of religious imagery in describing the factory primarily serves to:",
    correctAnswer: "D",
    explanation:
      "The religious metaphor (cathedral, prayer, god) elevates the factory to sacred status, emphasizing how industrialization was once revered.",
    source: "Seed Data",
    options: [
      { label: "A", optionText: "Criticize organized religion" },
      { label: "B", optionText: "Show the character is religious" },
      { label: "C", optionText: "Describe the building's architecture" },
      { label: "D", optionText: "Emphasize the reverence once given to industry" },
    ],
  },
  {
    section: "math",
    topic: "Geometry & Trigonometry",
    difficulty: "medium",
    questionType: "grid_in",
    questionText:
      "A circle has a circumference of 20π. What is the radius of the circle?",
    correctAnswer: "10",
    explanation:
      "C = 2πr → 20π = 2πr → r = 10",
    source: "Seed Data",
    options: [],
  },
  {
    section: "reading_writing",
    topic: "Expression of Ideas",
    difficulty: "medium",
    questionType: "multiple_choice",
    passage:
      "The city council proposed building a new community center. ______ some residents argued it was too expensive, others believed it would revitalize the neighborhood.",
    questionText:
      "Which transition best fits the blank?",
    correctAnswer: "B",
    explanation:
      "'While' correctly introduces a concessive clause contrasting two viewpoints.",
    source: "Seed Data",
    options: [
      { label: "A", optionText: "Therefore," },
      { label: "B", optionText: "While" },
      { label: "C", optionText: "Moreover," },
      { label: "D", optionText: "For example," },
    ],
  },
];

async function seed() {
  console.log("Seeding database...\n");

  // Create admin user
  const adminId = createId();
  const passwordHash = await bcrypt.hash("admin123", 10);

  await db
    .insert(schema.users)
    .values({
      id: adminId,
      name: "Admin",
      email: "admin@psat.club",
      passwordHash,
      role: "admin",
    })
    .onConflictDoNothing();

  console.log("✓ Admin user created (admin@psat.club / admin123)");

  // Create student user
  const studentId = createId();
  const studentHash = await bcrypt.hash("student123", 10);

  await db
    .insert(schema.users)
    .values({
      id: studentId,
      name: "Test Student",
      email: "student@psat.club",
      passwordHash: studentHash,
      role: "student",
    })
    .onConflictDoNothing();

  console.log("✓ Test student created (student@psat.club / student123)");

  // Seed questions
  let count = 0;
  for (const q of seedQuestions) {
    const questionId = createId();

    await db.insert(schema.questions).values({
      id: questionId,
      section: q.section,
      topic: q.topic,
      difficulty: q.difficulty,
      questionType: q.questionType,
      passage: q.passage || null,
      questionText: q.questionText,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
      source: q.source || null,
    });

    if (q.options && q.options.length > 0) {
      await db.insert(schema.answerOptions).values(
        q.options.map((opt) => ({
          id: createId(),
          questionId,
          label: opt.label,
          optionText: opt.optionText,
        }))
      );
    }

    count++;
  }

  console.log(`✓ ${count} questions seeded`);
  console.log("\nDone!");
}

seed().catch(console.error);
