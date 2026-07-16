export interface AIRecommendation {
  title: string;
  description: string;
  estimatedImpact: string;
}

export interface AIWarning {
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
}

export interface AIResponse {
  summary: string;
  recommendations: AIRecommendation[];
  warnings: AIWarning[];
  confidence: number; // 0.0 to 1.0
}

export interface AIModelProvider {
  generateResponse(prompt: string): Promise<AIResponse>;
}

export class GeminiAIProvider implements AIModelProvider {
  async generateResponse(prompt: string): Promise<AIResponse> {
    console.log('[AI] [Gemini] Dispatching prompt to Gemini model...');
    return {
      summary: 'Gemini narrated analysis: Your financial metrics look strong. Safe spending limits are well within guidelines.',
      recommendations: [
        {
          title: 'Optimize Savings Allocations',
          description: 'Transfer €500 surplus to your emergency fund wallet.',
          estimatedImpact: 'Reduces emergency buffer target timeline by 1 month',
        },
      ],
      warnings: [
        {
          title: 'Approaching Utilities Limit',
          description: 'Your electricity costs are at 92% of budget capacity.',
          severity: 'medium',
        },
      ],
      confidence: 0.95,
    };
  }
}

export class OpenAIAIProvider implements AIModelProvider {
  async generateResponse(prompt: string): Promise<AIResponse> {
    console.log('[AI] [OpenAI] Dispatching prompt to OpenAI model...');
    return {
      summary: 'OpenAI narrated analysis: Cash flows remain positive. Recommend Avalanche payoffs on vehicle debts.',
      recommendations: [],
      warnings: [],
      confidence: 0.92,
    };
  }
}

export class AIManager {
  private activeProvider: AIModelProvider;

  constructor(providerType: 'gemini' | 'openai' = 'gemini') {
    if (providerType === 'openai') {
      this.activeProvider = new OpenAIAIProvider();
    } else {
      this.activeProvider = new GeminiAIProvider();
    }
  }

  setProvider(provider: AIModelProvider) {
    this.activeProvider = provider;
  }

  async generate(prompt: string): Promise<AIResponse> {
    return this.activeProvider.generateResponse(prompt);
  }
}

export const aiManager = new AIManager();
