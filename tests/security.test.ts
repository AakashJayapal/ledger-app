/// <reference types="jest" />
import { SecurityManager } from '../core/securityManager';
import { SessionManager } from '../core/sessionManager';
import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';

// Mock AuditLogger to prevent importing db/index and native expo-sqlite modules
jest.mock('../core/auditLogger', () => ({
  AuditLogger: {
    logEvent: jest.fn(async () => {}),
  },
}));

// Mock native packages to prevent ES Module syntax errors in Node environment
jest.mock('react-native', () => ({
  AppState: {
    addEventListener: jest.fn(() => ({
      remove: jest.fn(),
    })),
  },
}));

jest.mock('expo-router', () => ({
  router: {
    replace: jest.fn(),
  },
}));

// Mock Expo modules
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

jest.mock('expo-local-authentication', () => ({
  hasHardwareAsync: jest.fn(async () => true),
  isEnrolledAsync: jest.fn(async () => true),
  authenticateAsync: jest.fn(async () => ({ success: true })),
}));

describe('Security & Session Managers Unit Tests', () => {
  const testUser = 'test-user-uuid';

  beforeEach(async () => {
    jest.clearAllMocks();
    // Reset lockout status variables in mocked store
    await SecureStore.setItemAsync('failed_pin_attempts', '0');
    await SecureStore.deleteItemAsync('lockout_timestamp');
  });

  describe('PIN Access Controls & Lockout Safeguards', () => {
    it('should successfully register a new PIN hash and unlock', async () => {
      await SecurityManager.setPIN(testUser, '8888');
      const verifySuccess = await SecurityManager.verifyPIN(testUser, '8888');
      expect(verifySuccess).toBe(true);
    });

    it('should fail unlock with incorrect PIN', async () => {
      await SecurityManager.setPIN(testUser, '8888');
      const verifyFail = await SecurityManager.verifyPIN(testUser, '0000');
      expect(verifyFail).toBe(false);
    });

    it('should lock out user after 5 failed PIN attempts', async () => {
      await SecurityManager.setPIN(testUser, '8888');
      
      // Submit 4 incorrect attempts
      for (let i = 0; i < 4; i++) {
        const verify = await SecurityManager.verifyPIN(testUser, '0000');
        expect(verify).toBe(false);
        const locked = await SecurityManager.isLockedOut();
        expect(locked).toBe(false);
      }

      // 5th attempt trigger lockout
      const fifthAttempt = await SecurityManager.verifyPIN(testUser, '0000');
      expect(fifthAttempt).toBe(false);
      
      const locked = await SecurityManager.isLockedOut();
      expect(locked).toBe(true);
    });
  });

  describe('Session Expiration Timeout Controls', () => {
    it('should correctly configure lock timeouts', () => {
      SessionManager.setLockTimeoutMinutes(15);
      expect(SessionManager.getLockTimeoutMinutes()).toBe(15);

      SessionManager.setLockTimeoutMinutes(1);
      expect(SessionManager.getLockTimeoutMinutes()).toBe(1);
    });
  });
});
