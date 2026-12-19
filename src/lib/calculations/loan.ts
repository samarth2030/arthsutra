export interface LoanInput {
  principal: number;
  annualRatePct: number;
  years: number;
}

export interface LoanMonth {
  month: number;
  emi: number;
  principal: number;
  interest: number;
  balance: number;
  totalInterestPaid: number;
}

export interface LoanResult {
  emi: number;
  totalPayment: number;
  totalInterest: number;
  schedule: LoanMonth[];
  yearly: { year: number; principal: number; interest: number; balance: number }[];
}

export function calculateLoan(input: LoanInput): LoanResult {
  const P = Math.max(0, input.principal);
  const annual = Math.max(0, input.annualRatePct) / 100;
  const years = Math.max(1, Math.min(40, Math.round(input.years)));
  const n = years * 12;
  const r = annual / 12;

  const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  let balance = P;
  let totalInterestPaid = 0;
  const schedule: LoanMonth[] = [];
  const yearlyMap = new Map<number, { year: number; principal: number; interest: number; balance: number }>();

  for (let m = 1; m <= n; m++) {
    const interest = balance * r;
    const principal = Math.min(balance, emi - interest);
    balance = Math.max(0, balance - principal);
    totalInterestPaid += interest;
    schedule.push({
      month: m,
      emi: Math.round(emi),
      principal: Math.round(principal),
      interest: Math.round(interest),
      balance: Math.round(balance),
      totalInterestPaid: Math.round(totalInterestPaid),
    });
    const year = Math.ceil(m / 12);
    const y = yearlyMap.get(year) || { year, principal: 0, interest: 0, balance: 0 };
    y.principal += principal;
    y.interest += interest;
    y.balance = balance;
    yearlyMap.set(year, y);
  }

  const yearly = Array.from(yearlyMap.values()).map((y) => ({
    year: y.year,
    principal: Math.round(y.principal),
    interest: Math.round(y.interest),
    balance: Math.round(y.balance),
  }));

  return {
    emi: Math.round(emi),
    totalPayment: Math.round(emi * n),
    totalInterest: Math.round(emi * n - P),
    schedule,
    yearly,
  };
}
