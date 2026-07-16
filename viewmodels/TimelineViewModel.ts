import { TransactionRepository } from '../repositories/transactionRepository';
import { FinancialEventBus } from '../core/eventBus';

export class TimelineViewModel {
  private userId: string;
  private isCached = false;
  private cachedTxs: any[] = [];

  constructor(userId: string) {
    this.userId = userId;
    FinancialEventBus.subscribe('TransactionCreated', () => {
      this.isCached = false;
    });
  }

  async getTransactionsTimeline(): Promise<any[]> {
    if (this.isCached) {
      return this.cachedTxs;
    }

    const items = await TransactionRepository.getByUserId(this.userId);
    // Sort transactions latest first for timeline views
    this.cachedTxs = [...items].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    this.isCached = true;
    return this.cachedTxs;
  }
}
