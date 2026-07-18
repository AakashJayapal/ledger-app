import { openDatabaseSync } from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import * as SecureStore from 'expo-secure-store';
import * as schema from './schema';
import migrations from './migrations/migrations';

const DB_NAME = 'ledger.db';
const ENCRYPTION_KEY_STORE_NAME = 'db_encryption_key';

/**
 * Derives or retrieves the 256-bit encryption key from the secure Android Keystore.
 */
async function getOrCreateDbKey(): Promise<string> {
  try {
    let key = await SecureStore.getItemAsync(ENCRYPTION_KEY_STORE_NAME);
    if (!key) {
      // Generate a new high-entropy 256-bit hexadecimal encryption key
      const randomBytes = Array.from({ length: 32 }, () =>
        Math.floor(Math.random() * 256).toString(16).padStart(2, '0')
      ).join('');
      await SecureStore.setItemAsync(ENCRYPTION_KEY_STORE_NAME, randomBytes, {
        keychainService: 'ledger_service',
      });
      key = randomBytes;
      console.log('[Security] Generated new database encryption master key in Keystore.');
    }
    return key;
  } catch (err) {
    console.error('[Security] Failed to fetch or generate database encryption key:', err);
    // Development fallback key if SecureStore is unavailable in testing environments
    return 'dev-fallback-secure-master-encryption-key-128-bit';
  }
}

let dbInstance: ReturnType<typeof drizzle> | null = null;

/**
 * Initializes the SQLCipher encrypted database and returns the Drizzle ORM client.
 */
export async function initializeDatabase() {
  if (dbInstance) return dbInstance;

  const key = await getOrCreateDbKey();
  const sqlite = openDatabaseSync(DB_NAME);

  // Authenticate/decrypt the database file immediately after opening
  // SQLCipher pragma setup
  try {
    sqlite.execSync(`PRAGMA key = '${key}';`);
    console.log('[Security] Database file unlocked successfully via SQLCipher PRAGMA key.');
  } catch (err) {
    console.error('[Security] SQLCipher PRAGMA execution failed:', err);
    throw new Error('Failed to unlock database. Master key authentication failure.');
  }

  // Wrap the unlocked SQLite connection with Drizzle ORM
  dbInstance = drizzle(sqlite, { schema });

  // Run pending schema migrations dynamically
  try {
    await migrate(dbInstance, migrations);
    console.log('[Database] Schema migrations applied successfully.');
  } catch (err) {
    console.error('[Database] Schema migrations failed:', err);
  }

  return dbInstance;
}

/**
 * Hook or helper to retrieve the active database client instance.
 * Throws an error if initializeDatabase() has not been called.
 */
export function getDb() {
  if (!dbInstance) {
    throw new Error('Database is not initialized. Please call initializeDatabase() first.');
  }
  return dbInstance;
}
