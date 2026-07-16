import { LoanRepository } from '../repositories/loanRepository';
import { DebtEngine, RepaymentComparison } from '../engines/debtEngine';
import { FinancialEventBus } from '../core/eventBus';

export class LoanViewModel {
  private userId: string;
  private isCached = false;
  private cachedAnalysis: RepaymentComparison | null = null;

  constructor(userId: string) {
    this.userId = userId;
    FinancialEventBus.subscribe('LoanCreated', () => {
      this.isCached = false;
    });
  }

  async getLoanAnalysis(extraMonthlyPayment: number): Promise<RepaymentComparison> {
    if (this.isCached && this.cachedAnalysis) {
      return this.cachedAnalysis;
    }

    const userLoans = await LoanRepository.getByUserId(this.userId);
    const mappedDebts = userLoans.map((l) => ({
      id: l.id,
      name: l.name,
      principal: Number(l.outstandingAmount),
      interestRate: Number(l.interestRate),
      minPayment: Number(l.emiAmount),
    }));

    const analysis = DebtEngine.analyzeRepayment(mappedDebts, extraMonthlyPayment, 0, 0, 0);
    this.cachedAnalysis = analysis;
    this.isCached = true;
    return analysis;
  }
}
