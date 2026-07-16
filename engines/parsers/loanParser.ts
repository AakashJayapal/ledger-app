import { ParsedField } from './base';

export interface ParsedLoan {
  loanType: ParsedField<string>; // home, vehicle, gold, personal, etc.
  totalAmount: ParsedField<number>;
  outstandingAmount: ParsedField<number>;
  interestRate: ParsedField<number>;
  emiAmount: ParsedField<number>;
  dueDay: ParsedField<number>;
}

export class LoanParser {
  /**
   * Reconciles raw loan agreements.
   */
  static parse(rawText: string): ParsedLoan {
    const typeMatch = rawText.match(/(?:loan\s*type|type\s*of\s*loan|facility)[:\s]+([a-z\s]+)/i);
    const totalMatch = rawText.match(/(?:loan\s*amount|principal|total\s*amount|amount)[:\s\D]+([0-9,]+\.[0-9]{2})/i);
    const outstandingMatch = rawText.match(/(?:outstanding|outstanding\s*amount|outstanding\s*principal)[:\s\D]+([0-9,]+\.[0-9]{2})/i);
    const rateMatch = rawText.match(/(?:interest\s*rate|rate|apr)[:\s\D]+([0-9.]+)\s*%/i);
    const emiMatch = rawText.match(/(?:emi|monthly\s*installment|monthly\s*repayment)[:\s\D]+([0-9,]+\.[0-9]{2})/i);
    const dueDayMatch = rawText.match(/(?:due\s*day|due\s*date|repayment\s*day)[:\s\D]+([0-9]{1,2})/i);

    const lType = typeMatch ? typeMatch[1].trim().toLowerCase() : 'personal';
    const total = totalMatch ? parseFloat(totalMatch[1].replace(/,/g, '')) : 0.0;
    const outstanding = outstandingMatch ? parseFloat(outstandingMatch[1].replace(/,/g, '')) : total; // default to total if missing
    const rate = rateMatch ? parseFloat(rateMatch[1]) : 0.0;
    const emi = emiMatch ? parseFloat(emiMatch[1].replace(/,/g, '')) : 0.0;
    const dueDay = dueDayMatch ? parseInt(dueDayMatch[1], 10) : 1;

    return {
      loanType: { value: lType, confidence: typeMatch ? 0.90 : 0.40 },
      totalAmount: { value: total, confidence: totalMatch ? 0.95 : 0.20 },
      outstandingAmount: { value: outstanding, confidence: outstandingMatch ? 0.90 : 0.20 },
      interestRate: { value: rate, confidence: rateMatch ? 0.95 : 0.30 },
      emiAmount: { value: emi, confidence: emiMatch ? 0.95 : 0.25 },
      dueDay: { value: dueDay, confidence: dueDayMatch ? 0.90 : 0.30 },
    };
  }
}
