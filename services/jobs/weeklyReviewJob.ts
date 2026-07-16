import { FinancialEventBus } from '../../core/eventBus';

export class WeeklyReviewJob {
  static async run(userId: string): Promise<void> {
    console.log(`[Job] Running WeeklyReviewJob for User: ${userId}`);
    FinancialEventBus.publish('WeeklyReviewTriggered', { userId, timestamp: new Date().toISOString() });
  }
}
