import { simulateDebtPayoff, DebtItem, PayoffScheduleResult } from './formulas/interest';
import { calculateEMI } from './formulas/emi';

export interface RepaymentComparison {
  emi: number;
  snowball: PayoffScheduleResult;
  avalanche: PayoffScheduleResult;
  interestSaved: number;
  monthsDifference: number;
}

export class DebtEngine {
  /**
   * Evaluates debt portfolios, calculates standard EMIs, and compares payoff strategies.
   */
  static analyzeRepayment(
    debts: DebtItem[],
    extraPayment: number,
    principal: number,
    annualAPR: number,
    months: number
  ): RepaymentComparison {
    const emi = calculateEMI(principal, annualAPR, months);
    const snowball = simulateDebtPayoff(debts, extraPayment, 'snowball');
    const avalanche = simulateDebtPayoff(debts, extraPayment, 'avalanche');

    const interestSaved = Number(Math.max(0, snowball.totalInterestPaid - avalanche.totalInterestPaid).toFixed(2));
    const monthsDifference = Math.abs(snowball.monthsToPayoff - avalanche.monthsToPayoff);

    return {
      emi,
      snowball,
      avalanche,
      interestSaved,
      monthsDifference,
    };
  }
}
