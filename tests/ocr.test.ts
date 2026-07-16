/// <reference types="jest" />
import { CryptoUtils } from '../core/crypto';
import { DuplicateDetector } from '../core/duplicateDetector';
import { StatementParser } from '../engines/parsers/statementParser';
import { PayslipParser } from '../engines/parsers/payslipParser';
import * as FileSystem from 'expo-file-system/legacy';

// Mock Expo FileSystem
jest.mock('expo-file-system/legacy', () => {
  const files: Record<string, string> = {};
  return {
    readAsStringAsync: jest.fn(async (uri: string) => {
      if (files[uri]) return files[uri];
      return 'Mock file data content base64';
    }),
    writeAsStringAsync: jest.fn(async (uri: string, content: string) => {
      files[uri] = content;
    }),
    getInfoAsync: jest.fn(async (uri: string) => ({ exists: true })),
    deleteAsync: jest.fn(async (uri: string) => {
      delete files[uri];
    }),
    documentDirectory: 'file:///mock/docs/',
    cacheDirectory: 'file:///mock/cache/',
    EncodingType: {
      Base64: 'base64',
      UTF8: 'utf8',
    },
  };
});

// Mock database index to prevent SQLCipher native locks
jest.mock('../db/index', () => ({
  getDb: jest.fn(() => ({
    select: jest.fn(() => ({
      from: jest.fn(() => ({
        where: jest.fn(() => []), // Return empty arrays to mimic no duplicates in DB
      })),
    })),
  })),
}));

describe('Document OCR Pipeline & Encryption Tests', () => {
  const encryptionKey = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'; // 256-bit key

  it('should encrypt and decrypt local files, matching SHA-256 integrity checks', async () => {
    const originalUri = 'file:///mock/docs/statement.pdf';
    const plainTextContent = 'JVBERi0xLjQKJdXiwt...'; // Mock base64 PDF
    await FileSystem.writeAsStringAsync(originalUri, plainTextContent);

    // Encrypt
    const encResult = await CryptoUtils.encryptFile(originalUri, encryptionKey);
    expect(encResult.encryptedUri).toContain('.enc');
    expect(encResult.fileHash).toBeDefined();

    // Decrypt
    const decUri = await CryptoUtils.decryptFile(encResult.encryptedUri, encryptionKey, encResult.ivHex);
    const decryptedContent = await FileSystem.readAsStringAsync(decUri);
    expect(decryptedContent).toBe(plainTextContent);
  });

  it('should parse statement OCR texts and calculate field confidence scores', () => {
    const rawOcr = `
      AIB BANK IRELAND
      ACC NO: IE32AIBK99031245897612
      CLOSING BALANCE: 12,450.50
      STATEMENT PERIOD: 01-JUL-2026 TO 31-JUL-2026
    `;

    const parsed = StatementParser.parse(rawOcr);
    expect(parsed.accountNumber.value).toBe('IE32AIBK99031245897612');
    expect(parsed.accountNumber.confidence).toBeGreaterThan(0.90);
    expect(parsed.endingBalance.value).toBe(12450.50);
    expect(parsed.endingBalance.confidence).toBeGreaterThan(0.90);
  });

  it('should parse payroll slips gross and net deductions', () => {
    const rawPayslip = `
      Acme Corp Europe Ltd.
      GROSS EARNINGS: 4,500.00
      NET PAY: 3,250.00
      TOTAL DEDUCTIONS: 1,250.00
    `;

    const parsed = PayslipParser.parse(rawPayslip);
    expect(parsed.employerName.value).toBe('Acme Corp Europe Ltd.');
    expect(parsed.grossAmount.value).toBe(4500.00);
    expect(parsed.netAmount.value).toBe(3250.00);
    expect(parsed.taxDeductions.value).toBe(1250.00);
  });

  it('should evaluate duplicate uploads based on hash matches', async () => {
    const meta = {
      fileHash: 'mock-sha256-hash-signature',
      rawText: 'Mock OCR content',
      accountNumber: 'IE12345',
      statementPeriod: '2026-07',
    };

    const duplicateCheck = await DuplicateDetector.checkDuplicate('user-1', meta);
    expect(duplicateCheck.isDuplicate).toBe(false); // mock return empty array
  });
});
