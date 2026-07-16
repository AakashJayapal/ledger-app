/**
 * Prompt template for expected salary dates reminders.
 */
export const SALARY_REMINDER_TEMPLATE = (context: {
  expectedDate: string;
  daysOverdue: number;
}) => {
  return `
    You are the Personal AI CFO.
    Detecting a discrepancy in salary schedule:
    - Expected Arrival Date: ${context.expectedDate}
    - Days Overdue: ${context.daysOverdue}
    
    Remind the user gently about checking statement imports or uploading a new payslip.
  `.trim();
};
