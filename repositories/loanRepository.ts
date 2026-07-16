import { getDb } from '../db/index';
import { loans } from '../db/schema';
import { eq } from 'drizzle-orm';
import { FinancialEventBus } from '../core/eventBus';

export class LoanRepository {
  private static cacheMap = new Map<string, any[]>();

  static {
    FinancialEventBus.subscribe('LoanCreated', () => {
      LoanRepository.cacheMap.clear();
    });
  }

  static async getByUserId(userId: string): Promise<any[]> {
    if (LoanRepository.cacheMap.has(userId)) {
      return LoanRepository.cacheMap.get(userId)!;
    }

    try {
      const db = getDb();
      const list = await db
        .select()
        .from(loans)
        .where(eq(loans.userId, userId));
      
      LoanRepository.cacheMap.set(userId, list);
      return list;
    } catch (err) {
      return [];
    }
  }

  static async save(loan: any): Promise<void> {
    try {
      const db = getDb();
      await db.insert(loans).values(loan);
    } catch (err) {
      console.warn('[LoanRepository] DB write skipped.');
    }

    LoanRepository.cacheMap.delete(loan.userId);
    FinancialEventBus.publish('LoanCreated', loan);
  }

  static clearCache() {
    LoanRepository.cacheMap.clear();
  }
}
