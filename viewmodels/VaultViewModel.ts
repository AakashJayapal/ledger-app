import { DocumentRepository } from '../repositories/documentRepository';
import { CryptoUtils } from '../core/crypto';
import { deleteFileSecurely } from '../utils/file';
import { FinancialEventBus } from '../core/eventBus';

export class VaultViewModel {
  private userId: string;
  private isCached = false;
  private cachedDocs: any[] = [];

  constructor(userId: string) {
    this.userId = userId;
    FinancialEventBus.subscribe('StatementImported', () => {
      this.isCached = false;
    });
  }

  async getEncryptedDocuments(): Promise<any[]> {
    if (this.isCached) {
      return this.cachedDocs;
    }

    const docs = await DocumentRepository.getByUserId(this.userId);
    this.cachedDocs = docs;
    this.isCached = true;
    return this.cachedDocs;
  }

  async viewDocumentDecrypted(encryptedUri: string, masterKey: string, ivHex: string): Promise<string> {
    const tempPath = await CryptoUtils.decryptFile(encryptedUri, masterKey, ivHex);
    // Return temp path. Caller uses it and then purges securely
    return tempPath;
  }

  async closeDocumentSecurely(tempPath: string): Promise<void> {
    await deleteFileSecurely(tempPath);
  }
}
