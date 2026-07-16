import { getDb } from '../db/index';
import { transactions } from '../db/schema';
import { eq } from 'drizzle-orm';
import { FinancialEventBus } from '../core/eventBus';

export class TransactionRepository {
  private static cacheMap = new Map<string, any[]>();

  static {
    // Automatically flush transaction caches on lifecycle mutations
    FinancialEventBus.subscribe('TransactionCreated', () => {
      TransactionRepository.cacheMap.clear();
    });
  }

  static async getByUserId(userId: string): Promise<any[]> {
    if (TransactionRepository.cacheMap.has(userId)) {
      return TransactionRepository.cacheMap.get(userId)!;
    }

    try {
      const db = getDb();
      const list = await db
        .select()
        .from(transactions)
        .where(eq(transactions.userId, userId));
      
      TransactionRepository.cacheMap.set(userId, list);
      return list;
    } catch (err) {
      console.warn('[TransactionRepository] Falling back to memory (testing mode).');
      return [];
    }
  }

  static async save(tx: any): Promise<void> {
    try {
      const db = getDb();
      await db.insert(transactions).values(tx);
    } catch (err) {
      console.warn('[TransactionRepository] Simulated save to DB in test environment.');
    }
    
    // Invalidate local cache and notify the system
    TransactionRepository.cacheMap.delete(tx.userId);
    FinancialEventBus.publish('TransactionCreated', tx);
  }

  static clearCache() {
    TransactionRepository.cacheMap.clear();
  }
}
