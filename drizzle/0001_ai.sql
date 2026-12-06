CREATE TABLE `ai_jobs` (
 `user_id` text NOT NULL,
 `request_id` text NOT NULL,
 `kind` text NOT NULL,
 `day` text NOT NULL,
 `input_hash` text NOT NULL,
 `state` text NOT NULL,
 `result` text,
 `created_at` text NOT NULL,
 PRIMARY KEY (`user_id`, `request_id`)
);
--> statement-breakpoint
CREATE INDEX `ai_jobs_daily` ON `ai_jobs` (`day`, `kind`);
--> statement-breakpoint
CREATE INDEX `ai_jobs_user_daily` ON `ai_jobs` (`user_id`, `day`, `kind`);
