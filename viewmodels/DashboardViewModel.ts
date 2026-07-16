import { TransactionRepository } from '../repositories/transactionRepository';
import { WalletRepository } from '../repositories/walletRepository';
import { ReminderRepository } from '../repositories/reminderRepository';
import { SpendEngine } from '../engines/spendEngine';
import { ScoreEngine } from '../engines/scoreEngine';
import { CalendarEngine } from '../engines/calendarEngine';
import { ForecastEngine } from '../engines/forecastEngine';
import { FinancialEventBus } from '../core/eventBus';

export class DashboardViewModel {
  private userId: string;
  private isCached = false;
  private cachedData: any = null;

  constructor(userId: string) {
    this.userId = userId;

    // Listen to changes to flush cache
    FinancialEventBus.subscribe('TransactionCreated', () => {
      this.isCached = false;
    });
    FinancialEventBus.subscribe('ReminderCreated', () => {
      this.isCached = false;
    });
  }

  async getDashboardData() {
    if (this.isCached && this.cachedData) {
      return this.cachedData;
    }

    // 1. Fetch raw transaction lists from TransactionRepository
    const txs = await TransactionRepository.getByUserId(this.userId);
    const mappedTxs = txs.map(t => ({
      id: t.id,
      amount: Number(t.amount),
      category: t.category,
      date: t.date,
      isCash: t.isCash === 1 || t.isCash === true,
      isRecurring: t.isRecurring === 1 || t.isRecurring === true,
    }));

    // 2. Fetch wallets
    const wallets = await WalletRepository.getByUserId(this.userId);
    const balance = wallets.reduce((sum, w) => sum + Number(w.balance), 0);

    // 3. Fetch reminders
    const calendarReminders = await ReminderRepository.getByUserId(this.userId);
    const mappedReminders = calendarReminders.map(r => ({
      id: r.id,
      title: r.title,
      type: r.type as any,
      date: r.dueDate,
      amount: r.amount ? Number(r.amount) : undefined,
      isCompleted: r.status === 'completed',
    }));

    // 4. Run calculations
    const spendAnalysis = SpendEngine.analyze(mappedTxs, {
      monthlyIncome: 6000,
      fixedOverheads: 2000,
      savingsTarget: 1500,
      bufferMarginRate: 0.10,
      daysInMonth: 30,
      currentDay: new Date().getDate(),
    });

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

    const calendar = CalendarEngine.compileTimeline(mappedReminders);

    const forecast = ForecastEngine.project(
      {
        currentBalance: balance,
        monthlySalary: 6000,
        monthlyBills: 2000,
        discretionarySpending: 1500,
        otherIncome: 0,
        otherExpenses: 0,
      },
      [],
      12,
      6
    );

    this.cachedData = {
      cashBalance: balance,
      spendAnalysis,
      score,
      calendar,
      forecast,
    };
    this.isCached = true;

    return this.cachedData;
  }
}
