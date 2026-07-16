import { getDb } from '../db/index';
import { documents } from '../db/schema';
import { eq } from 'drizzle-orm';
import { FinancialEventBus } from '../core/eventBus';

export class DocumentRepository {
  private static cacheMap = new Map<string, any[]>();

  static {
    FinancialEventBus.subscribe('PayslipUploaded', () => {
      DocumentRepository.cacheMap.clear();
    });
    FinancialEventBus.subscribe('StatementImported', () => {
      DocumentRepository.cacheMap.clear();
    });
  }

  static async getByUserId(userId: string): Promise<any[]> {
    if (DocumentRepository.cacheMap.has(userId)) {
      return DocumentRepository.cacheMap.get(userId)!;
    }

    try {
      const db = getDb();
      const list = await db
        .select()
        .from(documents)
        .where(eq(documents.userId, userId));
      
      DocumentRepository.cacheMap.set(userId, list);
      return list;
    } catch (err) {
      return [];
    }
  }

  static async save(doc: any): Promise<void> {
    try {
      const db = getDb();
      await db.insert(documents).values(doc);
    } catch (err) {
      console.warn('[DocumentRepository] DB write skipped.');
    }

    DocumentRepository.cacheMap.delete(doc.userId);
    FinancialEventBus.publish('StatementImported', doc);
  }

  static clearCache() {
    DocumentRepository.cacheMap.clear();
  }
}
