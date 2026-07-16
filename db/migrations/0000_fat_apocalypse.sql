CREATE TABLE `accounts` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`walletId` text,
	`name` text NOT NULL,
	`type` text NOT NULL,
	`balance` real DEFAULT 0 NOT NULL,
	`currency` text NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`walletId`) REFERENCES `wallets`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `app_settings` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`defaultCurrency` text DEFAULT 'EUR' NOT NULL,
	`themeMode` text DEFAULT 'dark' NOT NULL,
	`appLockTimeoutMinutes` integer DEFAULT 5 NOT NULL,
	`biometricsEnabled` integer DEFAULT true NOT NULL,
	`salarySchedule` text DEFAULT 'monthly' NOT NULL,
	`weekStartsOnDay` integer DEFAULT 1 NOT NULL,
	`updatedAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `assets` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`name` text NOT NULL,
	`category` text NOT NULL,
	`value` real NOT NULL,
	`currency` text NOT NULL,
	`lastUpdated` text NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `audit_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`action` text NOT NULL,
	`details` text,
	`timestamp` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `borrow_lend` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`personName` text NOT NULL,
	`amount` real NOT NULL,
	`direction` text NOT NULL,
	`paidAmount` real DEFAULT 0 NOT NULL,
	`dueDate` text,
	`notes` text,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `budgets` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`category` text NOT NULL,
	`limitAmount` real NOT NULL,
	`spentAmount` real DEFAULT 0 NOT NULL,
	`monthYear` text NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `cash_entries` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`amount` real NOT NULL,
	`category` text NOT NULL,
	`entryDate` text NOT NULL,
	`notes` text,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `device_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`deviceToken` text NOT NULL,
	`lastActive` text NOT NULL,
	`rootDetected` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `document_expiry` (
	`id` text PRIMARY KEY NOT NULL,
	`documentId` text NOT NULL,
	`docType` text NOT NULL,
	`expiryDate` text NOT NULL,
	`reminderDaysBefore` integer DEFAULT 30 NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`documentId`) REFERENCES `documents`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `documents` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`name` text NOT NULL,
	`filePath` text NOT NULL,
	`category` text NOT NULL,
	`encryptionIv` text NOT NULL,
	`fileHash` text NOT NULL,
	`extractedData` text,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `exchange_rate_history` (
	`id` text PRIMARY KEY NOT NULL,
	`rateDate` text NOT NULL,
	`eur` real NOT NULL,
	`inr` real NOT NULL,
	`usd` real NOT NULL,
	`gbp` real NOT NULL,
	`createdAt` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `financial_scores` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`score` integer NOT NULL,
	`reasoning` text NOT NULL,
	`scoreDate` text NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `inbox_tasks` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`type` text NOT NULL,
	`monthYear` text NOT NULL,
	`priority` text DEFAULT 'medium' NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`refId` text,
	`description` text NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `insurance` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`policyNumber` text NOT NULL,
	`companyName` text NOT NULL,
	`premiumAmount` real NOT NULL,
	`renewalDate` text NOT NULL,
	`coverageAmount` real NOT NULL,
	`nominee` text NOT NULL,
	`documentId` text,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`documentId`) REFERENCES `documents`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `loan_payments` (
	`id` text PRIMARY KEY NOT NULL,
	`loanId` text NOT NULL,
	`paymentDate` text NOT NULL,
	`amount` real NOT NULL,
	`paymentMethod` text NOT NULL,
	`receiptDocumentId` text,
	`remainingOutstanding` real NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`loanId`) REFERENCES `loans`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`receiptDocumentId`) REFERENCES `documents`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `loans` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`name` text NOT NULL,
	`type` text NOT NULL,
	`totalAmount` real NOT NULL,
	`outstandingAmount` real NOT NULL,
	`interestRate` real NOT NULL,
	`emiAmount` real NOT NULL,
	`dueDay` integer NOT NULL,
	`startDate` text NOT NULL,
	`remainingMonths` integer,
	`notes` text,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `monthly_reports` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`monthYear` text NOT NULL,
	`income` real NOT NULL,
	`expenses` real NOT NULL,
	`savings` real NOT NULL,
	`debtPaid` real NOT NULL,
	`netWorthEnd` real NOT NULL,
	`scoreEnd` integer NOT NULL,
	`reportPdfPath` text,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `profiles` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`fullName` text,
	`currency` text DEFAULT 'EUR' NOT NULL,
	`createdAt` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `profiles_email_unique` ON `profiles` (`email`);--> statement-breakpoint
CREATE TABLE `reminders` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`taskId` text NOT NULL,
	`title` text NOT NULL,
	`body` text NOT NULL,
	`scheduledTime` text NOT NULL,
	`status` text DEFAULT 'scheduled' NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`taskId`) REFERENCES `inbox_tasks`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `salary_history` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`payDate` text NOT NULL,
	`grossAmount` real NOT NULL,
	`netAmount` real NOT NULL,
	`taxDeductions` real DEFAULT 0 NOT NULL,
	`bonusAmount` real DEFAULT 0 NOT NULL,
	`payslipDocumentId` text,
	`employerName` text NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`payslipDocumentId`) REFERENCES `documents`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `snapshots` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`cashBalance` real NOT NULL,
	`totalDebt` real NOT NULL,
	`totalAssets` real NOT NULL,
	`investments` real NOT NULL,
	`netWorth` real NOT NULL,
	`financialScore` integer NOT NULL,
	`exchangeRates` text,
	`snapshotDate` text NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `subscriptions` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`name` text NOT NULL,
	`amount` real NOT NULL,
	`currency` text NOT NULL,
	`billingCycle` text DEFAULT 'monthly' NOT NULL,
	`nextBillingDate` text NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`accountId` text,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`accountId`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `timeline_events` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`eventType` text NOT NULL,
	`description` text NOT NULL,
	`eventDate` text NOT NULL,
	`refId` text,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`accountId` text,
	`documentId` text,
	`amount` real NOT NULL,
	`currency` text NOT NULL,
	`type` text NOT NULL,
	`category` text NOT NULL,
	`merchant` text,
	`description` text,
	`transactionDate` text NOT NULL,
	`isRecurring` integer DEFAULT false NOT NULL,
	`tags` text,
	`originalCurrency` text,
	`exchangeRate` real DEFAULT 1,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`accountId`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`documentId`) REFERENCES `documents`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `wallets` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`name` text NOT NULL,
	`currency` text NOT NULL,
	`balance` real DEFAULT 0 NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action
);
