CREATE TABLE `announcements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(180) NOT NULL,
	`body` text NOT NULL,
	`audience` varchar(80) NOT NULL DEFAULT 'citywide',
	`publishedAt` timestamp NOT NULL DEFAULT (now()),
	`publishedBy` int,
	CONSTRAINT `announcements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `departments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(120) NOT NULL,
	`zone` varchar(80) NOT NULL,
	`contactOfficer` varchar(120),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `departments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ticketId` varchar(32) NOT NULL,
	`reporterId` int,
	`category` enum('pothole','garbage','waterlogging','streetlight','other') NOT NULL,
	`description` text NOT NULL,
	`photoUrl` text,
	`address` text,
	`locality` varchar(120),
	`ward` varchar(120) NOT NULL,
	`latitude` varchar(24) NOT NULL,
	`longitude` varchar(24) NOT NULL,
	`status` enum('submitted','under_review','assigned','in_progress','resolved','closed','reopened') NOT NULL DEFAULT 'submitted',
	`assignedDept` varchar(120),
	`assignedOfficerId` int,
	`assignedOfficerName` varchar(120),
	`priorityScore` int NOT NULL DEFAULT 0,
	`voteCount` int NOT NULL DEFAULT 0,
	`duplicateOfReportId` int,
	`aiTags` json,
	`aiConfidenceScore` int,
	`resolutionReportUrl` text,
	`submittedAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`resolvedAt` timestamp,
	CONSTRAINT `reports_id` PRIMARY KEY(`id`),
	CONSTRAINT `reports_ticketId_unique` UNIQUE(`ticketId`)
);
--> statement-breakpoint
CREATE TABLE `sos_alerts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`latitude` varchar(24) NOT NULL,
	`longitude` varchar(24) NOT NULL,
	`status` varchar(40) NOT NULL DEFAULT 'broadcast',
	`respondingUnit` varchar(120),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `sos_alerts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `status_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`reportId` int NOT NULL,
	`fromStatus` varchar(40),
	`toStatus` varchar(40) NOT NULL,
	`changedBy` int,
	`note` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `status_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `votes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`reportId` int NOT NULL,
	`userId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `votes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','citizen','admin','gov_official','super_admin') NOT NULL DEFAULT 'citizen';