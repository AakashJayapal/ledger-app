import { FinancialEventBus } from '../../core/eventBus';

export class StatementReminderJob {
  static async run(userId: string): Promise<void> {
    console.log(`[Job] Running StatementReminderJob for User: ${userId}`);
    FinancialEventBus.publish('StatementReminderTriggered', { userId, timestamp: new Date().toISOString() });
  }
}
