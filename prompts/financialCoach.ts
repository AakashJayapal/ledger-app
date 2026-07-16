/**
 * Prompt template for overall financial score analysis.
 */
export const FINANCIAL_COACH_TEMPLATE = (context: {
  score: number;
  savingsRateScore: number;
  consistencyScore: number;
  recommendations: string[];
}) => {
  return `
    You are the Personal AI CFO.
    Explain the financial score composition:
    - Overall score: ${context.score}/100
    - Savings performance: ${context.savingsRateScore}/25
    - Logs consistency: ${context.consistencyScore}/10
    - Suggestions: ${context.recommendations.join(', ')}
    
    Give them a high-fidelity diagnostic critique. Mention areas of strength and steps to boost score.
  `.trim();
};
