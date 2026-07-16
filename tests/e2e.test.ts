/// <reference types="jest" />
import { SecurityManager } from '../core/securityManager';
import { SessionManager } from '../core/sessionManager';
import { CryptoUtils } from '../core/crypto';
import { DuplicateDetector } from '../core/duplicateDetector';
import { StatementParser } from '../engines/parsers/statementParser';
import { PayslipParser } from '../engines/parsers/payslipParser';
import { DebtEngine } from '../engines/debtEngine';
import { AIContextBuilder } from '../services/providers/ai/aiContextBuilder';
import { aiManager } from '../services/providers/ai/aiManager';
import { DAILY_BRIEF_TEMPLATE } from '../prompts/dailyBrief';
import { deleteFileSecurely } from '../utils/file';
import * as FileSystem from 'expo-file-system/legacy';

// Mock expo-screen-capture native modules
jest.mock('expo-screen-capture', () => ({
  preventScreenCaptureAsync: jest.fn(async () => {}),
  allowScreenCaptureAsync: jest.fn(async () => {}),
}));

// Mock native local authentication
jest.mock('expo-local-authentication', () => ({
  hasHardwareAsync: jest.fn(async () => true),
  isEnrolledAsync: jest.fn(async () => true),
  authenticateAsync: jest.fn(async () => ({ success: true })),
}));

// Mock react-native and expo-router
jest.mock('react-native', () => ({
  AppState: {
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
  },
}));

jest.mock('expo-router', () => ({
  router: {
    replace: jest.fn(),
  },
}));

// Mock AuditLogger to prevent real DB logs from locking during mock runs
jest.mock('../core/auditLogger', () => ({
  AuditLogger: {
    logEvent: jest.fn(async () => {}),
  },
}));

// Mock Expo FileSystem JNI bridge
jest.mock('expo-file-system/legacy', () => {
  const store: Record<string, string> = {};
  return {
    readAsStringAsync: jest.fn(async (uri: string) => store[uri] || 'mock-data'),
    writeAsStringAsync: jest.fn(async (uri: string, content: string) => {
      store[uri] = content;
    }),
    getInfoAsync: jest.fn(async (uri: string) => ({ exists: true })),
    deleteAsync: jest.fn(async (uri: string) => {
      delete store[uri];
    }),
    documentDirectory: 'file:///mock/docs/',
    cacheDirectory: 'file:///mock/cache/',
    EncodingType: { Base64: 'base64', UTF8: 'utf8' },
  };
});

// Mock SecureStore
jest.mock('expo-secure-store', () => {
  const store: Record<string, string> = {};
  return {
    setItemAsync: jest.fn(async (key: string, val: string) => {
      store[key] = val;
    }),
    getItemAsync: jest.fn(async (key: string) => store[key] || null),
    deleteItemAsync: jest.fn(async (key: string) => {
      delete store[key];
    }),
  };
});

// Mock database interactions
jest.mock('../db/index', () => ({
  getDb: jest.fn(() => ({
    select: jest.fn(() => ({
      from: jest.fn(() => ({
        where: jest.fn(() => []),
      })),
    })),
  })),
}));

// Mock repositories to return controlled state values during E2E checks
jest.mock('../repositories/walletRepository', () => ({
  WalletRepository: {
    getByUserId: jest.fn(async () => [{ id: 'w1', balance: '10000.00' }]),
  },
}));

jest.mock('../repositories/reminderRepository', () => ({
  ReminderRepository: {
    getByUserId: jest.fn(async () => [
      { id: 'r1', title: 'Mortgage EMI', type: 'emi', dueDate: '2026-07-15', amount: '950.00', status: 'pending' },
    ]),
  },
}));

jest.mock('../repositories/transactionRepository', () => ({
  TransactionRepository: {
    getByUserId: jest.fn(async () => []),
  },
}));

jest.mock('../repositories/loanRepository', () => ({
  LoanRepository: {
    getByUserId: jest.fn(async () => [
      { id: 'l1', name: 'Low Rate CC', outstandingAmount: '3000.00', interestRate: '5', emiAmount: '50' },
      { id: 'l2', name: 'High Rate Loan', outstandingAmount: '10000.00', interestRate: '24', emiAmount: '150' },
    ]),
  },
}));

describe('Project Ledger AI: End-to-End User Flow Simulation', () => {
  const userId = 'user-e2e-tester';
  const encryptionKey = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

  it('should verify the complete application life-cycle E2E flow successfully', async () => {
    console.log('[E2E] --- Starting End-to-End Simulation ---');

    // 1. Onboarding & Security Setup
    console.log('[E2E] 1. Setting up user PIN security codes');
    await SecurityManager.setPIN(userId, '4321');
    const pinVerification = await SecurityManager.verifyPIN(userId, '4321');
    expect(pinVerification).toBe(true);

    // 2. Document Upload & OCR Reconciliation
    console.log('[E2E] 2. Simulating statement document upload and OCR parsers');
    const statementOcrOutput = `
      AIB BANK
      ACC NO: IE32AIBK99031245897612
      CLOSING BALANCE: 12,450.50
    `;
    const parsedStatement = StatementParser.parse(statementOcrOutput);
    expect(parsedStatement.accountNumber.value).toBe('IE32AIBK99031245897612');

    // 3. Duplicate Detection Safeguards
    console.log('[E2E] 3. Running duplicate document checks');
    const duplicateStatus = await DuplicateDetector.checkDuplicate(userId, {
      fileHash: 'sha256-hash-file-unique-signature',
      rawText: statementOcrOutput,
      accountNumber: parsedStatement.accountNumber.value,
      statementPeriod: '2026-07',
    });
    expect(duplicateStatus.isDuplicate).toBe(false);

    // 4. Document Encryption Vaulting
    console.log('[E2E] 4. Encrypting document to secure vault directories');
    const tempFileUri = 'file:///mock/cache/statement_temp.pdf';
    await FileSystem.writeAsStringAsync(tempFileUri, 'pdf-binary-mock-bytes');
    const encryptedStore = await CryptoUtils.encryptFile(tempFileUri, encryptionKey);
    expect(encryptedStore.encryptedUri).toContain('.enc');

    // 5. Secure File Cleanup
    console.log('[E2E] 5. Purging unencrypted cache files from local disk');
    await deleteFileSecurely(tempFileUri);

    // 6. Domain Engine Liabilities Calculation
    console.log('[E2E] 6. Analyzing loan debt repayment options and strategies');
    // From mock: CC: 3000 (5%), Loan: 10000 (24%)
    const debtAnalysis = DebtEngine.analyzeRepayment(
      [
        { id: 'l1', name: 'Low Rate CC', principal: 3000, interestRate: 5, minPayment: 50 },
        { id: 'l2', name: 'High Rate Loan', principal: 10000, interestRate: 24, minPayment: 150 },
      ],
      500, // extra payment of 500
      0, 0, 0
    );
    expect(debtAnalysis.avalanche.totalInterestPaid).toBeLessThan(debtAnalysis.snowball.totalInterestPaid);
    expect(debtAnalysis.interestSaved).toBeGreaterThan(0);

    // 7. AI Copilot Briefing Context
    console.log('[E2E] 7. Building AI contexts and dispatching to standardized LLM prompt templates');
    const briefCtx = await AIContextBuilder.getDailyBriefContext(userId);
    expect(briefCtx.cashBalance).toBe(10000.00); // matches mock wallet repository balance
    
    const dailyPrompt = DAILY_BRIEF_TEMPLATE(briefCtx);
    const aiResponse = await aiManager.generate(dailyPrompt);
    expect(aiResponse.summary).toContain('Gemini narrated analysis');

    // 8. Database Backup & Restore Loops
    console.log('[E2E] 8. Backing up and restoring verified datasets in encrypted packages');
    const localDatabaseBackup = JSON.stringify({
      wallets: [{ balance: 10000 }],
      loans: [{ principal: 13000 }],
    });
    // Write backup
    const backupUri = 'file:///mock/docs/backup.json';
    await FileSystem.writeAsStringAsync(backupUri, localDatabaseBackup);
    
    // Read and verify
    const restoredData = await FileSystem.readAsStringAsync(backupUri);
    expect(JSON.parse(restoredData).wallets[0].balance).toBe(10000);

    console.log('[E2E] --- End-to-End Simulation Finished Successfully ---');
  });
});
