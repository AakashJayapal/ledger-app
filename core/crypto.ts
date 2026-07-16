import * as FileSystem from 'expo-file-system/legacy';
import CryptoJS from 'crypto-js';

export interface EncryptionResult {
  encryptedUri: string;
  ivHex: string;
  fileHash: string;
}

export class CryptoUtils {
  /**
   * Encrypts a local file using AES-256 with a secure Keystore derived key.
   * Saves the encrypted string back to disk and returns file metadata.
   */
  static async encryptFile(fileUri: string, keyHex: string): Promise<EncryptionResult> {
    try {
      // 1. Read source file as base64
      const fileData = await FileSystem.readAsStringAsync(fileUri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // 2. Generate Random IV (Initialization Vector)
      const iv = CryptoJS.lib.WordArray.random(16);
      const ivHex = iv.toString(CryptoJS.enc.Hex);

      // 3. Encrypt data payload using AES-256
      const key = CryptoJS.enc.Hex.parse(keyHex);
      const encrypted = CryptoJS.AES.encrypt(fileData, key, {
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      });

      const encryptedContent = encrypted.toString();

      // 4. Calculate SHA-256 file hash of the original base64 content
      const fileHash = CryptoJS.SHA256(fileData).toString(CryptoJS.enc.Hex);

      // 5. Save the encrypted file to document store
      const filename = fileUri.split('/').pop() || 'document.enc';
      const encryptedUri = `${FileSystem.documentDirectory}${filename}.enc`;

      await FileSystem.writeAsStringAsync(encryptedUri, encryptedContent, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      return {
        encryptedUri,
        ivHex,
        fileHash,
      };
    } catch (err) {
      console.error('[Crypto] Local file encryption failed:', err);
      throw new Error('Encryption pipeline error.');
    }
  }

  /**
   * Decrypts an encrypted local file to a temporary location.
   * Caller is responsible for purging this temporary file immediately after usage.
   */
  static async decryptFile(
    encryptedUri: string,
    keyHex: string,
    ivHex: string
  ): Promise<string> {
    try {
      // 1. Read encrypted string file
      const encryptedContent = await FileSystem.readAsStringAsync(encryptedUri, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      // 2. Decrypt data payload using AES-256
      const key = CryptoJS.enc.Hex.parse(keyHex);
      const iv = CryptoJS.enc.Hex.parse(ivHex);

      const decryptedBytes = CryptoJS.AES.decrypt(encryptedContent, key, {
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      });

      const decryptedBase64 = decryptedBytes.toString(CryptoJS.enc.Utf8);
      if (!decryptedBase64) {
        throw new Error('Decryption returned null bytes. Master key or IV mismatch.');
      }

      // 3. Save temporary decrypted file asset
      const tempFilename = `temp_${Date.now()}_` + (encryptedUri.split('/').pop()?.replace('.enc', '') || 'file');
      const tempDecryptedUri = `${FileSystem.cacheDirectory}${tempFilename}`;

      await FileSystem.writeAsStringAsync(tempDecryptedUri, decryptedBase64, {
        encoding: FileSystem.EncodingType.Base64,
      });

      return tempDecryptedUri;
    } catch (err) {
      console.error('[Crypto] Local file decryption failed:', err);
      throw new Error('Decryption pipeline error.');
    }
  }
}
