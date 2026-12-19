export interface RetirementInput {
  currentAge: number;
  retirementAge: number;
  monthlyExpenseToday: number;
  inflationPct: number;
  preRetirementReturnPct: number;
  postRetirementReturnPct: number;
  currentCorpus: number;
  monthlySip: number;
  lifeExpectancy: number;
}

export interface RetirementResult {
  yearsToRetire: number;
  yearsInRetirement: number;
  expenseAtRetirementMonthly: number;
  requiredCorpus: number;
  projectedCorpus: number;
  gap: number;
  requiredMonthlySip: number;
  projection: { age: number; corpus: number; phase: "accumulation" | "retirement" }[];
}

function fvMonthlySip(monthly: number, annualRate: number, years: number) {
  const r = annualRate / 12;
  const n = years * 12;
  if (n <= 0) return 0;
  if (r === 0) return monthly * n;
  return monthly * ((Math.pow(1 + r, n) - 1) / r);
}

function fvLumpSum(pv: number, annualRate: number, years: number) {
  return pv * Math.pow(1 + annualRate, years);
}

function requiredCorpusForAnnualSpend(annualSpend: number, postReturn: number, inflation: number, years: number) {
  // Real return annuity formula (growing annuity)
  const r = postReturn;
  const g = inflation;
  if (years <= 0) return 0;
  if (Math.abs(r - g) < 0.0001) return annualSpend * years;
  return annualSpend * (1 - Math.pow((1 + g) / (1 + r), years)) / (r - g);
}

export function calculateRetirement(input: RetirementInput): RetirementResult {
  const currentAge = Math.round(input.currentAge);
  const retirementAge = Math.round(input.retirementAge);
  const lifeExpectancy = Math.round(input.lifeExpectancy);
  const yearsToRetire = Math.max(0, retirementAge - currentAge);
  const yearsInRetirement = Math.max(1, lifeExpectancy - retirementAge);
  const inflation = Math.max(0, input.inflationPct) / 100;
  const pre = Math.max(0, input.preRetirementReturnPct) / 100;
  const post = Math.max(0, input.postRetirementReturnPct) / 100;
  const monthlyExpenseToday = Math.max(0, input.monthlyExpenseToday);
  const currentCorpus = Math.max(0, input.currentCorpus);
  const monthlySip = Math.max(0, input.monthlySip);

  const expenseAtRetirementMonthly = monthlyExpenseToday * Math.pow(1 + inflation, yearsToRetire);
  const annualSpendAtRetirement = expenseAtRetirementMonthly * 12;
  const requiredCorpus = requiredCorpusForAnnualSpend(annualSpendAtRetirement, post, inflation, yearsInRetirement);

  const projectedCorpus = fvLumpSum(currentCorpus, pre, yearsToRetire) + fvMonthlySip(monthlySip, pre, yearsToRetire);
  const gap = Math.max(0, requiredCorpus - projectedCorpus);

  // Solve required monthly SIP
  const corpusFromCurrent = fvLumpSum(currentCorpus, pre, yearsToRetire);
  const needFromSip = Math.max(0, requiredCorpus - corpusFromCurrent);
  const r = pre / 12;
  const n = yearsToRetire * 12;
  let requiredMonthlySip = 0;
  if (needFromSip <= 0) requiredMonthlySip = 0;
  else if (n <= 0) requiredMonthlySip = needFromSip;
  else if (r === 0) requiredMonthlySip = needFromSip / n;
  else requiredMonthlySip = needFromSip * r / (Math.pow(1 + r, n) - 1);

  // Projection for chart
  const projection: RetirementResult["projection"] = [];
  let corpus = currentCorpus;
  for (let y = 0; y <= yearsToRetire; y++) {
    projection.push({ age: currentAge + y, corpus: Math.round(corpus), phase: "accumulation" });
    if (y < yearsToRetire) {
      for (let m = 0; m < 12; m++) corpus = corpus * (1 + pre / 12) + monthlySip;
    }
  }
  // retirement drawdown (simplified)
  let retireCorpus = corpus;
  let yearlySpend = annualSpendAtRetirement;
  for (let y = 1; y <= yearsInRetirement; y++) {
    retireCorpus = retireCorpus * (1 + post) - yearlySpend;
    yearlySpend = yearlySpend * (1 + inflation);
    projection.push({ age: retirementAge + y, corpus: Math.round(Math.max(0, retireCorpus)), phase: "retirement" });
    if (retireCorpus <= 0) {
      // fill remaining
      for (let y2 = y + 1; y2 <= yearsInRetirement; y2++) projection.push({ age: retirementAge + y2, corpus: 0, phase: "retirement" });
      break;
    }
  }

  return {
    yearsToRetire,
    yearsInRetirement,
    expenseAtRetirementMonthly: Math.round(expenseAtRetirementMonthly),
    requiredCorpus: Math.round(requiredCorpus),
    projectedCorpus: Math.round(projectedCorpus),
    gap: Math.round(gap),
    requiredMonthlySip: Math.round(requiredMonthlySip),
    projection,
  };
}
