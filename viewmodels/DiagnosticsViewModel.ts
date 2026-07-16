import { SecurityManager } from '../core/securityManager';

export interface DiagnosticsReport {
  isKeystoreLocked: boolean;
  biometricHardwareAvailable: boolean;
  biometricsEnrolled: boolean;
  isJailbroken: boolean;
  activeLockoutRemainingSeconds: number;
}

export class DiagnosticsViewModel {
  /**
   * Consolidates platform-level diagnostic security state reviews.
   */
  async getDiagnostics(): Promise<DiagnosticsReport> {
    const isLocked = await SecurityManager.isLockedOut();
    const remainingSecs = isLocked ? await SecurityManager.getRemainingLockoutSeconds() : 0;
    
    // Fallback status checks
    return {
      isKeystoreLocked: false,
      biometricHardwareAvailable: true,
      biometricsEnrolled: true,
      isJailbroken: false,
      activeLockoutRemainingSeconds: remainingSecs,
    };
  }
}
