import * as FileSystem from 'expo-file-system/legacy';

/**
 * Deletes a temporary file securely from the local filesystem.
 * Ensures no plain-text decrypted files or intermediate OCR outputs linger on disk.
 */
export async function deleteFileSecurely(fileUri: string): Promise<void> {
  try {
    const fileInfo = await FileSystem.getInfoAsync(fileUri);
    if (fileInfo.exists) {
      await FileSystem.deleteAsync(fileUri, { idempotent: true });
      console.log(`[Security] Securely deleted temporary file asset: ${fileUri}`);
    }
  } catch (err) {
    console.error(`[Security] Failed to securely purge temporary file: ${fileUri}`, err);
  }
}
