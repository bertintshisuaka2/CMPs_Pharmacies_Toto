CREATE TABLE `report_schedules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`reportType` varchar(50) NOT NULL,
	`frequency` enum('daily','weekly','monthly') NOT NULL,
	`locationId` int,
	`isActive` boolean NOT NULL DEFAULT true,
	`lastRunAt` timestamp,
	`nextRunAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `report_schedules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `report_schedules` ADD CONSTRAINT `report_schedules_locationId_locations_id_fk` FOREIGN KEY (`locationId`) REFERENCES `locations`(`id`) ON DELETE no action ON UPDATE no action;