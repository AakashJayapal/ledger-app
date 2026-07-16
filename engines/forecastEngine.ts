import { projectFinancialFuture, ForecastInputData, GoalTarget, ForecastProjections } from './formulas/forecast';

export class ForecastEngine {
  /**
   * Generates stateless, future-facing financial projections.
   */
  static project(
    data: ForecastInputData,
    goals: GoalTarget[],
    monthsLimit: number = 24,
    targetEmergencyMonths: number = 6
  ): ForecastProjections {
    return projectFinancialFuture(data, goals, monthsLimit, targetEmergencyMonths);
  }
}
