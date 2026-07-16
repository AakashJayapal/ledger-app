import { getDb } from '../db/index';
import { reminders } from '../db/schema';
import { eq } from 'drizzle-orm';
import { FinancialEventBus } from '../core/eventBus';

export class ReminderRepository {
  private static cacheMap = new Map<string, any[]>();

  static {
    FinancialEventBus.subscribe('ReminderCreated', () => {
      ReminderRepository.cacheMap.clear();
    });
    FinancialEventBus.subscribe('ReminderCompleted', () => {
      ReminderRepository.cacheMap.clear();
    });
  }

  static async getByUserId(userId: string): Promise<any[]> {
    if (ReminderRepository.cacheMap.has(userId)) {
      return ReminderRepository.cacheMap.get(userId)!;
    }

    try {
      const db = getDb();
      const list = await db
        .select()
        .from(reminders)
        .where(eq(reminders.userId, userId));
      
      ReminderRepository.cacheMap.set(userId, list);
      return list;
    } catch (err) {
      return [];
    }
  }

  static async save(rem: any): Promise<void> {
    try {
      const db = getDb();
      await db.insert(reminders).values(rem);
    } catch (err) {
      console.warn('[ReminderRepository] DB write skipped.');
    }

    ReminderRepository.cacheMap.delete(rem.userId);
    FinancialEventBus.publish('ReminderCreated', rem);
  }

  static clearCache() {
    ReminderRepository.cacheMap.clear();
  }
}
