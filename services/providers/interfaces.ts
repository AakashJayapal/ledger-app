export interface AIProvider {
  generateCompletion(prompt: string, context?: string): Promise<string>;
  analyzeDocument(text: string, category: string): Promise<Record<string, any>>;
  getFinancialChatResponse(history: { role: 'user' | 'assistant' | 'system'; content: string }[], message: string): Promise<string>;
}

export interface OCRResponse {
  rawText: string;
  confidence: number;
  extractedData: Record<string, any>;
}

export interface OCRProvider {
  extractText(fileUri: string): Promise<OCRResponse>;
}

export interface ExchangeRates {
  [currency: string]: number;
}

export interface ExchangeRateProvider {
  getLatestRates(baseCurrency: string): Promise<ExchangeRates>;
  convert(amount: number, from: string, to: string, rateDate?: string): Promise<number>;
}

export interface StorageProvider {
  encryptFile(fileUri: string, keyHex: string): Promise<string>; // returns local path to encrypted file
  decryptFile(fileUri: string, keyHex: string): Promise<string>; // returns local path to decrypted temporary file
  deleteFile(fileUri: string): Promise<void>;
}

export interface AuthenticationProvider {
  isBiometricsAvailable(): Promise<boolean>;
  authenticateWithBiometrics(reason: string): Promise<boolean>;
  storeSecret(key: string, value: string): Promise<void>;
  getSecret(key: string): Promise<string | null>;
  deleteSecret(key: string): Promise<void>;
}

export interface BackupProvider {
  createEncryptedBackup(passphrase: string, dbPath: string): Promise<string>;
  restoreFromBackup(passphrase: string, backupFilePath: string, dbPath: string): Promise<boolean>;
}

export interface RootDetectionProvider {
  isRooted(): Promise<boolean>;
}

