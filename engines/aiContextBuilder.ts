export interface FinancialSummaryContext {
  accounts: { name: string; type: string; balance: number; currency: string }[];
  loans: { name: string; outstanding: number; interestRate: number; emi: number }[];
  inboxPendingCount: number;
  recentTransactions: { date: string; amount: number; merchant: string; category: string }[];
}

export class AIContextBuilder {
  /**
   * Compiles sanitized read-only financial summaries to be consumed by the AIProvider.
   * Direct database queries from the AI provider are strictly forbidden.
   */
  static buildPromptContext(summary: FinancialSummaryContext): string {
    const accountLines = summary.accounts
      .map((a) => `- ${a.name} (${a.type}): ${a.balance.toFixed(2)} ${a.currency}`)
      .join('\n');

    const loanLines = summary.loans
      .map(
        (l) =>
          `- ${l.name}: ${l.outstanding.toFixed(2)} outstanding, EMI: ${l.emi.toFixed(2)}, Rate: ${l.interestRate}%`
      )
      .join('\n');

    const recentTxLines = summary.recentTransactions
      .map(
        (t) =>
          `- [${t.date}] ${t.amount > 0 ? '+' : ''}${t.amount.toFixed(2)}: ${t.merchant || 'Unknown'} (${t.category})`
      )
      .join('\n');

    return `
=== SANITIZED FINANCIAL SUMMARY ===
ACCOUNTS:
${accountLines || 'No active accounts.'}

LOANS & DEBTS:
${loanLines || 'No outstanding liabilities.'}

PENDING INBOX TASKS:
- ${summary.inboxPendingCount} actionable task(s) outstanding.

RECENT TIMELINE LEDGER:
${recentTxLines || 'No recent activity.'}
===================================
`;
  }
}
