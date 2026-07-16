export const SUPPORTED_CURRENCIES = ['EUR', 'INR', 'USD', 'GBP'] as const;
export type Currency = typeof SUPPORTED_CURRENCIES[number];

export const LOAN_TYPES = [
  'home',
  'gold',
  'vehicle',
  'personal',
  'mortgage',
  'friend',
  'family',
  'credit_card',
] as const;
export type LoanType = typeof LOAN_TYPES[number];

export const INSURANCE_TYPES = ['life', 'health', 'vehicle', 'property', 'other'] as const;
export type InsuranceType = typeof INSURANCE_TYPES[number];

export const BUDGET_CATEGORIES = [
  'Food',
  'Petrol',
  'Medical',
  'Shopping',
  'Rent',
  'Utilities',
  'Subscription',
  'Other',
] as const;
export type BudgetCategory = typeof BUDGET_CATEGORIES[number];

export const FINANCIAL_SCORE_WEIGHTS = {
  savings: 25,
  debt: 18,
  cashFlow: 20,
  emergencyFund: 15,
  budget: 12,
  consistency: 10,
};

export const SAFE_SPENDING_PARAMS = {
  bufferMarginRate: 0.10, // 10% margin buffer
};

export const EMERGENCY_FUND_TARGET_MONTHS = 6;

export const REMINDER_DEFAULTS = {
  daysBeforeExpiry: 30,
  recurringCheckIntervalHours: 24,
};
