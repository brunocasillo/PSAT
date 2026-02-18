CREATE TABLE "answer_options" (
	"id" text PRIMARY KEY NOT NULL,
	"question_id" text NOT NULL,
	"label" varchar(5) NOT NULL,
	"option_text" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "attempts" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"assignment_id" text NOT NULL,
	"question_id" text NOT NULL,
	"student_answer" varchar(50),
	"is_correct" boolean NOT NULL,
	"time_spent_seconds" integer,
	"answered_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "attempt_unique" UNIQUE("user_id","assignment_id","question_id")
);
--> statement-breakpoint
CREATE TABLE "daily_assignment_questions" (
	"id" text PRIMARY KEY NOT NULL,
	"assignment_id" text NOT NULL,
	"question_id" text NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "daq_unique" UNIQUE("assignment_id","question_id")
);
--> statement-breakpoint
CREATE TABLE "daily_assignments" (
	"id" text PRIMARY KEY NOT NULL,
	"date" varchar(10) NOT NULL,
	"time_limit_seconds" integer DEFAULT 90 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "daily_assignments_date_unique" UNIQUE("date")
);
--> statement-breakpoint
CREATE TABLE "questions" (
	"id" text PRIMARY KEY NOT NULL,
	"section" varchar(20) NOT NULL,
	"topic" varchar(100) NOT NULL,
	"difficulty" varchar(10) NOT NULL,
	"question_type" varchar(20) DEFAULT 'multiple_choice' NOT NULL,
	"passage" text,
	"question_text" text NOT NULL,
	"correct_answer" varchar(50) NOT NULL,
	"explanation" text NOT NULL,
	"source" varchar(200),
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"key" varchar(100) PRIMARY KEY NOT NULL,
	"value" text NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"email" varchar(255) NOT NULL,
	"password_hash" text NOT NULL,
	"role" varchar(10) DEFAULT 'student' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "answer_options" ADD CONSTRAINT "answer_options_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attempts" ADD CONSTRAINT "attempts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attempts" ADD CONSTRAINT "attempts_assignment_id_daily_assignments_id_fk" FOREIGN KEY ("assignment_id") REFERENCES "public"."daily_assignments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attempts" ADD CONSTRAINT "attempts_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "daily_assignment_questions" ADD CONSTRAINT "daily_assignment_questions_assignment_id_daily_assignments_id_fk" FOREIGN KEY ("assignment_id") REFERENCES "public"."daily_assignments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "daily_assignment_questions" ADD CONSTRAINT "daily_assignment_questions_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "answer_options_question_idx" ON "answer_options" USING btree ("question_id");--> statement-breakpoint
CREATE INDEX "attempts_user_idx" ON "attempts" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "attempts_assignment_idx" ON "attempts" USING btree ("assignment_id");--> statement-breakpoint
CREATE INDEX "daq_assignment_idx" ON "daily_assignment_questions" USING btree ("assignment_id");--> statement-breakpoint
CREATE INDEX "questions_section_idx" ON "questions" USING btree ("section");--> statement-breakpoint
CREATE INDEX "questions_difficulty_idx" ON "questions" USING btree ("difficulty");--> statement-breakpoint
CREATE INDEX "questions_topic_idx" ON "questions" USING btree ("topic");