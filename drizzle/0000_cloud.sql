CREATE TABLE `learner_profiles` (
 `user_id` text PRIMARY KEY NOT NULL,
 `display_name` text NOT NULL,
 `domain` text NOT NULL,
 `minutes` integer NOT NULL,
 `updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `learning_documents` (
 `user_id` text NOT NULL,
 `kind` text NOT NULL,
 `payload` text NOT NULL,
 `revision` integer NOT NULL,
 `updated_at` text NOT NULL,
 PRIMARY KEY (`user_id`, `kind`)
);
