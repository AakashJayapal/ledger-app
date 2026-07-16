/**
 * Standard EMI calculation formula.
 * Formula: EMI = [P x r x (1+r)^n] / [(1+r)^n - 1]
 */
export function calculateEMI(principal: number, annualAPR: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  if (annualAPR <= 0) return principal / months;

  const monthlyRate = annualAPR / 12 / 100;
  const powerFactor = Math.pow(1 + monthlyRate, months);
  
  const emi = (principal * monthlyRate * powerFactor) / (powerFactor - 1);
  return Number(emi.toFixed(2));
}
