CREATE TABLE `users` (
  `id` text PRIMARY KEY NOT NULL,
  `email` text NOT NULL,
  `full_name` text NOT NULL,
  `role` text NOT NULL,
  `status` text DEFAULT 'active' NOT NULL,
  `created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
  `updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_users_email` ON `users` (`email`);
--> statement-breakpoint
CREATE TABLE `club_groups` (
  `id` text PRIMARY KEY NOT NULL,
  `name` text NOT NULL,
  `age_group` text,
  `status` text DEFAULT 'active' NOT NULL,
  `created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
  `updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE `participants` (
  `id` text PRIMARY KEY NOT NULL,
  `last_name` text NOT NULL,
  `first_name` text NOT NULL,
  `middle_name` text,
  `birth_date` text,
  `status` text DEFAULT 'active' NOT NULL,
  `created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
  `updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE `memberships` (
  `id` text PRIMARY KEY NOT NULL,
  `participant_id` text NOT NULL,
  `club_group_id` text NOT NULL,
  `valid_from` text NOT NULL,
  `valid_to` text,
  `status` text NOT NULL,
  `order_number` text,
  `order_date` text,
  `created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
  `updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
  FOREIGN KEY (`participant_id`) REFERENCES `participants`(`id`),
  FOREIGN KEY (`club_group_id`) REFERENCES `club_groups`(`id`)
);
--> statement-breakpoint
CREATE TABLE `activities` (
  `id` text PRIMARY KEY NOT NULL,
  `club_group_id` text NOT NULL,
  `leader_user_id` text NOT NULL,
  `activity_type` text NOT NULL,
  `starts_at` text NOT NULL,
  `ends_at` text NOT NULL,
  `topic` text NOT NULL,
  `content` text,
  `place_name` text NOT NULL,
  `place_address` text,
  `status` text DEFAULT 'planned' NOT NULL,
  `created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
  `updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
  FOREIGN KEY (`club_group_id`) REFERENCES `club_groups`(`id`),
  FOREIGN KEY (`leader_user_id`) REFERENCES `users`(`id`)
);
--> statement-breakpoint
CREATE TABLE `attendance` (
  `id` text PRIMARY KEY NOT NULL,
  `activity_id` text NOT NULL,
  `participant_id` text NOT NULL,
  `manual_status` text,
  `moroshka_status` text,
  `moroshka_visited_at` text,
  `final_status` text,
  `created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
  `updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
  FOREIGN KEY (`activity_id`) REFERENCES `activities`(`id`),
  FOREIGN KEY (`participant_id`) REFERENCES `participants`(`id`)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_attendance_activity_participant` ON `attendance` (`activity_id`,`participant_id`);
--> statement-breakpoint
CREATE TABLE `contracts` (
  `id` text PRIMARY KEY NOT NULL,
  `participant_id` text NOT NULL,
  `contract_number` text NOT NULL,
  `valid_from` text NOT NULL,
  `valid_to` text,
  `base_amount` real NOT NULL,
  `discount_percent` real DEFAULT 0 NOT NULL,
  `status` text NOT NULL,
  `created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
  `updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
  FOREIGN KEY (`participant_id`) REFERENCES `participants`(`id`)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_contract_number` ON `contracts` (`contract_number`);
--> statement-breakpoint
CREATE TABLE `charges` (
  `id` text PRIMARY KEY NOT NULL,
  `contract_id` text NOT NULL,
  `period` text NOT NULL,
  `amount_due` real NOT NULL,
  `paid_amount` real DEFAULT 0 NOT NULL,
  `due_on` text NOT NULL,
  `status` text NOT NULL,
  `created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
  `updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
  FOREIGN KEY (`contract_id`) REFERENCES `contracts`(`id`)
);
--> statement-breakpoint
CREATE TABLE `uploaded_files` (
  `id` text PRIMARY KEY NOT NULL,
  `storage_key` text NOT NULL,
  `original_name` text NOT NULL,
  `mime_type` text NOT NULL,
  `size_bytes` integer NOT NULL,
  `category` text NOT NULL,
  `entity_type` text NOT NULL,
  `entity_id` text NOT NULL,
  `status` text NOT NULL,
  `created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
  `updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_uploaded_files_storage_key` ON `uploaded_files` (`storage_key`);
--> statement-breakpoint
CREATE TABLE `moroshka_imports` (
  `id` text PRIMARY KEY NOT NULL,
  `file_id` text NOT NULL,
  `file_hash` text NOT NULL,
  `status` text NOT NULL,
  `total_rows` integer DEFAULT 0 NOT NULL,
  `matched_rows` integer DEFAULT 0 NOT NULL,
  `duplicate_rows` integer DEFAULT 0 NOT NULL,
  `error_rows` integer DEFAULT 0 NOT NULL,
  `created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
  `updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
  FOREIGN KEY (`file_id`) REFERENCES `uploaded_files`(`id`)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_moroshka_import_hash` ON `moroshka_imports` (`file_hash`);
