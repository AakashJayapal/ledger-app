import { ParsedField } from './base';

export interface ParsedStatement {
  accountNumber: ParsedField<string>;
  endingBalance: ParsedField<number>;
  statementPeriod: ParsedField<string>;
}

export class StatementParser {
  /**
   * Translates raw statement OCR text into a structured schema with field confidence ratings.
   */
  static parse(rawText: string): ParsedStatement {
    const accountMatch = rawText.match(/(?:account\s*number|acc\s*no|iban)[:\s]+([A-Z0-9 -]{8,34})/i);
    const balanceMatch = rawText.match(/(?:ending\s*balance|new\s*balance|closing\s*balance|balance)[:\s\D]+([0-9,]+\.[0-9]{2})/i);
    const periodMatch = rawText.match(/(?:period|statement\s*period|statement\s*date)[:\s]+([0-9a-z\s,-–\/]+)/i);

    const accountNumber = accountMatch ? accountMatch[1].replace(/[\s-]/g, '').trim() : 'Unknown';
    const endingBalance = balanceMatch ? parseFloat(balanceMatch[1].replace(/,/g, '')) : 0.0;
    const statementPeriod = periodMatch ? periodMatch[1].trim() : 'Unknown';

    return {
      accountNumber: {
        value: accountNumber,
        confidence: accountMatch ? 0.95 : 0.30,
      },
      endingBalance: {
        value: endingBalance,
        confidence: balanceMatch ? 0.92 : 0.20,
      },
      statementPeriod: {
        value: statementPeriod,
        confidence: periodMatch ? 0.88 : 0.25,
      },
    };
  }
}
