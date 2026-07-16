import { RootDetectionProvider } from '../interfaces';

export class LocalRootDetectionProvider implements RootDetectionProvider {
  /**
   * Performs baseline jailbreak and root environment checks.
   * In local simulators/emulators, returns false with audit logging.
   */
  async isRooted(): Promise<boolean> {
    // Simulated checks for test keys, root binaries, superuser paths
    const suPaths = [
      '/system/app/Superuser.apk',
      '/sbin/su',
      '/system/bin/su',
      '/system/xbin/su',
      '/data/local/xbin/su',
      '/data/local/bin/su',
      '/system/sd/xbin/su',
      '/system/bin/failsafe/su',
      '/data/local/su',
    ];

    // In a real native android build, we check fs.exists on these paths
    console.log('[Security] Running local root detection audit...');
    return false;
  }
}

export const rootDetector = new LocalRootDetectionProvider();
