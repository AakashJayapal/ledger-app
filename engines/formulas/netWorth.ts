export interface AssetLiabilityItem {
  id: string;
  name: string;
  value: number;
}

/**
 * Aggregates Net Worth based on pure Assets and Liabilities lists.
 */
export function calculateNetWorth(
  assets: AssetLiabilityItem[],
  liabilities: AssetLiabilityItem[]
): {
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
} {
  const totalAssets = assets.reduce((sum, item) => sum + Math.max(0, item.value), 0);
  const totalLiabilities = liabilities.reduce((sum, item) => sum + Math.max(0, item.value), 0);

  return {
    totalAssets: Number(totalAssets.toFixed(2)),
    totalLiabilities: Number(totalLiabilities.toFixed(2)),
    netWorth: Number((totalAssets - totalLiabilities).toFixed(2)),
  };
}
