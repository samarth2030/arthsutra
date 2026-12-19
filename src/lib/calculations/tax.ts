export type TaxRegime = "new" | "old";

export interface TaxInput {
  annualIncome: number;
  regime: TaxRegime;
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
}

const NEW_SLABS = [
  { upTo: 300000, rate: 0 },
  { upTo: 700000, rate: 0.05 },
  { upTo: 1000000, rate: 0.1 },
  { upTo: 1200000, rate: 0.15 },
  { upTo: 1500000, rate: 0.2 },
  { upTo: Infinity, rate: 0.3 },
];

const OLD_SLABS = [
  { upTo: 250000, rate: 0 },
  { upTo: 500000, rate: 0.05 },
  { upTo: 1000000, rate: 0.2 },
  { upTo: Infinity, rate: 0.3 },
];

function slabTax(taxable: number, slabs: { upTo: number; rate: number }[]) {
  let remaining = Math.max(0, taxable);
  let last = 0;
  let tax = 0;
  const breakdown: TaxSlabBreakdown[] = [];
  for (const slab of slabs) {
    const width = slab.upTo === Infinity ? remaining : Math.max(0, slab.upTo - last);
    const taxableAtRate = Math.min(remaining, width);
    const slabTaxAmt = taxableAtRate * slab.rate;
    if (width > 0 || slab.upTo === Infinity) {
      breakdown.push({
        label:
          slab.upTo === Infinity
            ? `Above ₹${last.toLocaleString("en-IN")}`
            : `₹${last.toLocaleString("en-IN")} – ₹${slab.upTo.toLocaleString("en-IN")}`,
        taxableAtRate,
        rate: slab.rate,
        tax: slabTaxAmt,
      });
    }
    tax += slabTaxAmt;
    remaining -= taxableAtRate;
    last = slab.upTo;
    if (remaining <= 0 && slab.upTo === Infinity) break;
  }
  // include remaining slabs with zero for clarity? no, keep only relevant
  return { tax, breakdown };
}

function computeSurcharge(taxableIncome: number, taxAfterRebate: number, regime: TaxRegime) {
  if (taxableIncome <= 5000000) return { surcharge: 0, rate: 0, marginalRelief: 0 };
  let applicable = 0;
  if (taxableIncome > 5000000 && taxableIncome <= 10000000) applicable = 0.1;
  else if (taxableIncome > 10000000 && taxableIncome <= 20000000) applicable = 0.15;
  else if (taxableIncome > 20000000) applicable = regime === "new" ? 0.25 : 0.37;

  const surcharge = taxAfterRebate * applicable;
  // Marginal relief (simplified against threshold)
  const threshold = taxableIncome > 20000000 ? 20000000 : taxableIncome > 10000000 ? 10000000 : 5000000;
  const prevRate = taxableIncome > 20000000 ? 0.15 : taxableIncome > 10000000 ? 0.1 : 0;
  const { tax: taxAtThresholdSlab } = slabTax(threshold, regime === "new" ? NEW_SLABS : OLD_SLABS);
  // rebate at threshold (approx)
  let rebateAtThreshold = 0;
  if (regime === "new" && threshold <= 700000) rebateAtThreshold = Math.min(taxAtThresholdSlab, 25000);
  if (regime === "old" && threshold <= 500000) rebateAtThreshold = Math.min(taxAtThresholdSlab, 12500);
  const taxAtThreshold = Math.max(0, taxAtThresholdSlab - rebateAtThreshold);
  const surchargeAtThreshold = taxAtThreshold * prevRate;
  const maxTax = (taxAtThreshold + surchargeAtThreshold) + (taxableIncome - threshold);
  const marginalRelief = Math.max(0, taxAfterRebate + surcharge - maxTax);
  return { surcharge: Math.max(0, surcharge - marginalRelief), rate: applicable, marginalRelief };
}

export function calculateIncomeTax(input: TaxInput): TaxResult {
  const grossIncome = Math.max(0, input.annualIncome || 0);
  const stdDed = input.regime === "new"
    ? Math.min(75000, grossIncome)
    : Math.min(Math.max(0, input.standardDeduction), 50000, grossIncome);
  const deductions80C = input.regime === "old" ? Math.min(150000, Math.max(0, input.deductions80C)) : 0;
  const deductions80D = input.regime === "old" ? Math.max(0, Math.min(100000, input.deductions80D)) : 0;
  const nps = input.regime === "old" ? Math.min(50000, Math.max(0, input.nps80CCD1B)) : 0;
  const hra = input.regime === "old" ? Math.max(0, input.hraExempt) : 0;
  const totalDeductions = Math.min(grossIncome, stdDed + deductions80C + deductions80D + nps + hra);
  const taxableIncome = Math.max(0, grossIncome - totalDeductions);

  const slabs = input.regime === "new" ? NEW_SLABS : OLD_SLABS;
  const { tax: slabTaxAmt, breakdown } = slabTax(taxableIncome, slabs);

  // Rebate 87A
  let rebate87A = 0;
  if (input.regime === "new" && taxableIncome <= 700000) {
    rebate87A = Math.min(slabTaxAmt, 25000);
  } else if (input.regime === "old" && taxableIncome <= 500000) {
    rebate87A = Math.min(slabTaxAmt, 12500);
  }
  const taxAfterRebate = Math.max(0, slabTaxAmt - rebate87A);

  const { surcharge, rate: surchargeRate, marginalRelief } = computeSurcharge(taxableIncome, taxAfterRebate, input.regime);
  const taxBeforeCess = taxAfterRebate + surcharge;
  const cess = taxBeforeCess * 0.04;
  const totalTax = Math.round((taxBeforeCess + cess) * 100) / 100;

  const notes = [
    input.regime === "new"
      ? "New regime (FY 2024-25 / AY 2025-26 slabs shown) with ₹75,000 standard deduction assumption for salaried income and Section 87A rebate up to ₹7,00,000 taxable income."
      : "Old regime estimate using common deductions entered by you (80C up to ₹1.5L, 80D as entered, 80CCD(1B) up to ₹50,000, HRA exemption as entered). Standard deduction capped at ₹50,000.",
    "Estimate for planning only. Not tax advice. Excludes special-rate income, capital gains, professional tax, and case-specific rules.",
  ];
  if (surchargeRate > 0) notes.push(`Surcharge applied at ${(surchargeRate * 100).toFixed(0)}%${marginalRelief > 0 ? " with marginal relief (simplified)." : "."}`);

  return {
    grossIncome,
    totalDeductions,
    taxableIncome,
    slabTax: Math.round(slabTaxAmt * 100) / 100,
    rebate87A: Math.round(rebate87A * 100) / 100,
    surcharge: Math.round(surcharge * 100) / 100,
    cess: Math.round(cess * 100) / 100,
    totalTax,
    effectiveRate: grossIncome > 0 ? (totalTax / grossIncome) * 100 : 0,
    monthlyTax: totalTax / 12,
    slabs: breakdown,
    notes,
  };
}
