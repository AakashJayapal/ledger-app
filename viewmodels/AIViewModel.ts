import { AIContextBuilder } from '../services/providers/ai/aiContextBuilder';
import { aiManager, AIResponse } from '../services/providers/ai/aiManager';
import { DAILY_BRIEF_TEMPLATE } from '../prompts/dailyBrief';
import { DEBT_COACH_TEMPLATE } from '../prompts/debtCoach';
import { FINANCIAL_COACH_TEMPLATE } from '../prompts/financialCoach';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  responseDetails?: AIResponse;
}

export class AIViewModel {
  private userId: string;
  private messages: ChatMessage[] = [];

  constructor(userId: string) {
    this.userId = userId;
  }

  getMessages(): ChatMessage[] {
    return this.messages;
  }

  /**
   * Dispatches user queries to specific prompts templates after resolving context.
   */
  async sendMessage(text: string): Promise<ChatMessage> {
    // 1. Add user message
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
    };
    this.messages.push(userMsg);

    // 2. Determine prompt intent
    const query = text.toLowerCase();
    let prompt = '';
    
    if (query.includes('brief') || query.includes('morning')) {
      const ctx = await AIContextBuilder.getDailyBriefContext(this.userId);
      prompt = DAILY_BRIEF_TEMPLATE(ctx);
    } else if (query.includes('debt') || query.includes('loan') || query.includes('repay')) {
      const ctx = await AIContextBuilder.getDebtCoachContext(this.userId, 500);
      prompt = DEBT_COACH_TEMPLATE(ctx);
    } else {
      const ctx = await AIContextBuilder.getFinancialCoachContext(this.userId);
      prompt = FINANCIAL_COACH_TEMPLATE(ctx);
    }

    // 3. Dispatch to AI Manager
    const response = await aiManager.generate(prompt);

    const aiMsg: ChatMessage = {
      id: `ai-${Date.now()}`,
      sender: 'ai',
      text: response.summary,
      responseDetails: response,
    };
    this.messages.push(aiMsg);

    return aiMsg;
  }
}
