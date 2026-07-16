import * as ScreenCapture from 'expo-screen-capture';
import { BUILD_CONFIG } from '../config/build';

/**
 * Configure screenshot blocking dynamically based on the build variant flags.
 */
export async function configureScreenshotBlocking(): Promise<void> {
  try {
    if (BUILD_CONFIG.IS_INTERNAL_TEST_BUILD) {
      console.log('[Security] Screenshot and recording protections disabled for alpha screen-sharing tests.');
      await ScreenCapture.allowScreenCaptureAsync();
    } else {
      console.log('[Security] Screenshot and recording protections actively enforced.');
      await ScreenCapture.preventScreenCaptureAsync();
    }
  } catch (error) {
    console.error('[Security] Failed to update screenshot capture permissions:', error);
  }
}
