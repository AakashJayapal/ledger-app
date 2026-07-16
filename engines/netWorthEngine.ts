import { calculateNetWorth, AssetLiabilityItem } from './formulas/netWorth';

export class NetWorthEngine {
  /**
   * Evaluates aggregate net worth given lists of current assets and liabilities.
   */
  static evaluate(
    assets: AssetLiabilityItem[],
    liabilities: AssetLiabilityItem[]
  ): {
    totalAssets: number;
    totalLiabilities: number;
    netWorth: number;
  } {
    return calculateNetWorth(assets, liabilities);
  }
}
