export interface BudgetCategoryLimit {
  category: string;
  limit: number;
  spent: number;
}

export interface BudgetResult {
  totalLimit: number;
  totalSpent: number;
  remaining: number;
  isOverspent: boolean;
  overspentCategories: string[];
  recommendations: string[];
}

/**
 * Calculates budget summaries and overspending indicators.
 */
export function calculateBudget(categories: BudgetCategoryLimit[]): BudgetResult {
  let totalLimit = 0;
  let totalSpent = 0;
  const overspentCategories: string[] = [];
  const recommendations: string[] = [];

  for (const cat of categories) {
    totalLimit += cat.limit;
    totalSpent += cat.spent;

    if (cat.spent > cat.limit) {
      overspentCategories.push(cat.category);
      const excess = cat.spent - cat.limit;
      recommendations.push(
        `Overspent in ${cat.category} by €${excess.toFixed(2)}. Suggest reducing discretionary spend here next month.`
      );
    } else if (cat.spent > cat.limit * 0.90) {
      recommendations.push(
        `${cat.category} is approaching limit (90% capacity). Limit buffer remaining: €${(cat.limit - cat.spent).toFixed(2)}.`
      );
    }
  }

  const remaining = totalLimit - totalSpent;

  return {
    totalLimit: Number(totalLimit.toFixed(2)),
    totalSpent: Number(totalSpent.toFixed(2)),
    remaining: Number(remaining.toFixed(2)),
    isOverspent: totalSpent > totalLimit,
    overspentCategories,
    recommendations,
  };
}
