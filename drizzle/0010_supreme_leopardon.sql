CREATE TABLE `inventory_counts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sessionId` int NOT NULL,
	`productId` int NOT NULL,
	`theoreticalQty` int NOT NULL,
	`physicalQty` int NOT NULL,
	`variance` int NOT NULL,
	`variancePercentage` decimal(5,2),
	`adjustmentReason` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `inventory_counts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `inventory_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sessionNumber` varchar(50) NOT NULL,
	`locationId` int NOT NULL,
	`sessionDate` timestamp NOT NULL,
	`status` enum('in_progress','completed','cancelled') NOT NULL DEFAULT 'in_progress',
	`zone` varchar(100),
	`notes` text,
	`userId` int NOT NULL,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `inventory_sessions_id` PRIMARY KEY(`id`),
	CONSTRAINT `inventory_sessions_sessionNumber_unique` UNIQUE(`sessionNumber`)
);
--> statement-breakpoint
CREATE TABLE `stock_adjustments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`adjustmentNumber` varchar(50) NOT NULL,
	`productId` int NOT NULL,
	`locationId` int NOT NULL,
	`adjustmentType` enum('receipt','inventory','damage','expiry','theft','return','transfer','correction') NOT NULL,
	`quantity` int NOT NULL,
	`reason` text,
	`referenceId` int,
	`userId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `stock_adjustments_id` PRIMARY KEY(`id`),
	CONSTRAINT `stock_adjustments_adjustmentNumber_unique` UNIQUE(`adjustmentNumber`)
);
--> statement-breakpoint
CREATE TABLE `stock_receipt_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`receiptId` int NOT NULL,
	`productId` int NOT NULL,
	`quantity` int NOT NULL,
	`unitCost` decimal(10,2) NOT NULL,
	`expiryDate` date,
	`batchNumber` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `stock_receipt_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `stock_receipts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`receiptNumber` varchar(50) NOT NULL,
	`locationId` int NOT NULL,
	`supplierId` int,
	`supplierName` varchar(255),
	`receiptDate` timestamp NOT NULL,
	`totalAmount` decimal(10,2) NOT NULL DEFAULT '0.00',
	`notes` text,
	`userId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `stock_receipts_id` PRIMARY KEY(`id`),
	CONSTRAINT `stock_receipts_receiptNumber_unique` UNIQUE(`receiptNumber`)
);
--> statement-breakpoint
ALTER TABLE `inventory_counts` ADD CONSTRAINT `inventory_counts_sessionId_inventory_sessions_id_fk` FOREIGN KEY (`sessionId`) REFERENCES `inventory_sessions`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `inventory_counts` ADD CONSTRAINT `inventory_counts_productId_products_id_fk` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `inventory_sessions` ADD CONSTRAINT `inventory_sessions_locationId_locations_id_fk` FOREIGN KEY (`locationId`) REFERENCES `locations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `inventory_sessions` ADD CONSTRAINT `inventory_sessions_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `stock_adjustments` ADD CONSTRAINT `stock_adjustments_productId_products_id_fk` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `stock_adjustments` ADD CONSTRAINT `stock_adjustments_locationId_locations_id_fk` FOREIGN KEY (`locationId`) REFERENCES `locations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `stock_adjustments` ADD CONSTRAINT `stock_adjustments_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `stock_receipt_items` ADD CONSTRAINT `stock_receipt_items_receiptId_stock_receipts_id_fk` FOREIGN KEY (`receiptId`) REFERENCES `stock_receipts`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `stock_receipt_items` ADD CONSTRAINT `stock_receipt_items_productId_products_id_fk` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `stock_receipts` ADD CONSTRAINT `stock_receipts_locationId_locations_id_fk` FOREIGN KEY (`locationId`) REFERENCES `locations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `stock_receipts` ADD CONSTRAINT `stock_receipts_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;