import { sqliteTable, text, integer, real, customType } from 'drizzle-orm/sqlite-core';

const numeric = customType<{ data: number }>({
  dataType() { return 'real'; }
});

// 1. User Profiles
export const profiles = sqliteTable('profiles', {
  id: text('id').primaryKey(),
  email: text('email').unique().notNull(),
  fullName: text('fullName'),
  currency: text('currency').default('EUR').notNull(),
  createdAt: text('createdAt').notNull(),
});

// 2. Wallets (Lightweight multi-currency support)
export const wallets = sqliteTable('wallets', {
  id: text('id').primaryKey(),
  userId: text('userId').references(() => profiles.id).notNull(),
  name: text('name').notNull(), // e.g., 'EUR Savings Wallet', 'INR Cash Wallet'
  currency: text('currency').notNull(), // EUR, INR, USD, GBP
  balance: numeric('balance').default(0).notNull(),
  createdAt: text('createdAt').notNull(),
});

// 3. Financial Accounts
export const accounts = sqliteTable('accounts', {
  id: text('id').primaryKey(),
  userId: text('userId').references(() => profiles.id).notNull(),
  walletId: text('walletId').references(() => wallets.id), // Links account to a specific currency wallet
  name: text('name').notNull(),
  type: text('type').notNull(), // bank, cash, credit_card, investment
  balance: numeric('balance').default(0).notNull(),
  currency: text('currency').notNull(),
  createdAt: text('createdAt').notNull(),
});

// 4. Document Vault
export const documents = sqliteTable('documents', {
  id: text('id').primaryKey(),
  userId: text('userId').references(() => profiles.id).notNull(),
  name: text('name').notNull(),
  filePath: text('filePath').notNull(), // Local encrypted file path
  category: text('category').notNull(), // bank_statement, payslip, loan_agreement, PAN, identity, etc.
  encryptionIv: text('encryptionIv').notNull(),
  fileHash: text('fileHash').notNull(),
  extractedData: text('extractedData'), // JSON parsed response
  createdAt: text('createdAt').notNull(),
});

// 5. Document Expiry Tracker
export const documentExpiry = sqliteTable('document_expiry', {
  id: text('id').primaryKey(),
  documentId: text('documentId').references(() => documents.id).notNull(),
  docType: text('docType').notNull(), // passport, license, visa, insurance, rc_book, puc
  expiryDate: text('expiryDate').notNull(),
  reminderDaysBefore: integer('reminderDaysBefore').default(30).notNull(),
  status: text('status').default('active').notNull(),
  createdAt: text('createdAt').notNull(),
});

// 6. Assets Tracker
export const assets = sqliteTable('assets', {
  id: text('id').primaryKey(),
  userId: text('userId').references(() => profiles.id).notNull(),
  name: text('name').notNull(),
  category: text('category').notNull(), // real_estate, gold, vehicle, laptop, mutual_funds, stocks, cash
  value: numeric('value').notNull(),
  currency: text('currency').notNull(),
  lastUpdated: text('lastUpdated').notNull(),
  createdAt: text('createdAt').notNull(),
});

// 7. Insurance Tracker
export const insurance = sqliteTable('insurance', {
  id: text('id').primaryKey(),
  userId: text('userId').references(() => profiles.id).notNull(),
  policyNumber: text('policyNumber').notNull(),
  companyName: text('companyName').notNull(),
  premiumAmount: numeric('premiumAmount').notNull(),
  renewalDate: text('renewalDate').notNull(),
  coverageAmount: numeric('coverageAmount').notNull(),
  nominee: text('nominee').notNull(),
  documentId: text('documentId').references(() => documents.id),
  createdAt: text('createdAt').notNull(),
});

// 8. Loans & Debts
export const loans = sqliteTable('loans', {
  id: text('id').primaryKey(),
  userId: text('userId').references(() => profiles.id).notNull(),
  name: text('name').notNull(),
  type: text('type').notNull(), // home, gold, vehicle, personal, mortgage, friend, family, credit_card
  totalAmount: numeric('totalAmount').notNull(),
  outstandingAmount: numeric('outstandingAmount').notNull(),
  interestRate: numeric('interestRate').notNull(),
  emiAmount: numeric('emiAmount').notNull(),
  dueDay: integer('dueDay').notNull(),
  startDate: text('startDate').notNull(),
  remainingMonths: integer('remainingMonths'),
  notes: text('notes'),
  createdAt: text('createdAt').notNull(),
});

// 9. Loan Payments History
export const loanPayments = sqliteTable('loan_payments', {
  id: text('id').primaryKey(),
  loanId: text('loanId').references(() => loans.id).notNull(),
  paymentDate: text('paymentDate').notNull(),
  amount: numeric('amount').notNull(),
  paymentMethod: text('paymentMethod').notNull(),
  receiptDocumentId: text('receiptDocumentId').references(() => documents.id),
  remainingOutstanding: numeric('remainingOutstanding').notNull(),
  createdAt: text('createdAt').notNull(),
});

// 10. Borrow & Lend
export const borrowLend = sqliteTable('borrow_lend', {
  id: text('id').primaryKey(),
  userId: text('userId').references(() => profiles.id).notNull(),
  personName: text('personName').notNull(),
  amount: numeric('amount').notNull(),
  direction: text('direction').notNull(), // borrow or lend
  paidAmount: numeric('paidAmount').default(0).notNull(),
  dueDate: text('dueDate'),
  notes: text('notes'),
  createdAt: text('createdAt').notNull(),
});

// 11. Transactions
export const transactions = sqliteTable('transactions', {
  id: text('id').primaryKey(),
  userId: text('userId').references(() => profiles.id).notNull(),
  accountId: text('accountId').references(() => accounts.id),
  documentId: text('documentId').references(() => documents.id),
  amount: numeric('amount').notNull(),
  currency: text('currency').notNull(),
  type: text('type').notNull(), // income, expense, transfer
  category: text('category').notNull(),
  merchant: text('merchant'),
  description: text('description'),
  transactionDate: text('transactionDate').notNull(),
  isRecurring: integer('isRecurring', { mode: 'boolean' }).default(false).notNull(),
  tags: text('tags'),
  originalCurrency: text('originalCurrency'),
  exchangeRate: numeric('exchangeRate').default(1.0),
  createdAt: text('createdAt').notNull(),
});

// 12. Recurring Transactions & Subscriptions
export const subscriptions = sqliteTable('subscriptions', {
  id: text('id').primaryKey(),
  userId: text('userId').references(() => profiles.id).notNull(),
  name: text('name').notNull(),
  amount: numeric('amount').notNull(),
  currency: text('currency').notNull(),
  billingCycle: text('billingCycle').default('monthly').notNull(), // monthly, yearly, weekly
  nextBillingDate: text('nextBillingDate').notNull(),
  status: text('status').default('active').notNull(), // active, unused, duplicate, cancelled
  accountId: text('accountId').references(() => accounts.id),
  createdAt: text('createdAt').notNull(),
});

// 13. Budgets
export const budgets = sqliteTable('budgets', {
  id: text('id').primaryKey(),
  userId: text('userId').references(() => profiles.id).notNull(),
  category: text('category').notNull(),
  limitAmount: numeric('limitAmount').notNull(),
  spentAmount: numeric('spentAmount').default(0).notNull(),
  monthYear: text('monthYear').notNull(),
  createdAt: text('createdAt').notNull(),
});

// 14. Cash Entries (Sunday Wizard Logs)
export const cashEntries = sqliteTable('cash_entries', {
  id: text('id').primaryKey(),
  userId: text('userId').references(() => profiles.id).notNull(),
  amount: numeric('amount').notNull(),
  category: text('category').notNull(), // Food, Petrol, Medical, Shopping, Other
  entryDate: text('entryDate').notNull(),
  notes: text('notes'),
  createdAt: text('createdAt').notNull(),
});

// 15. Financial Inbox Tasks
export const inboxTasks = sqliteTable('inbox_tasks', {
  id: text('id').primaryKey(),
  userId: text('userId').references(() => profiles.id).notNull(),
  type: text('type').notNull(), // UPLOAD_PAYSLIP, UPLOAD_STATEMENT, CONFIRM_EMI, etc.
  monthYear: text('monthYear').notNull(),
  priority: text('priority').default('medium').notNull(), // critical, high, medium, low
  status: text('status').default('pending').notNull(),
  refId: text('refId'),
  description: text('description').notNull(),
  createdAt: text('createdAt').notNull(),
});

// 16. Snapshots (Daily / Monthly History)
export const snapshots = sqliteTable('snapshots', {
  id: text('id').primaryKey(),
  userId: text('userId').references(() => profiles.id).notNull(),
  cashBalance: numeric('cashBalance').notNull(),
  totalDebt: numeric('totalDebt').notNull(),
  totalAssets: numeric('totalAssets').notNull(),
  investments: numeric('investments').notNull(),
  netWorth: numeric('netWorth').notNull(),
  financialScore: integer('financialScore').notNull(),
  exchangeRates: text('exchangeRates'), // JSON block of conversion snapshot
  snapshotDate: text('snapshotDate').notNull(),
  createdAt: text('createdAt').notNull(),
});

// 17. Financial Scores History
export const financialScores = sqliteTable('financial_scores', {
  id: text('id').primaryKey(),
  userId: text('userId').references(() => profiles.id).notNull(),
  score: integer('score').notNull(),
  reasoning: text('reasoning').notNull(), // JSON details
  scoreDate: text('scoreDate').notNull(),
  createdAt: text('createdAt').notNull(),
});

// 18. Monthly Reports Archival
export const monthlyReports = sqliteTable('monthly_reports', {
  id: text('id').primaryKey(),
  userId: text('userId').references(() => profiles.id).notNull(),
  monthYear: text('monthYear').notNull(),
  income: numeric('income').notNull(),
  expenses: numeric('expenses').notNull(),
  savings: numeric('savings').notNull(),
  debtPaid: numeric('debtPaid').notNull(),
  netWorthEnd: numeric('netWorthEnd').notNull(),
  scoreEnd: integer('scoreEnd').notNull(),
  reportPdfPath: text('reportPdfPath'),
  createdAt: text('createdAt').notNull(),
});

// 19. Git-style Financial Timeline Events
export const timelineEvents = sqliteTable('timeline_events', {
  id: text('id').primaryKey(),
  userId: text('userId').references(() => profiles.id).notNull(),
  eventType: text('eventType').notNull(),
  description: text('description').notNull(),
  eventDate: text('eventDate').notNull(),
  refId: text('refId'),
  createdAt: text('createdAt').notNull(),
});

// 20. Audit Logs
export const auditLogs = sqliteTable('audit_logs', {
  id: text('id').primaryKey(),
  userId: text('userId').references(() => profiles.id).notNull(),
  action: text('action').notNull(), // KEY_ROTATION, LOCKOUT, DB_DECRYPT
  details: text('details'),
  timestamp: text('timestamp').notNull(),
});

// 21. Device Sessions
export const deviceSessions = sqliteTable('device_sessions', {
  id: text('id').primaryKey(),
  userId: text('userId').references(() => profiles.id).notNull(),
  deviceToken: text('deviceToken').notNull(),
  lastActive: text('lastActive').notNull(),
  rootDetected: integer('rootDetected', { mode: 'boolean' }).default(false).notNull(),
});

// 22. Exchange Rate History
export const exchangeRateHistory = sqliteTable('exchange_rate_history', {
  id: text('id').primaryKey(),
  rateDate: text('rateDate').notNull(),
  eur: numeric('eur').notNull(),
  inr: numeric('inr').notNull(),
  usd: numeric('usd').notNull(),
  gbp: numeric('gbp').notNull(),
  createdAt: text('createdAt').notNull(),
});

// 23. Salary History
export const salaryHistory = sqliteTable('salary_history', {
  id: text('id').primaryKey(),
  userId: text('userId').references(() => profiles.id).notNull(),
  payDate: text('payDate').notNull(),
  grossAmount: numeric('grossAmount').notNull(),
  netAmount: numeric('netAmount').notNull(),
  taxDeductions: numeric('taxDeductions').default(0).notNull(),
  bonusAmount: numeric('bonusAmount').default(0).notNull(),
  payslipDocumentId: text('payslipDocumentId').references(() => documents.id),
  employerName: text('employerName').notNull(),
  createdAt: text('createdAt').notNull(),
});

// 24. Scheduled / Dispatched Reminders
export const reminders = sqliteTable('reminders', {
  id: text('id').primaryKey(),
  userId: text('userId').references(() => profiles.id).notNull(),
  taskId: text('taskId').references(() => inboxTasks.id).notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  scheduledTime: text('scheduledTime').notNull(),
  status: text('status').default('scheduled').notNull(), // scheduled, dispatched, acknowledged
  createdAt: text('createdAt').notNull(),
});

// 25. Local Application Settings
export const appSettings = sqliteTable('app_settings', {
  id: text('id').primaryKey(),
  userId: text('userId').references(() => profiles.id).notNull(),
  defaultCurrency: text('defaultCurrency').default('EUR').notNull(),
  themeMode: text('themeMode').default('dark').notNull(),
  appLockTimeoutMinutes: integer('appLockTimeoutMinutes').default(5).notNull(), // 1, 5, 15, or 0 (immediate)
  biometricsEnabled: integer('biometricsEnabled', { mode: 'boolean' }).default(true).notNull(),
  salarySchedule: text('salarySchedule').default('monthly').notNull(), // monthly, weekly, biweekly
  weekStartsOnDay: integer('weekStartsOnDay').default(1).notNull(), // 1 = Monday, 0 = Sunday
  updatedAt: text('updatedAt').notNull(),
});

// 26. Savings Goals
export const savingsGoals = sqliteTable('savings_goals', {
  id: text('id').primaryKey(),
  userId: text('userId').references(() => profiles.id).notNull(),
  name: text('name').notNull(),
  type: text('type').notNull(), // Emergency Fund, Fixed Deposit, Recurring Deposit, Cash, Gold, Mutual Funds, Custom
  targetAmount: numeric('targetAmount').notNull(),
  currentAmount: numeric('currentAmount').default(0).notNull(),
  currency: text('currency').default('INR').notNull(),
  deadline: text('deadline').notNull(), // YYYY-MM-DD
  status: text('status').default('active').notNull(), // active, completed, closed
  createdAt: text('createdAt').notNull(),
  updatedAt: text('updatedAt').notNull(),
});

export type Profile = typeof profiles.$inferSelect;
export type Wallet = typeof wallets.$inferSelect;
export type Account = typeof accounts.$inferSelect;
export type Document = typeof documents.$inferSelect;
export type DocumentExpiry = typeof documentExpiry.$inferSelect;
export type Asset = typeof assets.$inferSelect;
export type Insurance = typeof insurance.$inferSelect;
export type Loan = typeof loans.$inferSelect;
export type LoanPayment = typeof loanPayments.$inferSelect;
export type BorrowLend = typeof borrowLend.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
export type Subscription = typeof subscriptions.$inferSelect;
export type Budget = typeof budgets.$inferSelect;
export type CashEntry = typeof cashEntries.$inferSelect;
export type InboxTask = typeof inboxTasks.$inferSelect;
export type Snapshot = typeof snapshots.$inferSelect;
export type FinancialScore = typeof financialScores.$inferSelect;
export type MonthlyReport = typeof monthlyReports.$inferSelect;
export type TimelineEvent = typeof timelineEvents.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
export type DeviceSession = typeof deviceSessions.$inferSelect;
export type ExchangeRate = typeof exchangeRateHistory.$inferSelect;
export type SalaryRecord = typeof salaryHistory.$inferSelect;
export type Reminder = typeof reminders.$inferSelect;
export type AppSetting = typeof appSettings.$inferSelect;
export type SavingsGoal = typeof savingsGoals.$inferSelect;
