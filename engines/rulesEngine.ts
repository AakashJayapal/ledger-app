import { FinancialEvent, FinancialEventBus } from './eventBus';

export class FinancialRulesEngine {
  static initialize() {
    // Register event subscriptions
    FinancialEventBus.subscribe('SalaryReceived', this.handleSalaryReceived);
    FinancialEventBus.subscribe('PayslipUploaded', this.handlePayslipUploaded);
    FinancialEventBus.subscribe('LoanCreated', this.handleLoanCreated);
  }

  private static async handleSalaryReceived(event: FinancialEvent) {
    const { userId, payload } = event;
    console.log(`[RulesEngine] Salary received for user ${userId}. Creating payslip/statement task tasks.`);
    // Business logic to trigger inbox tasks will go here (Phase 5/6)
  }

  private static async handlePayslipUploaded(event: FinancialEvent) {
    const { userId } = event;
    console.log(`[RulesEngine] Payslip uploaded for user ${userId}. Reconciling task list.`);
  }

  private static async handleLoanCreated(event: FinancialEvent) {
    const { userId, payload } = event;
    console.log(`[RulesEngine] New loan initialized for user ${userId}. Setting up EMI cycles.`);
  }
}
