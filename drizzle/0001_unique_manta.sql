CREATE TABLE `checklist_items` (
	`id` text PRIMARY KEY NOT NULL,
	`course_id` text NOT NULL,
	`phase` text DEFAULT 'setup' NOT NULL,
	`phase_order` integer DEFAULT 1 NOT NULL,
	`position` integer DEFAULT 1 NOT NULL,
	`title` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`owner` text DEFAULT '' NOT NULL,
	`due_date` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	`required` integer DEFAULT 1 NOT NULL,
	`automation` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
