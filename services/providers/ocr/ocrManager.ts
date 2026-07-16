import { OCRProvider, OCRResponse } from '../interfaces';

export class LocalTesseractProvider implements OCRProvider {
  async extractText(fileUri: string): Promise<OCRResponse> {
    console.log(`[OCR] [Tesseract] Extracting text from local document: ${fileUri}`);
    // Simulated raw text representing a mock bank statement
    const rawText = `
      AIB Bank Ireland
      IBAN: IE12AIBK93047218394012
      Ending Balance: €4,250.00
      Period: 01-Jun-2026 to 30-Jun-2026
      
      Transactions:
      14-Jun-2026 mortgage -€950.00
      02-Jun-2026 Acme Corp salary +€3,400.00
    `;
    return {
      rawText,
      confidence: 0.94,
      extractedData: {
        accountNumber: 'IE12AIBK93047218394012',
        endingBalance: 4250.0,
        statementPeriod: '2026-06',
      },
    };
  }
}

export class GoogleDocAIProvider implements OCRProvider {
  async extractText(fileUri: string): Promise<OCRResponse> {
    console.log(`[OCR] [GoogleDocAI] Extracting text via Google Document AI API: ${fileUri}`);
    // In production, HTTPS fetch to DocAI API. Fallback mock data:
    return {
      rawText: 'Google Doc AI mock output',
      confidence: 0.98,
      extractedData: {},
    };
  }
}

export class AzureDocIntelligenceProvider implements OCRProvider {
  async extractText(fileUri: string): Promise<OCRResponse> {
    console.log(`[OCR] [AzureDoc] Extracting text via Azure Document Intelligence API: ${fileUri}`);
    return {
      rawText: 'Azure Doc Intelligence mock output',
      confidence: 0.96,
      extractedData: {},
    };
  }
}

export class AwsTextractProvider implements OCRProvider {
  async extractText(fileUri: string): Promise<OCRResponse> {
    console.log(`[OCR] [AwsTextract] Extracting text via AWS Textract API: ${fileUri}`);
    return {
      rawText: 'AWS Textract mock output',
      confidence: 0.95,
      extractedData: {},
    };
  }
}

export class OCRManager {
  private activeProvider: OCRProvider;

  constructor(providerType: 'tesseract' | 'google' | 'azure' | 'aws' = 'tesseract') {
    switch (providerType) {
      case 'google':
        this.activeProvider = new GoogleDocAIProvider();
        break;
      case 'azure':
        this.activeProvider = new AzureDocIntelligenceProvider();
        break;
      case 'aws':
        this.activeProvider = new AwsTextractProvider();
        break;
      default:
        this.activeProvider = new LocalTesseractProvider();
    }
  }

  setProvider(provider: OCRProvider) {
    this.activeProvider = provider;
  }

  async extract(fileUri: string): Promise<OCRResponse> {
    return this.activeProvider.extractText(fileUri);
  }
}

export const ocrManager = new OCRManager();
