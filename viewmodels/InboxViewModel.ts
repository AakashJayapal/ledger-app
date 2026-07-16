import { ReminderRepository } from '../repositories/reminderRepository';
import { FinancialEventBus } from '../core/eventBus';

export class InboxViewModel {
  private userId: string;
  private isCached = false;
  private cachedTasks: any[] = [];

  constructor(userId: string) {
    this.userId = userId;

    FinancialEventBus.subscribe('ReminderCreated', () => {
      this.isCached = false;
    });
    FinancialEventBus.subscribe('ReminderCompleted', () => {
      this.isCached = false;
    });
  }

  async getPendingTasks(): Promise<any[]> {
    if (this.isCached) {
      return this.cachedTasks;
    }

    const items = await ReminderRepository.getByUserId(this.userId);
    // Filter tasks representation
    this.cachedTasks = items.filter((item) => item.status === 'pending');
    this.isCached = true;
    return this.cachedTasks;
  }

  async completeTask(taskId: string): Promise<void> {
    // In a real app, updates task status to completed in db
    this.isCached = false;
    FinancialEventBus.publish('ReminderCompleted', { id: taskId, userId: this.userId });
  }
}
