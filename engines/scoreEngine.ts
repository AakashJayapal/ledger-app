import { calculateFinancialScore, ScoreInput, ScoreBreakdown } from './formulas/score';
import { FINANCIAL_SCORE_WEIGHTS } from '../constants/financial';

export class ScoreEngine {
  /**
   * Computes composite financial health score using dynamic constants weighting constraints.
   */
  static evaluate(input: ScoreInput): ScoreBreakdown {
    return calculateFinancialScore(input, FINANCIAL_SCORE_WEIGHTS);
  }
}
