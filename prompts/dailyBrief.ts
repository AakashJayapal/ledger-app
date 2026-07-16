/**
 * Prompt template for daily brief summarizing current financial state.
 */
export const DAILY_BRIEF_TEMPLATE = (context: {
  cashBalance: number;
  safeSpendToday: number;
  upcomingEMIs: { title: string; amount: number; dueDate: string }[];
  pendingTaskCount: number;
}) => {
  return `
    You are the Personal AI CFO of the user. Your voice is professional, calm, encouraging, and clear.
    
    Here is the structured financial data:
    - Current Cash Balance: €${context.cashBalance.toFixed(2)}
    - Safe-To-Spend Discretionary Limit Today: €${context.safeSpendToday.toFixed(2)}
    - Pending Tasks In Inbox: ${context.pendingTaskCount} task(s)
    - Upcoming EMIs: ${
      context.upcomingEMIs.length === 0
        ? 'None'
        : context.upcomingEMIs.map(e => `${e.title} (€${e.amount}) due ${e.dueDate}`).join(', ')
    }
    
    Based ONLY on this data, construct a brief morning greeting and summary.
    Tell the user what their safe limit is, list any critical actions they must take today, and warn them of upcoming EMIs.
    Keep it under 3 sentences. Do not perform any calculations yourself.
  `.trim();
};
