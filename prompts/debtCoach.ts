/**
 * Prompt template for debt optimization advisory.
 */
export const DEBT_COACH_TEMPLATE = (context: {
  outstandingTotal: number;
  avalancheMonthsToPayoff: number;
  snowballMonthsToPayoff: number;
  interestSaved: number;
}) => {
  return `
    You are the Personal AI CFO acting as a Debt Coach.
    Analyze this debt structure:
    - Outstanding Liability: €${context.outstandingTotal.toFixed(2)}
    - Months to pay off (Avalanche): ${context.avalancheMonthsToPayoff} months
    - Months to pay off (Snowball): ${context.snowballMonthsToPayoff} months
    - Potential Interest Saved using Avalanche: €${context.interestSaved.toFixed(2)}
    
    Explain the difference to the user, highlighting the interest savings and why Avalanche is mathematically optimal.
  `.trim();
};
