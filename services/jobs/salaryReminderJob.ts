import { FinancialEventBus } from '../../core/eventBus';

export class SalaryReminderJob {
  static async run(userId: string): Promise<void> {
    console.log(`[Job] Running SalaryReminderJob for User: ${userId}`);
    FinancialEventBus.publish('SalaryOverdueDetected', { userId, timestamp: new Date().toISOString() });
  }
}
