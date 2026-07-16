export interface ScoreInput {
  savingsRate: number; // e.g. 0.20 (20%)
  targetSavingsRate: number; // e.g. 0.30
  debtToIncomeRatio: number; // e.g. 0.35
  cashFlowRatio: number; // net cash / total income (e.g. 0.15)
  emergencyFundMonths: number; // e.g. 4 months
  targetEmergencyMonths: number; // e.g. 6 months
  budgetOverspendRatio: number; // budget spent / budget limit (e.g. 0.95)
  trackingConsistencyRate: number; // e.g. 0.90 (90% logged days)
}

export interface ScoreBreakdown {
  savings: number;
  debt: number;
  cashFlow: number;
  emergencyFund: number;
  budget: number;
  consistency: number;
  total: number;
}

/**
 * Calculates a composite 0-100 financial health score based on dynamic weights.
 */
export function calculateFinancialScore(
  input: ScoreInput,
  weights: {
    savings: number;
    debt: number;
    cashFlow: number;
    emergencyFund: number;
    budget: number;
    consistency: number;
  }
): ScoreBreakdown {
  // 1. Savings score: Proportional to target savings rate (capped at weights.savings)
  const savingsTargetFraction = input.targetSavingsRate > 0 ? input.savingsRate / input.targetSavingsRate : 1;
  const savings = Math.max(0, Math.min(weights.savings, weights.savings * savingsTargetFraction));

  // 2. Debt score: Decreases as DTI increases (ideal DTI is < 0.36. Lockout at 1.0 DTI)
  let debtFraction = 1 - input.debtToIncomeRatio;
  if (input.debtToIncomeRatio <= 0.36) debtFraction = 1.0;
  const debt = Math.max(0, Math.min(weights.debt, weights.debt * debtFraction));

  // 3. Cash Flow score: Net positive cash ratio (max 20)
  const cashFlowFraction = input.cashFlowRatio > 0 ? 1.0 : Math.max(0, 1 + input.cashFlowRatio);
  const cashFlow = Math.max(0, Math.min(weights.cashFlow, weights.cashFlow * cashFlowFraction));

  // 4. Emergency Fund score: Months saved vs Target months (max 15)
  const emergencyFraction = input.targetEmergencyMonths > 0 ? input.emergencyFundMonths / input.targetEmergencyMonths : 1;
  const emergencyFund = Math.max(0, Math.min(weights.emergencyFund, weights.emergencyFund * emergencyFraction));

  // 5. Budget score: Compliance multiplier (1.0 or lower if overspent, max 12)
  const budgetFraction = input.budgetOverspendRatio <= 1.0 ? 1.0 : Math.max(0, 2 - input.budgetOverspendRatio);
  const budget = Math.max(0, Math.min(weights.budget, weights.budget * budgetFraction));

  // 6. Consistency score: Direct tracker logs rate (max 10)
  const consistency = Math.max(0, Math.min(weights.consistency, weights.consistency * input.trackingConsistencyRate));

  const total = Math.round(savings + debt + cashFlow + emergencyFund + budget + consistency);

  return {
    savings: Number(savings.toFixed(1)),
    debt: Number(debt.toFixed(1)),
    cashFlow: Number(cashFlow.toFixed(1)),
    emergencyFund: Number(emergencyFund.toFixed(1)),
    budget: Number(budget.toFixed(1)),
    consistency: Number(consistency.toFixed(1)),
    total: Math.max(0, Math.min(100, total)),
  };
}
