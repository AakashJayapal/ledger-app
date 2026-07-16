export interface DebtItem {
  id: string;
  name: string;
  principal: number;
  interestRate: number; // Annual interest percentage (e.g. 12.0 for 12%)
  minPayment: number;
}

export interface PayoffScheduleResult {
  monthsToPayoff: number;
  totalInterestPaid: number;
  payoffTimeline: { month: number; totalRemainingDebt: number; interestPaidThisMonth: number }[];
}

/**
 * Simulates debt payoff schedule using Snowball or Avalanche strategies.
 */
export function simulateDebtPayoff(
  debts: DebtItem[],
  extraMonthlyPayment: number,
  strategy: 'snowball' | 'avalanche'
): PayoffScheduleResult {
  // Deep clone to keep pure and stateless
  let activeDebts = debts.map((d) => ({ ...d }));
  
  let month = 0;
  let totalInterestPaid = 0;
  const payoffTimeline: { month: number; totalRemainingDebt: number; interestPaidThisMonth: number }[] = [];

  // Sort criteria
  const sortDebts = () => {
    if (strategy === 'snowball') {
      // Smallest principal first
      activeDebts.sort((a, b) => a.principal - b.principal);
    } else {
      // Highest interest rate first
      activeDebts.sort((a, b) => b.interestRate - a.interestRate);
    }
  };

  while (activeDebts.some((d) => d.principal > 0) && month < 360) { // Limit to 30 years to prevent infinity loops
    month++;
    sortDebts();

    let interestPaidThisMonth = 0;
    let availableExtra = extraMonthlyPayment;

    // 1. Accrue monthly interest and pay minimum payments
    for (const debt of activeDebts) {
      if (debt.principal <= 0) continue;

      const monthlyInterest = (debt.principal * (debt.interestRate / 100)) / 12;
      debt.principal += monthlyInterest;
      interestPaidThisMonth += monthlyInterest;
      totalInterestPaid += monthlyInterest;

      // Deduct minimum payment (cannot pay more than principal + interest accrued)
      const payment = Math.min(debt.minPayment, debt.principal);
      debt.principal -= payment;
    }

    // 2. Distribute extra monthly rollover payment to the prioritized debt
    for (const debt of activeDebts) {
      if (debt.principal <= 0) continue;
      if (availableExtra <= 0) break;

      const extraApplied = Math.min(availableExtra, debt.principal);
      debt.principal -= extraApplied;
      availableExtra -= extraApplied;
    }

    // Filter out fully paid debts
    const totalRemainingDebt = activeDebts.reduce((sum, d) => sum + Math.max(0, d.principal), 0);

    payoffTimeline.push({
      month,
      totalRemainingDebt: Number(totalRemainingDebt.toFixed(2)),
      interestPaidThisMonth: Number(interestPaidThisMonth.toFixed(2)),
    });

    if (totalRemainingDebt <= 0) break;
  }

  return {
    monthsToPayoff: month,
    totalInterestPaid: Number(totalInterestPaid.toFixed(2)),
    payoffTimeline,
  };
}
