import { getDb } from '../db/index';
import { snapshots } from '../db/schema';
import { eq } from 'drizzle-orm';
import { FinancialEventBus } from '../core/eventBus';

export class SnapshotRepository {
  private static cacheMap = new Map<string, any[]>();

  static {
    FinancialEventBus.subscribe('MonthArchived', () => {
      SnapshotRepository.cacheMap.clear();
    });
  }

  static async getByUserId(userId: string): Promise<any[]> {
    if (SnapshotRepository.cacheMap.has(userId)) {
      return SnapshotRepository.cacheMap.get(userId)!;
    }

    try {
      const db = getDb();
      const list = await db
        .select()
        .from(snapshots)
        .where(eq(snapshots.userId, userId));
      
      SnapshotRepository.cacheMap.set(userId, list);
      return list;
    } catch (err) {
      return [];
    }
  }

  static async save(snap: any): Promise<void> {
    try {
      const db = getDb();
      await db.insert(snapshots).values(snap);
    } catch (err) {
      console.warn('[SnapshotRepository] DB write skipped.');
    }

    SnapshotRepository.cacheMap.delete(snap.userId);
  }

  static clearCache() {
    SnapshotRepository.cacheMap.clear();
  }
}
