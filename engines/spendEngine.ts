import { calculateSafeSpend } from './formulas/safeSpend';

export interface RawTransaction {
  id: string;
  amount: number; // Positive is expense, negative is income (or vice versa, let's use positive for expense, negative for income in this engine)
  category: string;
  date: string; // ISO format
  isCash: boolean;
  isRecurring: boolean;
}

export interface SpendLimitsInput {
  monthlyIncome: number;
  fixedOverheads: number;
  savingsTarget: number;
  bufferMarginRate: number;
  daysInMonth: number;
  currentDay: number;
}

export interface SpendAnalysisResult {
  totalSpending: number;
  categoryTotals: Record<string, number>;
  cashSpending: number;
  recurringSpending: number;
  averageDailySpending: number;
  averageWeeklySpending: number;
  safeDiscretionaryLimit: number;
  safeDailyLimit: number;
}

export class SpendEngine {
  /**
   * Evaluates historical trends, aggregates transaction segments, and calculates safe discretionary budgets.
   */
  static analyze(
    transactions: RawTransaction[],
    limitsInput: SpendLimitsInput
  ): SpendAnalysisResult {
    let totalSpending = 0;
    let cashSpending = 0;
    let recurringSpending = 0;
    const categoryTotals: Record<string, number> = {};

    // Process transactions
    for (const tx of transactions) {
      if (tx.amount > 0) {
        totalSpending += tx.amount;
        categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + tx.amount;

        if (tx.isCash) {
          cashSpending += tx.amount;
        }
        if (tx.isRecurring) {
          recurringSpending += tx.amount;
        }
      }
    }

    // Call safeSpend formulas
    const safeSpendMath = calculateSafeSpend(
      limitsInput.monthlyIncome,
      limitsInput.fixedOverheads,
      limitsInput.savingsTarget,
      limitsInput.bufferMarginRate,
      totalSpending,
      limitsInput.daysInMonth,
      limitsInput.currentDay
    );

    const averageDailySpending = limitsInput.currentDay > 1 
      ? Number((totalSpending / (limitsInput.currentDay - 1)).toFixed(2))
      : totalSpending;

    return {
      totalSpending: Number(totalSpending.toFixed(2)),
      categoryTotals,
      cashSpending: Number(cashSpending.toFixed(2)),
      recurringSpending: Number(recurringSpending.toFixed(2)),
      averageDailySpending,
      averageWeeklySpending: Number((averageDailySpending * 7).toFixed(2)),
      safeDiscretionaryLimit: safeSpendMath.remainingMonthlyDiscretionary,
      safeDailyLimit: safeSpendMath.safeDailyLimit,
    };
  }
}
