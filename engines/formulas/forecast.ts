export interface ForecastInputData {
  currentBalance: number;
  monthlySalary: number;
  monthlyBills: number; // fixed recurrent bills + EMIs
  discretionarySpending: number; // expected discretionary
  otherIncome: number;
  otherExpenses: number;
}

export interface GoalTarget {
  id: string;
  name: string;
  targetValue: number;
  currentValue: number;
}

export interface ForecastProjections {
  timeline: { month: number; balance: number }[];
  monthsToGoal: { id: string; name: string; monthsRemaining: number }[];
  emergencyFundStatus: { currentMonthsSaved: number; matchesTarget: boolean };
}

/**
 * Projects balances, emergency funds, and goal milestones over N months.
 */
export function projectFinancialFuture(
  data: ForecastInputData,
  goals: GoalTarget[],
  monthsLimit: number = 24,
  targetEmergencyMonths: number = 6
): ForecastProjections {
  const netMonthlyCashFlow = data.monthlySalary + data.otherIncome - data.monthlyBills - data.discretionarySpending - data.otherExpenses;
  
  const timeline: { month: number; balance: number }[] = [];
  let simulatedBalance = data.currentBalance;

  for (let month = 1; month <= monthsLimit; month++) {
    simulatedBalance += netMonthlyCashFlow;
    timeline.push({
      month,
      balance: Number(simulatedBalance.toFixed(2)),
    });
  }

  // Calculate remaining months for each goal
  const monthsToGoal = goals.map((g) => {
    if (g.currentValue >= g.targetValue) {
      return { id: g.id, name: g.name, monthsRemaining: 0 };
    }
    if (netMonthlyCashFlow <= 0) {
      // Impossible to save with zero/negative cashflow
      return { id: g.id, name: g.name, monthsRemaining: -1 };
    }
    const needed = g.targetValue - g.currentValue;
    const monthsRemaining = Math.ceil(needed / netMonthlyCashFlow);
    return { id: g.id, name: g.name, monthsRemaining };
  });

  // Calculate current emergency fund saved in months
  const monthlyOverhead = data.monthlyBills;
  const currentMonthsSaved = monthlyOverhead > 0 ? data.currentBalance / monthlyOverhead : 999;

  return {
    timeline,
    monthsToGoal,
    emergencyFundStatus: {
      currentMonthsSaved: Number(currentMonthsSaved.toFixed(1)),
      matchesTarget: currentMonthsSaved >= targetEmergencyMonths,
    },
  };
}
