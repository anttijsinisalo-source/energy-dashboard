CREATE TABLE `charging_index` (
	`id` int AUTO_INCREMENT NOT NULL,
	`timestamp` timestamp NOT NULL,
	`overall_index` float NOT NULL,
	`price_score` float NOT NULL,
	`renewable_score` float NOT NULL,
	`load_score` float NOT NULL,
	`stability_score` float NOT NULL,
	`recommendation` varchar(32) NOT NULL,
	`is_forecast` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `charging_index_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `energy_prices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`timestamp` timestamp NOT NULL,
	`source` varchar(32) NOT NULL,
	`price_type` varchar(64) NOT NULL,
	`price_eur_mwh` float NOT NULL,
	`delivery_area` varchar(16) DEFAULT 'FI',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `energy_prices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `generation_data` (
	`id` int AUTO_INCREMENT NOT NULL,
	`timestamp` timestamp NOT NULL,
	`source` varchar(32) NOT NULL,
	`generation_type` varchar(64) NOT NULL,
	`generation_mw` float NOT NULL,
	`is_forecast` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `generation_data_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `grid_load` (
	`id` int AUTO_INCREMENT NOT NULL,
	`timestamp` timestamp NOT NULL,
	`load_mw` float NOT NULL,
	`capacity_mw` float,
	`source` varchar(32) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `grid_load_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `grid_stability` (
	`id` int AUTO_INCREMENT NOT NULL,
	`timestamp` timestamp NOT NULL,
	`fcr_price_eur_mw` float,
	`imbalance_volume_mw` float,
	`source` varchar(32) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `grid_stability_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_preferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`charging_duration_hours` float DEFAULT 4,
	`preferred_charging_start` varchar(5),
	`preferred_charging_end` varchar(5),
	`min_index_threshold` float DEFAULT 40,
	`notifications_enabled` int DEFAULT 1,
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_preferences_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `user_preferences` ADD CONSTRAINT `user_preferences_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `timestamp_idx` ON `charging_index` (`timestamp`);--> statement-breakpoint
CREATE INDEX `index_idx` ON `charging_index` (`overall_index`);--> statement-breakpoint
CREATE INDEX `timestamp_idx` ON `energy_prices` (`timestamp`);--> statement-breakpoint
CREATE INDEX `source_idx` ON `energy_prices` (`source`);--> statement-breakpoint
CREATE INDEX `timestamp_idx` ON `generation_data` (`timestamp`);--> statement-breakpoint
CREATE INDEX `type_idx` ON `generation_data` (`generation_type`);--> statement-breakpoint
CREATE INDEX `timestamp_idx` ON `grid_load` (`timestamp`);--> statement-breakpoint
CREATE INDEX `timestamp_idx` ON `grid_stability` (`timestamp`);--> statement-breakpoint
CREATE INDEX `user_id_idx` ON `user_preferences` (`user_id`);