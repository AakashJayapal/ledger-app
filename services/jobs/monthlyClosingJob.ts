import { FinancialEventBus } from '../../core/eventBus';

export class MonthlyClosingJob {
  static async run(userId: string): Promise<void> {
    console.log(`[Job] Running MonthlyClosingJob for User: ${userId}`);
    FinancialEventBus.publish('MonthlyClosingTriggered', { userId, timestamp: new Date().toISOString() });
  }
}
