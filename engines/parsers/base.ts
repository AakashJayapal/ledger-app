export interface ParsedField<T> {
  value: T;
  confidence: number; // Decimal value between 0.0 and 1.0
}
export type ConfidenceThreshold = number; // e.g. 0.85
