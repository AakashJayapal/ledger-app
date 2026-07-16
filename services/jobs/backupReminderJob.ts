import { FinancialEventBus } from '../../core/eventBus';

export class BackupReminderJob {
  static async run(userId: string): Promise<void> {
    console.log(`[Job] Running BackupReminderJob for User: ${userId}`);
    FinancialEventBus.publish('BackupReminderTriggered', { userId, timestamp: new Date().toISOString() });
  }
}
