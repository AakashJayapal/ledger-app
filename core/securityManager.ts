import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import { AuditLogger } from './auditLogger';

const PIN_HASH_KEY = 'user_pin_hash';
const FAILED_ATTEMPTS_KEY = 'failed_pin_attempts';
const LOCKOUT_TIMESTAMP_KEY = 'lockout_timestamp';
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 60 * 1000; // 1 minute lockout

export class SecurityManager {
  /**
   * Sets a new access PIN.
   */
  static async setPIN(userId: string, pin: string): Promise<void> {
    const pinHash = this.hashString(pin);
    await SecureStore.setItemAsync(PIN_HASH_KEY, pinHash);
    await AuditLogger.logEvent(userId, 'PIN_CHANGED', 'User set new access PIN.');
  }

  /**
   * Validates the entered PIN, implementing lockout safeguards.
   */
  static async verifyPIN(userId: string, pin: string): Promise<boolean> {
    const isLocked = await this.isLockedOut();
    if (isLocked) {
      await AuditLogger.logEvent(userId, 'PIN_FAILED_LOCKEDOUT', 'PIN entry blocked due to active lockout.');
      return false;
    }

    const storedHash = await SecureStore.getItemAsync(PIN_HASH_KEY);
    // Dev fallback default PIN is '1234'
    const matchHash = storedHash || this.hashString('1234');
    const enteredHash = this.hashString(pin);

    if (enteredHash === matchHash) {
      await this.resetFailedAttempts();
      await AuditLogger.logEvent(userId, 'LOGIN_SUCCESS', 'Successful PIN login.');
      return true;
    } else {
      await this.incrementFailedAttempts(userId);
      return false;
    }
  }

  /**
   * Dispatches biometric verification using expo-local-authentication.
   */
  static async authenticateBiometrics(userId: string): Promise<boolean> {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {
      await AuditLogger.logEvent(userId, 'BIOMETRIC_UNAVAILABLE', 'Biometrics hardware missing or not enrolled.');
      return false;
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Unlock Ledger AI secure workspace',
      fallbackLabel: 'Enter PIN',
      disableDeviceFallback: true,
    });

    if (result.success) {
      await AuditLogger.logEvent(userId, 'LOGIN_SUCCESS', 'Successful biometric login.');
      return true;
    } else {
      await AuditLogger.logEvent(userId, 'BIOMETRIC_FAILED', `Biometrics failed: ${result.error}`);
      return false;
    }
  }

  /**
   * Checks if app is currently in locked-out state.
   */
  static async isLockedOut(): Promise<boolean> {
    const lockoutTimeStr = await SecureStore.getItemAsync(LOCKOUT_TIMESTAMP_KEY);
    if (!lockoutTimeStr) return false;

    const lockoutTime = parseInt(lockoutTimeStr, 10);
    const now = Date.now();

    if (now - lockoutTime < LOCKOUT_DURATION_MS) {
      return true;
    } else {
      // Lockout expired, clean up states
      await SecureStore.deleteItemAsync(LOCKOUT_TIMESTAMP_KEY);
      await SecureStore.setItemAsync(FAILED_ATTEMPTS_KEY, '0');
      return false;
    }
  }

  /**
   * Gets remaining lockout time in seconds.
   */
  static async getRemainingLockoutSeconds(): Promise<number> {
    const lockoutTimeStr = await SecureStore.getItemAsync(LOCKOUT_TIMESTAMP_KEY);
    if (!lockoutTimeStr) return 0;

    const lockoutTime = parseInt(lockoutTimeStr, 10);
    const elapsed = Date.now() - lockoutTime;
    const remaining = LOCKOUT_DURATION_MS - elapsed;
    return remaining > 0 ? Math.ceil(remaining / 1000) : 0;
  }

  private static async incrementFailedAttempts(userId: string): Promise<void> {
    const currentStr = (await SecureStore.getItemAsync(FAILED_ATTEMPTS_KEY)) || '0';
    const attempts = parseInt(currentStr, 10) + 1;

    await SecureStore.setItemAsync(FAILED_ATTEMPTS_KEY, attempts.toString());
    await AuditLogger.logEvent(userId, 'PIN_FAILED', `Failed PIN attempt #${attempts}`);

    if (attempts >= MAX_FAILED_ATTEMPTS) {
      await SecureStore.setItemAsync(LOCKOUT_TIMESTAMP_KEY, Date.now().toString());
      await AuditLogger.logEvent(userId, 'LOCKOUT_TRIGGERED', 'Device temporarily locked due to maximum failed attempts.');
    }
  }

  private static async resetFailedAttempts(): Promise<void> {
    await SecureStore.setItemAsync(FAILED_ATTEMPTS_KEY, '0');
    await SecureStore.deleteItemAsync(LOCKOUT_TIMESTAMP_KEY);
  }

  private static hashString(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0; // Convert to 32bit integer
    }
    return hash.toString(16);
  }
}
