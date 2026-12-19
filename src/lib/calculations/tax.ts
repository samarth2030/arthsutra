export type TaxRegime = "new" | "old";
export type FinancialYear = "FY2024-25" | "FY2025-26";

export interface TaxInput {
  annualIncome: number;
  regime: TaxRegime;
  financialYear: FinancialYear;
  standardDeduction: number;
  deductions80C: number; // old regime
  deductions80D: number; // old regime
  nps80CCD1B: number; // old regime
  hraExempt: number; // old regime
}

export interface TaxSlabBreakdown {
  label: string;
  taxableAtRate: number;
  rate: number;
  tax: number;
}

export interface TaxResult {
  grossIncome: number;
  totalDeductions: number;
  taxableIncome: number;
  slabTax: number;
  rebate87A: number;
  surcharge: number;
  cess: number;
  totalTax: number;
  effectiveRate: number;
  monthlyTax: number;
  slabs: TaxSlabBreakdown[];
  notes: string[];
  regimeLabel: string;
  fyLabel: string;
}

type Slab = { upTo: number; rate: number };

const NEW_SLABS_FY2024_25: Slab[] = [
  { upTo: 300000, rate: 0 },
  { upTo: 700000, rate: 0.05 },
  { upTo: 1000000, rate: 0.1 },
  { upTo: 1200000, rate: 0.15 },
  { upTo: 1500000, rate: 0.2 },
  { upTo: Infinity, rate: 0.3 },
];

// New regime (default u/s 115BAC) for FY 2025-26 / AY 2026-27 as announced in Union Budget 2025.
// Slabs: 0-4L nil, 4-8L 5%, 8-12L 10%, 12-16L 15%, 16-20L 20%, 20-24L 25%, >24L 30%.
// Rebate u/s 87A for resident individuals: taxable income up to Rs 12,00,000 => rebate makes tax nil (marginal relief applies).
const NEW_SLABS_FY2025_26: Slab[] = [
  { upTo: 400000, rate: 0 },
  { upTo: 800000, rate: 0.05 },
  { upTo: 1200000, rate: 0.1 },
  { upTo: 1600000, rate: 0.15 },
  { upTo: 2000000, rate: 0.2 },
  { upTo: 2400000, rate: 0.25 },
  { upTo: Infinity, rate: 0.3 },
];

const OLD_SLABS: Slab[] = [
  { upTo: 250000, rate: 0 },
  { upTo: 500000, rate: 0.05 },
  { upTo: 1000000, rate: 0.2 },
  { upTo: Infinity, rate: 0.3 },
];

function slabTax(taxable: number, slabs: Slab[]) {
  let remaining = Math.max(0, taxable);
  let last = 0;
  let tax = 0;
  const breakdown: TaxSlabBreakdown[] = [];
  for (const slab of slabs) {
    const width = slab.upTo === Infinity ? remaining : Math.max(0, slab.upTo - last);
    const taxableAtRate = Math.min(remaining, width);
    const slabTaxAmt = taxableAtRate * slab.rate;
    if (taxableAtRate > 0 || breakdown.length < slabs.length) {
      const label = slab.upTo === Infinity
        ? `Above INR ${last.toLocaleString("en-IN")}`
        : `INR ${last.toLocaleString("en-IN")} - INR ${slab.upTo.toLocaleString("en-IN")}`;
      breakdown.push({ label, taxableAtRate, rate: slab.rate, tax: slabTaxAmt });
    }
    tax += slabTaxAmt;
    remaining -= taxableAtRate;
    last = slab.upTo === Infinity ? last : slab.upTo;
    if (remaining <= 0) break;
  }
  return { tax, breakdown };
}

function calcSurcharge(taxableIncome: number, taxAfterRebate: number, regime: TaxRegime): number {
  // Simplified surcharge. Marginal relief not fully modelled; shown as assumption.
  if (taxableIncome <= 5000000) return 0;
  if (taxableIncome <= 10000000) return taxAfterRebate * 0.10;
  if (taxableIncome <= 20000000) return taxAfterRebate * 0.15;
  if (taxableIncome <= 50000000) return taxAfterRebate * 0.25;
  // Old regime max 37% on very high income; new regime capped at 25%.
  return taxAfterRebate * (regime === "new" ? 0.25 : 0.37);
}

export function calculateIncomeTax(input: TaxInput): TaxResult {
  const gross = Math.max(0, input.annualIncome);
  const fy = input.financialYear;
  const regime = input.regime;
  const notes: string[] = [];

  const newSlabs = fy === "FY2025-26" ? NEW_SLABS_FY2025_26 : NEW_SLABS_FY2024_25;
  const slabs = regime === "new" ? newSlabs : OLD_SLABS;

  const stdDeductionDefault = regime === "new" ? (fy === "FY2025-26" ? 75000 : 75000) : 50000;
  const stdDeduction = Math.min(Math.max(0, input.standardDeduction), gross);
  if (regime === "new" && stdDeduction !== stdDeductionDefault) {
    notes.push(`Standard deduction entered as INR ${stdDeduction.toLocaleString("en-IN")}; common salaried value is INR ${stdDeductionDefault.toLocaleString("en-IN")}.`);
  }

  const d80c = regime === "old" ? Math.min(150000, Math.max(0, input.deductions80C)) : 0;
  const d80d = regime === "old" ? Math.min(100000, Math.max(0, input.deductions80D)) : 0; // simplified cap
  const nps = regime === "old" ? Math.min(50000, Math.max(0, input.nps80CCD1B)) : 0;
  const hra = regime === "old" ? Math.max(0, input.hraExempt) : 0;
  if (regime === "new" && (input.deductions80C || input.deductions80D || input.nps80CCD1B || input.hraExempt)) {
    notes.push("Most Chapter VI-A deductions/HRA are not available under the new regime; they are ignored in this estimate.");
  }
  if (regime === "old") {
    if (input.deductions80C > 150000) notes.push("80C capped at INR 1,50,000 for calculation.");
    if (input.deductions80D > 100000) notes.push("80D capped at INR 1,00,000 (simplified) for calculation.");
    if (input.nps80CCD1B > 50000) notes.push("80CCD(1B) NPS capped at INR 50,000 for calculation.");
  }

  const totalDeductions = stdDeduction + d80c + d80d + nps + hra;
  const taxableIncome = Math.max(0, gross - totalDeductions);
  const { tax: slabTaxAmt, breakdown } = slabTax(taxableIncome, slabs);

  // Rebate 87A
  let rebate = 0;
  if (regime === "old" && taxableIncome <= 500000) {
    rebate = Math.min(slabTaxAmt, 12500);
    notes.push("Rebate u/s 87A applied (old regime, taxable income up to INR 5,00,000).");
  }
  if (regime === "new" && fy === "FY2024-25" && taxableIncome <= 700000) {
    rebate = Math.min(slabTaxAmt, 25000);
    notes.push("Rebate u/s 87A applied (new regime FY 2024-25, taxable income up to INR 7,00,000).");
  }
  if (regime === "new" && fy === "FY2025-26" && taxableIncome <= 1200000) {
    rebate = slabTaxAmt; // rebate makes tax nil up to 12L taxable income; marginal relief not fully modelled
    notes.push("Rebate u/s 87A applied (new regime FY 2025-26, taxable income up to INR 12,00,000). Marginal relief not fully modelled.");
  }

  const taxAfterRebate = Math.max(0, slabTaxAmt - rebate);
  const surcharge = calcSurcharge(taxableIncome, taxAfterRebate, regime);
  const cess = (taxAfterRebate + surcharge) * 0.04;
  const totalTax = Math.round(taxAfterRebate + surcharge + cess);

  notes.push("Estimate only. Excludes special-rate income, capital gains, AMT, marginal relief edge cases, and personal eligibility nuances.");
  notes.push("FY 2025-26 new-regime slabs follow Union Budget 2025 (AY 2026-27). Verify against official rules for filing.");

  return {
    grossIncome: gross,
    totalDeductions,
    taxableIncome,
    slabTax: Math.round(slabTaxAmt),
    rebate87A: Math.round(rebate),
    surcharge: Math.round(surcharge),
    cess: Math.round(cess),
    totalTax,
    effectiveRate: gross > 0 ? (totalTax / gross) * 100 : 0,
    monthlyTax: Math.round(totalTax / 12),
    slabs: breakdown,
    notes,
    regimeLabel: regime === "new" ? "New regime (115BAC)" : "Old regime",
    fyLabel: fy === "FY2025-26" ? "FY 2025-26 (AY 2026-27)" : "FY 2024-25 (AY 2025-26)",
  };
}
