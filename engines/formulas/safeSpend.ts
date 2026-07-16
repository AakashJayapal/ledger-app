/**
 * Calculates safe discretionary spending limits.
 * Formula: Safe = (Income - Overheads - SavingsTarget) * (1 - BufferRate)
 */
export function calculateSafeSpend(
  monthlyIncome: number,
  fixedOverheads: number,
  savingsTarget: number,
  bufferMarginRate: number,
  discretionarySpentThisMonth: number,
  daysInMonth: number = 30,
  currentDayOfMonth: number = 1
): {
  monthlyLimit: number;
  remainingMonthlyDiscretionary: number;
  safeDailyLimit: number;
  bufferAmount: number;
} {
  const disposableIncome = Math.max(0, monthlyIncome - fixedOverheads - savingsTarget);
  const bufferAmount = disposableIncome * bufferMarginRate;
  
  const monthlyLimit = Math.max(0, disposableIncome - bufferAmount);
  const remainingMonthlyDiscretionary = Math.max(0, monthlyLimit - discretionarySpentThisMonth);

  const remainingDays = Math.max(1, daysInMonth - currentDayOfMonth + 1);
  const safeDailyLimit = Number((remainingMonthlyDiscretionary / remainingDays).toFixed(2));

  return {
    monthlyLimit: Number(monthlyLimit.toFixed(2)),
    remainingMonthlyDiscretionary: Number(remainingMonthlyDiscretionary.toFixed(2)),
    safeDailyLimit,
    bufferAmount: Number(bufferAmount.toFixed(2)),
  };
}
