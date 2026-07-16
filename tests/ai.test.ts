/// <reference types="jest" />
import { AIContextBuilder } from '../services/providers/ai/aiContextBuilder';
import { aiManager, AIResponse } from '../services/providers/ai/aiManager';
import { DAILY_BRIEF_TEMPLATE } from '../prompts/dailyBrief';
import { DEBT_COACH_TEMPLATE } from '../prompts/debtCoach';
import { DailySnapshotJob } from '../services/jobs/dailySnapshotJob';
import { WeeklyReviewJob } from '../services/jobs/weeklyReviewJob';
import { FinancialEventBus } from '../core/eventBus';

// Mock repositories to avoid SQLite connections
jest.mock('../repositories/transactionRepository', () => ({
  TransactionRepository: {
    getByUserId: jest.fn(async () => []),
  },
}));

jest.mock('../repositories/walletRepository', () => ({
  WalletRepository: {
    getByUserId: jest.fn(async () => [
      { id: 'w1', balance: '1200.00' },
    ]),
  },
}));

jest.mock('../repositories/reminderRepository', () => ({
  ReminderRepository: {
    getByUserId: jest.fn(async () => []),
  },
}));

jest.mock('../repositories/loanRepository', () => ({
  LoanRepository: {
    getByUserId: jest.fn(async () => []),
  },
}));

describe('AI Copilot & Background Jobs Unit Tests', () => {
  const userId = 'user-12345';

  it('should compile daily brief prompt template using structured context', () => {
    const context = {
      cashBalance: 4500,
      safeSpendToday: 75,
      upcomingEMIs: [],
      pendingTaskCount: 2,
    };

    const promptText = DAILY_BRIEF_TEMPLATE(context);
    expect(promptText).toContain('€4500.00');
    expect(promptText).toContain('€75.00');
    expect(promptText).toContain('2 task(s)');
  });

  it('should verify AIContextBuilder fetches and aggregates statistics', async () => {
    const ctx = await AIContextBuilder.getDailyBriefContext(userId);
    expect(ctx.cashBalance).toBe(1200.00); // from mock wallet repository
    expect(ctx.pendingTaskCount).toBe(0);
  });

  it('should generate standard format AIResponses via active providers', async () => {
    const response: AIResponse = await aiManager.generate('Give me a brief');
    expect(response.summary).toBeDefined();
    expect(response.confidence).toBeGreaterThan(0.90);
    expect(Array.isArray(response.recommendations)).toBe(true);
  });

  it('should dispatch triggers to EventBus when background jobs run', async () => {
    const eventBusSpy = jest.fn();
    FinancialEventBus.subscribe('DailySnapshotTriggered', eventBusSpy);
    FinancialEventBus.subscribe('WeeklyReviewTriggered', eventBusSpy);

    await DailySnapshotJob.run(userId);
    expect(eventBusSpy).toHaveBeenCalledTimes(1);

    await WeeklyReviewJob.run(userId);
    expect(eventBusSpy).toHaveBeenCalledTimes(2);
  });
});
