import { ParsedField } from './base';

export interface ParsedPayslip {
  employerName: ParsedField<string>;
  grossAmount: ParsedField<number>;
  netAmount: ParsedField<number>;
  taxDeductions: ParsedField<number>;
  payDate: ParsedField<string>;
}

export class PayslipParser {
  /**
   * Reconciles raw payslip OCR outputs.
   */
  static parse(rawText: string): ParsedPayslip {
    const employerMatch = rawText.match(/(?:employer|company|organisation|employer\s*name)[:\s]+([a-z0-9\s,.]+)/i);
    const grossMatch = rawText.match(/(?:gross|gross\s*pay|gross\s*salary|gross\s*earnings)[:\s\D]+([0-9,]+\.[0-9]{2})/i);
    const netMatch = rawText.match(/(?:net|net\s*pay|net\s*salary|take\s*home|net\s*earnings)[:\s\D]+([0-9,]+\.[0-9]{2})/i);
    const taxMatch = rawText.match(/(?:tax|total\s*deductions|deductions|paye|prsi)[:\s\D]+([0-9,]+\.[0-9]{2})/i);
    const dateMatch = rawText.match(/(?:pay\s*date|payment\s*date|date)[:\s]+([0-9a-z\s,-–\/]+)/i);

    let employerName = 'Unknown';
    let employerConfidence = 0.25;

    if (employerMatch) {
      employerName = employerMatch[1].trim();
      employerConfidence = 0.90;
    } else {
      const lines = rawText.split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
      if (lines.length > 0 && !lines[0].includes(':') && !lines[0].toLowerCase().includes('balance')) {
        employerName = lines[0];
        employerConfidence = 0.70;
      }
    }

    return {
      employerName: {
        value: employerName,
        confidence: employerConfidence,
      },
      grossAmount: {
        value: grossMatch ? parseFloat(grossMatch[1].replace(/,/g, '')) : 0.0,
        confidence: grossMatch ? 0.95 : 0.20,
      },
      netAmount: {
        value: netMatch ? parseFloat(netMatch[1].replace(/,/g, '')) : 0.0,
        confidence: netMatch ? 0.95 : 0.20,
      },
      taxDeductions: {
        value: taxMatch ? parseFloat(taxMatch[1].replace(/,/g, '')) : 0.0,
        confidence: taxMatch ? 0.90 : 0.15,
      },
      payDate: {
        value: dateMatch ? dateMatch[1].trim() : 'Unknown',
        confidence: dateMatch ? 0.85 : 0.30,
      },
    };
  }
}
