import { ParsedField } from './base';

export interface ParsedReceipt {
  merchantName: ParsedField<string>;
  totalAmount: ParsedField<number>;
  category: ParsedField<string>; // Grocery, Fuel, Medical, Restaurant, Shopping
  date: ParsedField<string>;
}

export class ReceiptParser {
  /**
   * Reconciles raw transaction receipts.
   */
  static parse(rawText: string): ParsedReceipt {
    const merchantMatch = rawText.match(/^(?:[0-9a-z\s]+)(?:\r?\n|$)/i); // First line is usually merchant name
    const totalMatch = rawText.match(/(?:total|amount\s*due|due|charge)[:\s\D]+([0-9,]+\.[0-9]{2})/i);
    const dateMatch = rawText.match(/(?:date|time)[:\s]+([0-9a-z\s,-–\/]+)/i);

    // Heuristics for category detection based on keyword matches in text
    let category = 'Other';
    let confidence = 0.50;
    const textLower = rawText.toLowerCase();

    if (textLower.includes('grocery') || textLower.includes('supermarket') || textLower.includes('tesco') || textLower.includes('lidl') || textLower.includes('aldi')) {
      category = 'Food';
      confidence = 0.90;
    } else if (textLower.includes('fuel') || textLower.includes('petrol') || textLower.includes('diesel') || textLower.includes('garage') || textLower.includes('shell')) {
      category = 'Petrol';
      confidence = 0.90;
    } else if (textLower.includes('medical') || textLower.includes('pharmacy') || textLower.includes('chemist') || textLower.includes('clinic')) {
      category = 'Medical';
      confidence = 0.90;
    } else if (textLower.includes('restaurant') || textLower.includes('cafe') || textLower.includes('pub') || textLower.includes('coffee') || textLower.includes('mcdonalds')) {
      category = 'Food';
      confidence = 0.85;
    }

    return {
      merchantName: {
        value: merchantMatch ? merchantMatch[0].trim() : 'Unknown Merchant',
        confidence: merchantMatch ? 0.80 : 0.20,
      },
      totalAmount: {
        value: totalMatch ? parseFloat(totalMatch[1].replace(/,/g, '')) : 0.0,
        confidence: totalMatch ? 0.95 : 0.15,
      },
      category: {
        value: category,
        confidence: confidence,
      },
      date: {
        value: dateMatch ? dateMatch[1].trim() : new Date().toISOString().split('T')[0],
        confidence: dateMatch ? 0.85 : 0.30,
      },
    };
  }
}
