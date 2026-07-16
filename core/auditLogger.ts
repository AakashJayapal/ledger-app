import { getDb } from '../db/index';
import { auditLogs } from '../db/schema';

export class AuditLogger {
  /**
   * Logs a security or operational event to the SQLCipher database.
   */
  static async logEvent(userId: string, action: string, details?: string): Promise<void> {
    const timestamp = new Date().toISOString();
    console.log(`[AuditLog] [${timestamp}] User: ${userId} | Action: ${action} | Details: ${details || 'None'}`);

    try {
      const db = getDb();
      // Generate unique ID using basic random hex block (matching local database standards)
      const eventId = Math.random().toString(36).substring(2, 15);
      
      await db.insert(auditLogs).values({
        id: eventId,
        userId: userId,
        action: action,
        details: details || null,
        timestamp: timestamp,
      });
    } catch (err) {
      // In early boot (before DB is authenticated), logs will fall back to local console
      console.warn(`[AuditLogger] DB insert skipped (database not loaded yet) for action: ${action}`);
    }
  }
}
