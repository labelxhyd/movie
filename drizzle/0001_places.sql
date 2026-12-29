CREATE TABLE `hidden_places` (
	`place_id` varchar(80) NOT NULL,
	`hidden_by` varchar(36) NOT NULL,
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `hidden_places_place_id` PRIMARY KEY(`place_id`)
);
--> statement-breakpoint
ALTER TABLE `audit_log` MODIFY COLUMN `entity_id` varchar(80) NOT NULL;