import { Currency } from '../constants/financial';

export class CurrencyEngine {
  /**
   * Format currency values based on currency code and locale options.
   */
  static format(amount: number, currency: Currency, locale?: string): string {
    const defaultLocale = currency === 'EUR' ? 'en-IE' : currency === 'INR' ? 'en-IN' : 'en-US';
    return new Intl.NumberFormat(locale || defaultLocale, {
      style: 'currency',
      currency: currency,
    }).format(amount);
  }

  /**
   * Convert an amount between currencies using a snapshot of exchange rates.
   * Rates base is expected to be EUR.
   */
  static convert(
    amount: number,
    from: Currency,
    to: Currency,
    rates: { eur: number; inr: number; usd: number; gbp: number }
  ): number {
    if (from === to) return amount;

    // Normalize rate values relative to EUR (base = 1.0)
    const rateMap: Record<Currency, number> = {
      EUR: rates.eur,
      INR: rates.inr,
      USD: rates.usd,
      GBP: rates.gbp,
    };

    const fromRate = rateMap[from];
    const toRate = rateMap[to];

    if (!fromRate || !toRate) {
      throw new Error(`Unsupported rate conversion from ${from} to ${to}`);
    }

    // Convert from 'from' to base (EUR), then from EUR to 'to'
    const amountInBase = amount / fromRate;
    return amountInBase * toRate;
  }
}
