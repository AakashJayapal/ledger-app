import { getDb } from '../db/index';
import { wallets } from '../db/schema';
import { eq } from 'drizzle-orm';
import { FinancialEventBus } from '../core/eventBus';

export class WalletRepository {
  private static cacheMap = new Map<string, any[]>();

  static {
    FinancialEventBus.subscribe('TransactionCreated', () => {
      WalletRepository.cacheMap.clear();
    });
  }

  static async getByUserId(userId: string): Promise<any[]> {
    if (WalletRepository.cacheMap.has(userId)) {
      return WalletRepository.cacheMap.get(userId)!;
    }

    try {
      const db = getDb();
      const list = await db
        .select()
        .from(wallets)
        .where(eq(wallets.userId, userId));
      
      WalletRepository.cacheMap.set(userId, list);
      return list;
    } catch (err) {
      return [];
    }
  }

  static async save(wallet: any): Promise<void> {
    try {
      const db = getDb();
      await db.insert(wallets).values(wallet);
    } catch (err) {
      console.warn('[WalletRepository] DB write skipped.');
    }

    WalletRepository.cacheMap.delete(wallet.userId);
  }

  static clearCache() {
    WalletRepository.cacheMap.clear();
  }
}
