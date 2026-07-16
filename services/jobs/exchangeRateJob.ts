import { FinancialEventBus } from '../../core/eventBus';

export class ExchangeRateJob {
  static async run(): Promise<void> {
    console.log('[Job] Running ExchangeRateJob to sync live currencies...');
    FinancialEventBus.publish('ExchangeRatesUpdated', { rates: { USD: 1.09, INR: 91.2, GBP: 0.84 }, timestamp: new Date().toISOString() });
  }
}
