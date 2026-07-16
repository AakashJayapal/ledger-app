import { TransactionRepository } from '../../../repositories/transactionRepository';
import { WalletRepository } from '../../../repositories/walletRepository';
import { ReminderRepository } from '../../../repositories/reminderRepository';
import { LoanRepository } from '../../../repositories/loanRepository';
import { SpendEngine } from '../../../engines/spendEngine';
import { ScoreEngine } from '../../../engines/scoreEngine';
import { DebtEngine } from '../../../engines/debtEngine';

export class AIContextBuilder {
  /**
   * Constructs a sanitized, read-only daily brief summary block.
   */
  static async getDailyBriefContext(userId: string) {
    const wallets = await WalletRepository.getByUserId(userId);
    const balance = wallets.reduce((sum, w) => sum + Number(w.balance), 0);

    const reminders = await ReminderRepository.getByUserId(userId);
    const pendingTasks = reminders.filter(r => r.status === 'pending');
    
    const upcomingEMIs = reminders
      .filter(r => r.type === 'emi' && r.status === 'pending')
      .map(r => ({
        title: r.title,
        amount: r.amount ? Number(r.amount) : 0,
        dueDate: r.dueDate,
      }));

    const txs = await TransactionRepository.getByUserId(userId);
    const mappedTxs = txs.map(t => ({
      id: t.id,
      amount: Number(t.amount),
      category: t.category,
      date: t.date,
      isCash: t.isCash === 1,
      isRecurring: t.isRecurring === 1,
    }));

    const spendAnalysis = SpendEngine.analyze(mappedTxs, {
      monthlyIncome: 6000,
      fixedOverheads: 2000,
      savingsTarget: 1500,
      bufferMarginRate: 0.10,
      daysInMonth: 30,
      currentDay: new Date().getDate(),
    });

    return {
      cashBalance: balance,
      safeSpendToday: spendAnalysis.safeDailyLimit,
      upcomingEMIs,
      pendingTaskCount: pendingTasks.length,
    };
  }

  /**
   * Constructs a sanitized summary block of outstanding debts.
   */
  static async getDebtCoachContext(userId: string, extraMonthlyPayment: number) {
    const userLoans = await LoanRepository.getByUserId(userId);
    const mappedDebts = userLoans.map(l => ({
      id: l.id,
      name: l.name,
      principal: Number(l.outstandingAmount),
      interestRate: Number(l.interestRate),
      minPayment: Number(l.emiAmount),
    }));

    const result = DebtEngine.analyzeRepayment(mappedDebts, extraMonthlyPayment, 0, 0, 0);

    return {
      outstandingTotal: mappedDebts.reduce((sum, d) => sum + d.principal, 0),
      avalancheMonthsToPayoff: result.avalanche.monthsToPayoff,
      snowballMonthsToPayoff: result.snowball.monthsToPayoff,
      interestSaved: result.interestSaved,
    };
  }

  /**
   * Constructs a sanitized score coach overview summary.
   */
  static async getFinancialCoachContext(userId: string) {
    const score = ScoreEngine.evaluate({
      savingsRate: 0.25,
      targetSavingsRate: 0.30,
      debtToIncomeRatio: 0.15,
      cashFlowRatio: 0.20,
      emergencyFundMonths: 4,
      targetEmergencyMonths: 6,
      budgetOverspendRatio: 0.90,
      trackingConsistencyRate: 0.95,
    });

    return {
      score: score.total,
      savingsRateScore: score.savings,
      consistencyScore: score.consistency,
      recommendations: [
        'Maintain current savings rate to reach emergency fund targets',
        'Consolidate small balance items to maximize consistency rating',
      ],
    };
  }
}
