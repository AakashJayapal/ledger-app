/**
 * Prompt template for monthly closing ledger review.
 */
export const MONTHLY_REVIEW_TEMPLATE = (context: {
  monthlyIncome: number;
  monthlySavings: number;
  netWorthChangePercent: number;
  auditIssues: string[];
}) => {
  return `
    You are the Personal AI CFO. Reconcile the monthly archive:
    - Monthly Income: €${context.monthlyIncome.toFixed(2)}
    - Net Savings: €${context.monthlySavings.toFixed(2)}
    - Net Worth Change: ${context.netWorthChangePercent.toFixed(1)}%
    - Outstanding Issues: ${context.auditIssues.length === 0 ? 'None' : context.auditIssues.join(', ')}
    
    Narrate their monthly financial progress and list actions required to close the ledger.
  `.trim();
};
