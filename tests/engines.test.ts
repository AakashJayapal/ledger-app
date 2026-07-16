/// <reference types="jest" />
import { SpendEngine, RawTransaction } from '../engines/spendEngine';
import { BudgetEngine } from '../engines/budgetEngine';
import { NetWorthEngine } from '../engines/netWorthEngine';
import { ScoreEngine } from '../engines/scoreEngine';
import { DebtEngine } from '../engines/debtEngine';
import { SnapshotEngine } from '../engines/snapshotEngine';
import { CalendarEngine, CalendarEvent } from '../engines/calendarEngine';
import { ForecastEngine } from '../engines/forecastEngine';

describe('Domain Financial Engines Integration & Boundary Tests', () => {
  
  describe('SpendEngine', () => {
    const txs: RawTransaction[] = [
      { id: '1', amount: 50, category: 'Food', date: '2026-07-01', isCash: true, isRecurring: false },
      { id: '2', amount: 150, category: 'Utilities', date: '2026-07-02', isCash: false, isRecurring: true },
      { id: '3', amount: 200, category: 'Food', date: '2026-07-03', isCash: false, isRecurring: false },
      { id: '4', amount: -100, category: 'Salary', date: '2026-07-04', isCash: false, isRecurring: false }, // Income ignored
    ];

    it('should aggregate category totals, cash vs recurring, and compute safe spend limits', () => {
      const limitsInput = {
        monthlyIncome: 5000,
        fixedOverheads: 1500,
        savingsTarget: 1000,
        bufferMarginRate: 0.10,
        daysInMonth: 30,
        currentDay: 5,
      };

      const result = SpendEngine.analyze(txs, limitsInput);
      expect(result.totalSpending).toBe(400); // 50 + 150 + 200
      expect(result.cashSpending).toBe(50);
      expect(result.recurringSpending).toBe(150);
      expect(result.categoryTotals['Food']).toBe(250);
      expect(result.averageDailySpending).toBe(100); // 400 / (5 - 1)
      expect(result.averageWeeklySpending).toBe(700);

      // Math: disposable = 5000 - 1500 - 1000 = 2500. buffer = 250. limit = 2250.
      // remaining discretionary = 2250 - 400 = 1850.
      // remaining days = 30 - 5 + 1 = 26.
      // daily = 1850 / 26 = 71.15
      expect(result.safeDiscretionaryLimit).toBe(1850);
      expect(result.safeDailyLimit).toBe(71.15);
    });

    it('should handle zero transactions and negative/empty limits inputs gracefully', () => {
      const limitsInput = {
        monthlyIncome: 0,
        fixedOverheads: 0,
        savingsTarget: 0,
        bufferMarginRate: 0,
        daysInMonth: 30,
        currentDay: 1,
      };
      const result = SpendEngine.analyze([], limitsInput);
      expect(result.totalSpending).toBe(0);
      expect(result.safeDailyLimit).toBe(0);
    });
  });

  describe('BudgetEngine', () => {
    it('should detect overspend violations and provide suggestions', () => {
      const limits = [
        { category: 'Food', limit: 200, spent: 250 },
        { category: 'Petrol', limit: 100, spent: 95 },
      ];
      const result = BudgetEngine.evaluate(limits);
      expect(result.totalLimit).toBe(300);
      expect(result.totalSpent).toBe(345);
      expect(result.isOverspent).toBe(true);
      expect(result.overspentCategories).toContain('Food');
      expect(result.recommendations.some(r => r.includes('Overspent in Food'))).toBe(true);
    });
  });

  describe('NetWorthEngine', () => {
    it('should correctly sum assets and liabilities to calculate Net Worth', () => {
      const assets = [
        { id: '1', name: 'Cash', value: 15000 },
        { id: '2', name: 'Investments', value: 35000 },
      ];
      const liabilities = [
        { id: '1', name: 'Car Loan', value: 12000 },
      ];
      const result = NetWorthEngine.evaluate(assets, liabilities);
      expect(result.totalAssets).toBe(50000);
      expect(result.totalLiabilities).toBe(12000);
      expect(result.netWorth).toBe(38000);
    });
  });

  describe('ScoreEngine', () => {
    it('should calculate composite financial scores based on weighted constants', () => {
      const input = {
        savingsRate: 0.30, // 30% savings rate
        targetSavingsRate: 0.30,
        debtToIncomeRatio: 0.20, // Low debt
        cashFlowRatio: 0.25, // positive cash flow
        emergencyFundMonths: 6, // fully funded
        targetEmergencyMonths: 6,
        budgetOverspendRatio: 0.85, // under budget
        trackingConsistencyRate: 1.0, // perfect consistency
      };
      
      const breakdown = ScoreEngine.evaluate(input);
      // Perfect profile should yield high/perfect scores
      expect(breakdown.total).toBe(100);
      expect(breakdown.savings).toBe(25); // max savings weight
      expect(breakdown.consistency).toBe(10);
    });

    it('should downgrade composite score significantly for high DTI and overspent budgets', () => {
      const input = {
        savingsRate: 0.05,
        targetSavingsRate: 0.30,
        debtToIncomeRatio: 0.80, // Extremely high debt DTI
        cashFlowRatio: -0.10, // negative cash flow
        emergencyFundMonths: 1, // poorly funded
        targetEmergencyMonths: 6,
        budgetOverspendRatio: 1.5, // overspent budget by 50%
        trackingConsistencyRate: 0.50, // poor consistency
      };
      
      const breakdown = ScoreEngine.evaluate(input);
      expect(breakdown.total).toBeLessThan(40);
    });
  });

  describe('DebtEngine & EMI Formulas', () => {
    it('should compute standard monthly EMIs correctly', () => {
      // 10000 loan, 12% APR, 12 months
      const emi = DebtEngine.analyzeRepayment([], 0, 10000, 12, 12).emi;
      expect(emi).toBe(888.49); // Standard mathematical output
    });

    it('should compare Snowball and Avalanche repayment interest allocations', () => {
      const debts = [
        { id: '1', name: 'Low Rate CC', principal: 3000, interestRate: 5, minPayment: 50 },
        { id: '2', name: 'High Rate Loan', principal: 10000, interestRate: 24, minPayment: 150 },
      ];

      const analysis = DebtEngine.analyzeRepayment(debts, 500, 10000, 12, 12);
      expect(analysis.avalanche.totalInterestPaid).toBeLessThan(analysis.snowball.totalInterestPaid);
      expect(analysis.interestSaved).toBeGreaterThan(0);
    });
  });

  describe('SnapshotEngine', () => {
    it('should build immutable snapshots without mutating sources', () => {
      const input = {
        userId: 'user-1',
        assets: [{ id: '1', name: 'Cash', value: 10000 }],
        liabilities: [],
        scoreInput: {
          savingsRate: 0.2,
          targetSavingsRate: 0.3,
          debtToIncomeRatio: 0.1,
          cashFlowRatio: 0.1,
          emergencyFundMonths: 3,
          targetEmergencyMonths: 6,
          budgetOverspendRatio: 0.9,
          trackingConsistencyRate: 0.9,
        },
        timestamp: '2026-07-16T12:00:00Z',
      };

      const result = SnapshotEngine.create(input);
      expect(result.netWorth).toBe(10000);
      expect(result.userId).toBe('user-1');
      expect(result.timestamp).toBe(input.timestamp);
    });
  });

  describe('CalendarEngine', () => {
    it('should aggregate chronological timeline items correctly', () => {
      const events: CalendarEvent[] = [
        { id: '1', title: 'Car EMI', type: 'emi', date: '2026-07-15', amount: 350, isCompleted: false },
        { id: '2', title: 'Salary Arrival', type: 'salary', date: '2026-07-01', amount: 4000, isCompleted: false },
        { id: '3', title: 'Rent payment', type: 'bill', date: '2026-07-05', amount: 1200, isCompleted: true },
      ];

      const timeline = CalendarEngine.compileTimeline(events);
      expect(timeline.events[0].id).toBe('2'); // July 1st (Earliest)
      expect(timeline.events[1].id).toBe('3'); // July 5th
      expect(timeline.events[2].id).toBe('1'); // July 15th

      expect(timeline.upcomingIncomeTotal).toBe(4000);
      expect(timeline.upcomingBillsTotal).toBe(350); // Rent is completed, so only EMI is upcoming
    });
  });

  describe('ForecastEngine', () => {
    it('should project balances and goal completions over N months', () => {
      const data = {
        currentBalance: 5000,
        monthlySalary: 4000,
        monthlyBills: 1500,
        discretionarySpending: 1000,
        otherIncome: 0,
        otherExpenses: 0,
      };
      
      const goals = [
        { id: 'g1', name: 'Europe Trip', targetValue: 8000, currentValue: 5000 },
      ];

      // Net monthly flow = 4000 - 1500 - 1000 = 1500
      const result = ForecastEngine.project(data, goals, 12, 6);
      expect(result.timeline[0].balance).toBe(6500); // 5000 + 1500
      expect(result.timeline[1].balance).toBe(8000);

      // Europe trip needs 3000. 3000 / 1500 = 2 months
      expect(result.monthsToGoal[0].monthsRemaining).toBe(2);
      expect(result.emergencyFundStatus.currentMonthsSaved).toBe(3.3); // 5000 / 1500
      expect(result.emergencyFundStatus.matchesTarget).toBe(false); // 3.3 < 6
    });

    it('should flag goals as unreachable (-1) when cash flow is negative or zero', () => {
      const data = {
        currentBalance: 1000,
        monthlySalary: 2000,
        monthlyBills: 2000,
        discretionarySpending: 500,
        otherIncome: 0,
        otherExpenses: 0,
      };
      
      const goals = [
        { id: 'g1', name: 'House Deposit', targetValue: 5000, currentValue: 1000 },
      ];

      const result = ForecastEngine.project(data, goals, 12, 6);
      expect(result.monthsToGoal[0].monthsRemaining).toBe(-1); // Unreachable with negative cashflow (-500)
    });
  });
});
