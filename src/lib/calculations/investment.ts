export interface SIPInput {
  monthlyInvestment: number;
  annualReturnPct: number;
  years: number;
  stepUpPctPerYear: number;
  lumpSum: number;
}

export interface SIPYearPoint {
  year: number;
  invested: number;
  value: number;
  gains: number;
}

export interface SIPResult {
  totalInvested: number;
  maturityValue: number;
  totalGains: number;
  schedule: SIPYearPoint[];
}

export function calculateSIP(input: SIPInput): SIPResult {
  const monthly = Math.max(0, input.monthlyInvestment);
  const annual = Math.max(0, input.annualReturnPct) / 100;
  const years = Math.max(1, Math.min(40, Math.round(input.years)));
  const stepUp = Math.max(0, input.stepUpPctPerYear) / 100;
  const lumpSum = Math.max(0, input.lumpSum);
  const r = annual / 12;

  let balance = lumpSum;
  let invested = lumpSum;
  let currentMonthly = monthly;
  const schedule: SIPYearPoint[] = [];

  for (let y = 1; y <= years; y++) {
    for (let m = 1; m <= 12; m++) {
      balance = balance * (1 + r) + currentMonthly;
      invested += currentMonthly;
    }
    schedule.push({
      year: y,
      invested: Math.round(invested),
      value: Math.round(balance),
      gains: Math.round(balance - invested),
    });
    currentMonthly = currentMonthly * (1 + stepUp);
  }

  return {
    totalInvested: Math.round(invested),
    maturityValue: Math.round(balance),
    totalGains: Math.round(balance - invested),
    schedule,
  };
}
