import { AppState, AppStateStatus } from 'react-native';
import { router } from 'expo-router';

export class SessionManager {
  private static lastActiveTime: number = Date.now();
  private static lockTimeoutMs: number = 5 * 60 * 1000; // Default 5 minutes
  private static isSubscribed = false;

  /**
   * Adjusts the idle lock duration timeout.
   * If set to 0, locking occurs immediately upon backgrounding.
   */
  static setLockTimeoutMinutes(minutes: number): void {
    this.lockTimeoutMs = minutes * 60 * 1000;
  }

  static getLockTimeoutMinutes(): number {
    return this.lockTimeoutMs / (60 * 1000);
  }

  /**
   * Resets the activity timers on user inputs or tap events.
   */
  static updateActivity(): void {
    this.lastActiveTime = Date.now();
  }

  /**
   * Registers lifecycle event listeners for AppState transitions.
   */
  static startSessionTracking(userId: string): void {
    if (this.isSubscribed) return;

    AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      this.handleAppStateChange(userId, nextAppState);
    });

    this.isSubscribed = true;
    console.log('[SessionManager] Registered AppState tracking listener.');
  }

  private static handleAppStateChange(userId: string, nextAppState: AppStateStatus): void {
    if (nextAppState === 'background') {
      this.lastActiveTime = Date.now();
    } else if (nextAppState === 'active') {
      const elapsed = Date.now() - this.lastActiveTime;

      // Lock if timeout is 0 (immediate) or if elapsed idle time exceeds limit
      if (this.lockTimeoutMs === 0 || elapsed >= this.lockTimeoutMs) {
        console.log('[SessionManager] Session expired. Redirecting to access login.');
        router.replace('/(auth)/login');
      }
    }
  }
}
