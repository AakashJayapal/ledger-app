/// <reference types="jest" />
import { DashboardViewModel } from '../viewmodels/DashboardViewModel';
import { TimelineViewModel } from '../viewmodels/TimelineViewModel';
import { DashboardLayoutEngine } from '../engines/dashboardLayoutEngine';
import { PDFEngine } from '../engines/pdfEngine';
import { TransactionRepository } from '../repositories/transactionRepository';
import { WalletRepository } from '../repositories/walletRepository';
import { ReminderRepository } from '../repositories/reminderRepository';
import { FinancialEventBus } from '../core/eventBus';

// Mock repositories to avoid DB locks in testing
jest.mock('../repositories/transactionRepository', () => {
  let list = [
    { id: '1', amount: '120.50', category: 'Food', date: '2026-07-01', isCash: 1, isRecurring: 0 },
    { id: '2', amount: '250.00', category: 'Rent', date: '2026-07-02', isCash: 0, isRecurring: 1 },
  ];
  return {
    TransactionRepository: {
      getByUserId: jest.fn(async () => list),
      save: jest.fn(async (tx) => {
        list.push(tx);
        FinancialEventBus.publish('TransactionCreated', tx);
      }),
      clearCache: jest.fn(),
    },
  };
});

jest.mock('../repositories/walletRepository', () => ({
  WalletRepository: {
    getByUserId: jest.fn(async () => [
      { id: 'w1', name: 'Main AIB', balance: '4500.00', currency: 'EUR' },
    ]),
  },
}));

jest.mock('../repositories/reminderRepository', () => ({
  ReminderRepository: {
    getByUserId: jest.fn(async () => [
      { id: 'rem1', title: 'Car insurance', type: 'bill', dueDate: '2026-07-10', amount: '120.00', status: 'pending' },
    ]),
  },
}));

describe('View Models & Layout Engines Unit Tests', () => {
  const userId = 'test-user-1';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should generate modular dashboard layouts via layout engine', () => {
    const layout = DashboardLayoutEngine.getLayout();
    expect(layout.widgets[0]).toBe('financial_health');
    expect(layout.widgets[2]).toBe('safe_spending');
    expect(layout.widgets.length).toBe(9);
  });

  it('should compile financial exports using PDFEngine', () => {
    const doc = PDFEngine.generateReportPDF('Monthly closing', 'Month ended successfully', [
      { label: 'Net Worth', value: '€4,500.00' },
    ]);
    expect(doc.filename).toBe('monthly_closing_report.pdf');
    expect(doc.contentBase64).toBeDefined();
  });

  it('should verify DashboardViewModel aggregates items, maps transactions, and caches results', async () => {
    const vm = new DashboardViewModel(userId);
    const data = await vm.getDashboardData();

    expect(data.cashBalance).toBe(4500.00);
    expect(data.spendAnalysis.totalSpending).toBe(370.50); // 120.5 + 250
    expect(data.calendar.upcomingBillsTotal).toBe(120.00);

    // Call again to verify cache hit (verify TransactionRepository was called only once)
    const cachedData = await vm.getDashboardData();
    expect(cachedData).toBe(data);
    expect(TransactionRepository.getByUserId).toHaveBeenCalledTimes(1);
  });

  it('should verify TimelineViewModel returns chronological transaction orders', async () => {
    const vm = new TimelineViewModel(userId);
    const timeline = await vm.getTransactionsTimeline();

    // Latest first: 2026-07-02 then 2026-07-01
    expect(timeline[0].id).toBe('2');
    expect(timeline[1].id).toBe('1');
  });
});
