import { calculateNetWorth, AssetLiabilityItem } from './formulas/netWorth';
import { calculateFinancialScore, ScoreInput, ScoreBreakdown } from './formulas/score';
import { FINANCIAL_SCORE_WEIGHTS } from '../constants/financial';

export interface SnapshotInput {
  userId: string;
  assets: AssetLiabilityItem[];
  liabilities: AssetLiabilityItem[];
  scoreInput: ScoreInput;
  timestamp: string;
}

export interface ImmutableSnapshot {
  userId: string;
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  scoreBreakdown: ScoreBreakdown;
  timestamp: string;
}

export class SnapshotEngine {
  /**
   * Constructs an immutable, point-in-time financial snapshot record.
   * Direct side-effects or mutations are prohibited; returns a new record.
   */
  static create(input: SnapshotInput): ImmutableSnapshot {
    const netWorthMath = calculateNetWorth(input.assets, input.liabilities);
    const scoreMath = calculateFinancialScore(input.scoreInput, FINANCIAL_SCORE_WEIGHTS);

    return {
      userId: input.userId,
      totalAssets: netWorthMath.totalAssets,
      totalLiabilities: netWorthMath.totalLiabilities,
      netWorth: netWorthMath.netWorth,
      scoreBreakdown: scoreMath,
      timestamp: input.timestamp,
    };
  }
}
