import { calculateBudget, BudgetCategoryLimit, BudgetResult } from './formulas/budget';

export class BudgetEngine {
  /**
   * Aggregates monthly budgets, detects overspending alerts, and recommends savings targets.
   */
  static evaluate(categories: BudgetCategoryLimit[]): BudgetResult {
    return calculateBudget(categories);
  }
}
