CREATE TABLE "practice_test_questions" (
	"id" text PRIMARY KEY NOT NULL,
	"practice_test_id" text NOT NULL,
	"question_id" text NOT NULL,
	"section" varchar(20) NOT NULL,
	"module_number" integer NOT NULL,
	"position_in_module" integer NOT NULL,
	CONSTRAINT "ptq_unique" UNIQUE("practice_test_id","question_id")
);
--> statement-breakpoint
CREATE TABLE "practice_tests" (
	"id" text PRIMARY KEY NOT NULL,
	"name" varchar(200) NOT NULL,
	"slug" varchar(80) NOT NULL,
	"test_type" varchar(20) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "practice_tests_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "practice_test_questions" ADD CONSTRAINT "practice_test_questions_practice_test_id_practice_tests_id_fk" FOREIGN KEY ("practice_test_id") REFERENCES "public"."practice_tests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "practice_test_questions" ADD CONSTRAINT "practice_test_questions_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ptq_practice_test_idx" ON "practice_test_questions" USING btree ("practice_test_id");--> statement-breakpoint
CREATE INDEX "ptq_question_idx" ON "practice_test_questions" USING btree ("question_id");