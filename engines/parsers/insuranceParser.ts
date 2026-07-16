import { ParsedField } from './base';

export interface ParsedInsurance {
  policyNumber: ParsedField<string>;
  companyName: ParsedField<string>;
  premiumAmount: ParsedField<number>;
  renewalDate: ParsedField<string>;
  coverageAmount: ParsedField<number>;
  nominee: ParsedField<string>;
}

export class InsuranceParser {
  /**
   * Reconciles raw insurance policies.
   */
  static parse(rawText: string): ParsedInsurance {
    const policyMatch = rawText.match(/(?:policy\s*number|policy\s*no|policy)[:\s]+([a-z0-9\s-]{4,24})/i);
    const companyMatch = rawText.match(/(?:insurance\s*provider|company|provider|insurer)[:\s]+([a-z0-9\s,.]+)/i);
    const premiumMatch = rawText.match(/(?:premium|premium\s*amount|installment)[:\s\D]+([0-9,]+\.[0-9]{2})/i);
    const renewalMatch = rawText.match(/(?:renewal\s*date|expiry|valid\s*until)[:\s]+([0-9a-z\s,-–\/]+)/i);
    const coverageMatch = rawText.match(/(?:sum\s*assured|coverage|coverage\s*amount|limit)[:\s\D]+([0-9,]+\.[0-9]{2})/i);
    const nomineeMatch = rawText.match(/(?:nominee|beneficiary)[:\s]+([a-z\s]+)/i);

    return {
      policyNumber: { value: policyMatch ? policyMatch[1].trim() : 'Unknown', confidence: policyMatch ? 0.90 : 0.20 },
      companyName: { value: companyMatch ? companyMatch[1].trim() : 'Unknown', confidence: companyMatch ? 0.90 : 0.25 },
      premiumAmount: { value: premiumMatch ? parseFloat(premiumMatch[1].replace(/,/g, '')) : 0.0, confidence: premiumMatch ? 0.95 : 0.15 },
      renewalDate: { value: renewalMatch ? renewalMatch[1].trim() : 'Unknown', confidence: renewalMatch ? 0.85 : 0.30 },
      coverageAmount: { value: coverageMatch ? parseFloat(coverageMatch[1].replace(/,/g, '')) : 0.0, confidence: coverageMatch ? 0.95 : 0.15 },
      nominee: { value: nomineeMatch ? nomineeMatch[1].trim() : 'Unknown', confidence: nomineeMatch ? 0.80 : 0.10 },
    };
  }
}
