"use client";

import { useMemo, useState } from "react";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Slider } from "@astryxdesign/core/Slider";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Section } from "@astryxdesign/core/Section";
import { Divider } from "@astryxdesign/core/Divider";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";
import { calculateIncomeTax, TaxInput } from "@/lib/calculations/tax";
import { calculateSIP, SIPInput } from "@/lib/calculations/investment";
import { calculateLoan, LoanInput } from "@/lib/calculations/loan";
import { calculateRetirement, RetirementInput } from "@/lib/calculations/retirement";
import { calculateBudget, DEFAULT_BUDGET, BudgetItem } from "@/lib/calculations/budget";
import { downloadCsv, inr, pct } from "@/lib/format";
import { GrowthFigure } from "@/components/growth-figure-host";

type Tab = "tax" | "sip" | "loan" | "retirement" | "budget";

const TABS: { id: Tab; label: string }[] = [
  { id: "tax", label: "Income tax" },
  { id: "sip", label: "SIP" },
  { id: "loan", label: "Loan" },
  { id: "retirement", label: "Retirement" },
  { id: "budget", label: "Budget" },
];

function Metric({ label, value, tone = "primary" }: { label: string; value: string; tone?: "primary" | "secondary" | "accent" }) {
  return (
    <VStack gap={0.5}>
      <Text type="supporting" color="secondary">{label}</Text>
      <Text type="label" color={tone}>{value}</Text>
    </VStack>
  );
}

function NavLink({ label }: { label: string }) {
  return <Button label={label} variant="ghost" size="sm" />;
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("tax");
  const [figureRead, setFigureRead] = useState("start the habit · YEAR 1 OF 6");

  const [taxInput, setTaxInput] = useState<TaxInput>({
    annualIncome: 1200000,
    regime: "new",
    standardDeduction: 50000,
    deductions80C: 150000,
    deductions80D: 0,
    nps80CCD1B: 0,
    hraExempt: 0,
  });
  const [sipInput, setSipInput] = useState<SIPInput>({
    monthlyInvestment: 25000,
    annualReturnPct: 12,
    years: 15,
    stepUpPctPerYear: 0.5,
    lumpSum: 0,
  });
  const [loanInput, setLoanInput] = useState<LoanInput>({
    principal: 500000,
    annualRatePct: 8.5,
    years: 20,
  });
  const [retInput, setRetInput] = useState<RetirementInput>({
    currentAge: 30,
    retirementAge: 60,
    monthlyExpenseToday: 15000,
    inflationPct: 6,
    preRetirementReturnPct: 7,
    postRetirementReturnPct: 6,
    currentCorpus: 500000,
    monthlySip: 25000,
    lifeExpectancy: 75,
  });
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>(DEFAULT_BUDGET);

  const taxResult = useMemo(() => calculateIncomeTax(taxInput), [taxInput]);
  const sipResult = useMemo(() => calculateSIP(sipInput), [sipInput]);
  const loanResult = useMemo(() => calculateLoan(loanInput), [loanInput]);
  const retResult = useMemo(() => calculateRetirement(retInput), [retInput]);
  const budgetResult = useMemo(() => calculateBudget(budgetItems), [budgetItems]);

  const exportTaxCsv = () => {
    const rows: (string | number)[][] = [
      ["Section", "Value"],
      ["Gross income", taxResult.grossIncome],
      ["Total deductions", taxResult.totalDeductions],
      ["Taxable income", taxResult.taxableIncome],
      ["Slab tax", taxResult.slabTax],
      ["Rebate 87A", taxResult.rebate87A],
      ["Surcharge", taxResult.surcharge],
      ["Cess", taxResult.cess],
      ["Total tax", taxResult.totalTax],
      ...taxResult.slabs.map((s) => [s.label, s.tax]),
    ];
    downloadCsv("india-tax-report.csv", rows);
  };

  const exportSipCsv = () => {
    const rows: (string | number)[][] = [
      ["Year", "Invested", "Value", "Gains"],
      ...sipResult.schedule.map((s) => [s.year, s.invested, s.value, s.gains]),
    ];
    downloadCsv("india-sip-report.csv", rows);
  };

  const exportLoanCsv = () => {
    const rows: (string | number)[][] = [
      ["Month", "EMI", "Principal", "Interest", "Balance", "Total interest paid"],
      ...loanResult.schedule.map((m) => [m.month, m.emi, m.principal, m.interest, m.balance, m.totalInterestPaid]),
    ];
    downloadCsv("india-loan-report.csv", rows);
  };

  const exportRetCsv = () => {
    const rows: (string | number)[][] = [
      ["Age", "Corpus"],
      ...retResult.projection.map((p) => [p.age, p.corpus]),
    ];
    downloadCsv("india-retirement-report.csv", rows);
  };

  const exportBudgetCsv = () => {
    const rows: (string | number)[][] = [
      ["Category", "Type", "Amount"],
      ...budgetResult.byCategory.map((c) => [c.category, c.type, c.amount]),
    ];
    downloadCsv("india-budget-report.csv", rows);
  };

  const exportActiveCsv = () => {
    if (tab === "tax") exportTaxCsv();
    else if (tab === "sip") exportSipCsv();
    else if (tab === "loan") exportLoanCsv();
    else if (tab === "retirement") exportRetCsv();
    else exportBudgetCsv();
  };

  const taxShare = taxResult.grossIncome > 0 ? (taxResult.totalTax / taxResult.grossIncome) * 100 : 0;
  const deductionShare = taxResult.grossIncome > 0 ? (Math.min(taxResult.totalDeductions, taxResult.grossIncome) / taxResult.grossIncome) * 100 : 0;
  const takeHome = Math.max(0, taxResult.grossIncome - taxResult.totalTax);
  const takeHomeShare = taxResult.grossIncome > 0 ? (takeHome / taxResult.grossIncome) * 100 : 0;
  const effectiveRate = taxResult.grossIncome > 0 ? (taxResult.totalTax / taxResult.grossIncome) * 100 : 0;

  return (
    <VStack gap={8} padding={4}>
      <Section padding={3}>
        <HStack gap={3} hAlign="between" vAlign="center" wrap="wrap">
          <HStack gap={4} vAlign="center" wrap="wrap">
            <HStack gap={2} vAlign="center">
              <IconButton icon={<Icon icon="menu" />} label="Open menu" variant="ghost" size="sm" />
              <Text type="label" color="primary">ArthSutra</Text>
            </HStack>
            <HStack gap={1} vAlign="center" wrap="wrap">
              <NavLink label="Calculator" />
              <NavLink label="Tax Brackets" />
              <NavLink label="Deductions" />
              <NavLink label="Open Source" />
            </HStack>
          </HStack>
          <HStack gap={2} vAlign="center" wrap="wrap">
            <IconButton icon={<Icon icon="search" />} label="Search" variant="ghost" size="sm" />
            <Button label="Methodology" variant="ghost" size="sm" />
            <Button label="Estimate Now →" variant="primary" size="sm" onClick={() => setTab("tax")} />
          </HStack>
        </HStack>
      </Section>

      <Grid columns={{ minWidth: 320, max: 2 }} gap={6} align="start">
        <VStack gap={5} paddingBlock={4}>
          <VStack gap={3}>
            <Text type="supporting" color="secondary">TRANSPARENT TAX PLANNING • OPEN SOURCE</Text>
            <Heading level={1} type="display-2">
              <Text as="span" type="inherit" color="primary">Estimate Beyond </Text>
              <Text as="span" type="inherit" color="accent">Guesswork</Text>
            </Heading>
            <Text type="large" color="secondary">
              Calculate your exact income tax liability, compare regimes, and optimize deductions with real-time clarity.
            </Text>
          </VStack>
          <HStack gap={3} vAlign="center" wrap="wrap">
            <Button label="Start Estimating →" variant="primary" onClick={() => setTab("tax")} />
            <HStack gap={2} vAlign="center">
              <IconButton icon={<Icon icon="arrowDown" />} label="How it works" variant="secondary" onClick={() => setTab("tax")} />
              <Text type="label" color="secondary">How It Works</Text>
            </HStack>
          </HStack>
          <HStack gap={6} wrap="wrap">
            <Metric label="Tax due" value={inr(taxResult.totalTax)} tone="accent" />
            <Metric label="Effective rate" value={pct(effectiveRate)} />
            <Metric label="Take-home" value={inr(takeHome)} />
          </HStack>
        </VStack>

        <Card padding={4}>
          <VStack gap={4}>
            <HStack gap={2} hAlign="between" vAlign="center" wrap="wrap">
              <VStack gap={0.5}>
                <Text type="label" color="primary">Tax Estimator Preview</Text>
                <Text type="supporting" color="secondary">Live estimate · FY 2024–25 rules</Text>
              </VStack>
              <HStack gap={1}>
                <Button
                  label="New regime"
                  size="sm"
                  variant={taxInput.regime === "new" ? "primary" : "secondary"}
                  onClick={() => setTaxInput({ ...taxInput, regime: "new" })}
                />
                <Button
                  label="Old regime"
                  size="sm"
                  variant={taxInput.regime === "old" ? "primary" : "secondary"}
                  onClick={() => setTaxInput({ ...taxInput, regime: "old" })}
                />
              </HStack>
            </HStack>

            <VStack gap={3}>
              <NumberInput
                label="Gross annual income"
                value={taxInput.annualIncome}
                onChange={(v) => setTaxInput({ ...taxInput, annualIncome: v ?? 0 })}
                min={0}
                step={10000}
              />
              <NumberInput
                label="Deductions (80C / 80D / other)"
                value={(taxInput.deductions80C ?? 0) + (taxInput.deductions80D ?? 0) + (taxInput.nps80CCD1B ?? 0) + (taxInput.hraExempt ?? 0)}
                onChange={(v) => setTaxInput({ ...taxInput, deductions80C: v ?? 0, deductions80D: 0, nps80CCD1B: 0, hraExempt: 0 })}
                min={0}
                step={5000}
              />
            </VStack>

            <Divider />

            <VStack gap={2}>
              <HStack gap={2} hAlign="between" vAlign="center">
                <Text type="supporting" color="secondary">Tax breakdown</Text>
                <Text type="supporting" color="secondary">{pct(taxShare)} of gross</Text>
              </HStack>
              <ProgressBar label="Tax share of gross income" value={Math.min(taxShare, 100)} max={100} isLabelHidden />
              <Grid columns={3} gap={3}>
                <Metric label="Tax" value={inr(taxResult.totalTax)} tone="accent" />
                <Metric label="Deductions" value={inr(taxResult.totalDeductions)} />
                <Metric label="Take-home" value={inr(takeHome)} />
              </Grid>
            </VStack>

            <VStack gap={2}>
              <Text type="supporting" color="secondary">Where your income goes</Text>
              <VStack gap={1}>
                <HStack gap={2} hAlign="between"><Text type="supporting">Take-home</Text><Text type="supporting">{pct(takeHomeShare)}</Text></HStack>
                <ProgressBar label="Take-home share" value={Math.min(takeHomeShare, 100)} max={100} variant="success" isLabelHidden />
              </VStack>
              <VStack gap={1}>
                <HStack gap={2} hAlign="between"><Text type="supporting">Deductions used</Text><Text type="supporting">{pct(deductionShare)}</Text></HStack>
                <ProgressBar label="Deductions share" value={Math.min(deductionShare, 100)} max={100} variant="neutral" isLabelHidden />
              </VStack>
              <VStack gap={1}>
                <HStack gap={2} hAlign="between"><Text type="supporting">Tax</Text><Text type="supporting">{pct(taxShare)}</Text></HStack>
                <ProgressBar label="Tax share" value={Math.min(taxShare, 100)} max={100} variant="error" isLabelHidden />
              </VStack>
            </VStack>
          </VStack>
        </Card>
      </Grid>

      <Section padding={4}>
        <VStack gap={4}>
          <HStack gap={3} hAlign="between" vAlign="end" wrap="wrap">
            <VStack gap={1}>
              <Text type="supporting" color="secondary">PROJECTION</Text>
              <Heading level={2} >Your money, compounding clearly.</Heading>
              <Text type="body" color="secondary">A calm view of how disciplined investing grows over time. Figures update with your SIP inputs.</Text>
            </VStack>
            <Text type="label" color="secondary">{figureRead}</Text>
          </HStack>
          <GrowthFigure onRead={setFigureRead} />
        </VStack>
      </Section>

      <Section padding={4} id="estimators">
        <VStack gap={5}>
          <HStack gap={3} hAlign="between" vAlign="end" wrap="wrap">
            <VStack gap={1}>
              <Text type="supporting" color="secondary">CALCULATORS</Text>
              <Heading level={2} >Estimate with real numbers.</Heading>
              <Text type="body" color="secondary">Transparent assumptions. INR (en-IN). Estimates only — not financial advice.</Text>
            </VStack>
            <Button label="Export CSV" variant="secondary" onClick={exportActiveCsv} />
          </HStack>

          <HStack gap={2} wrap="wrap">
            {TABS.map((t) => (
              <Button
                key={t.id}
                label={t.label}
                size="sm"
                variant={tab === t.id ? "primary" : "secondary"}
                onClick={() => setTab(t.id)}
              />
            ))}
          </HStack>

          {tab === "tax" && (
            <Grid columns={{ minWidth: 320, max: 2 }} gap={4} align="start">
              <Card padding={4}>
                <VStack gap={4}>
                  <Heading level={3} >Income tax inputs</Heading>
                  <NumberInput label="Annual income" value={taxInput.annualIncome} onChange={(v) => setTaxInput({ ...taxInput, annualIncome: v ?? 0 })} min={0} step={10000} />
                  <HStack gap={2} wrap="wrap">
                    <Button label="New regime" size="sm" variant={taxInput.regime === "new" ? "primary" : "secondary"} onClick={() => setTaxInput({ ...taxInput, regime: "new" })} />
                    <Button label="Old regime" size="sm" variant={taxInput.regime === "old" ? "primary" : "secondary"} onClick={() => setTaxInput({ ...taxInput, regime: "old" })} />
                  </HStack>
                  <NumberInput label="Standard deduction" value={taxInput.standardDeduction ?? 0} onChange={(v) => setTaxInput({ ...taxInput, standardDeduction: v ?? 0 })} min={0} step={5000} />
                  <NumberInput label="80C deductions" value={taxInput.deductions80C ?? 0} onChange={(v) => setTaxInput({ ...taxInput, deductions80C: v ?? 0 })} min={0} step={5000} />
                  <NumberInput label="80D (health insurance)" value={taxInput.deductions80D ?? 0} onChange={(v) => setTaxInput({ ...taxInput, deductions80D: v ?? 0 })} min={0} step={1000} />
                  <NumberInput label="NPS 80CCD(1B)" value={taxInput.nps80CCD1B ?? 0} onChange={(v) => setTaxInput({ ...taxInput, nps80CCD1B: v ?? 0 })} min={0} step={1000} />
                  <NumberInput label="HRA exempt" value={taxInput.hraExempt ?? 0} onChange={(v) => setTaxInput({ ...taxInput, hraExempt: v ?? 0 })} min={0} step={5000} />
                </VStack>
              </Card>
              <Card padding={4}>
                <VStack gap={4}>
                  <Heading level={3} >Result</Heading>
                  <Grid columns={{ minWidth: 140, max: 2 }} gap={3}>
                    <Metric label="Gross income" value={inr(taxResult.grossIncome)} />
                    <Metric label="Taxable income" value={inr(taxResult.taxableIncome)} />
                    <Metric label="Total tax" value={inr(taxResult.totalTax)} tone="accent" />
                    <Metric label="Take-home" value={inr(Math.max(0, taxResult.grossIncome - taxResult.totalTax))} />
                  </Grid>
                  <Divider />
                  <VStack gap={2}>
                    <Text type="label">Slab breakdown</Text>
                    {taxResult.slabs.map((s) => (
                      <HStack key={s.label} gap={2} hAlign="between">
                        <Text type="supporting" color="secondary">{s.label}</Text>
                        <Text type="supporting">{inr(s.tax)}</Text>
                      </HStack>
                    ))}
                    <HStack gap={2} hAlign="between"><Text type="supporting" color="secondary">Cess</Text><Text type="supporting">{inr(taxResult.cess)}</Text></HStack>
                    <HStack gap={2} hAlign="between"><Text type="supporting" color="secondary">Surcharge</Text><Text type="supporting">{inr(taxResult.surcharge)}</Text></HStack>
                  </VStack>
                </VStack>
              </Card>
            </Grid>
          )}

          {tab === "sip" && (
            <Grid columns={{ minWidth: 320, max: 2 }} gap={4} align="start">
              <Card padding={4}>
                <VStack gap={4}>
                  <Heading level={3} >SIP inputs</Heading>
                  <NumberInput label="Monthly investment" value={sipInput.monthlyInvestment} onChange={(v) => setSipInput({ ...sipInput, monthlyInvestment: v ?? 0 })} min={0} step={1000} />
                  <NumberInput label="Expected annual return (%)" value={sipInput.annualReturnPct} onChange={(v) => setSipInput({ ...sipInput, annualReturnPct: v ?? 0 })} min={0} step={0.5} />
                  <NumberInput label="Years" value={sipInput.years} onChange={(v) => setSipInput({ ...sipInput, years: v ?? 1 })} min={1} step={1} />
                  <NumberInput label="Annual step-up (%)" value={sipInput.stepUpPctPerYear ?? 0} onChange={(v) => setSipInput({ ...sipInput, stepUpPctPerYear: v ?? 0 })} min={0} step={0.5} />
                  <NumberInput label="Lump sum (optional)" value={sipInput.lumpSum ?? 0} onChange={(v) => setSipInput({ ...sipInput, lumpSum: v ?? 0 })} min={0} step={10000} />
                  <Slider label="Time horizon (years)" min={1} max={40} value={sipInput.years} onChange={(v: number | [number, number]) => setSipInput({ ...sipInput, years: typeof v === 'number' ? v : v[0] })} />
                </VStack>
              </Card>
              <Card padding={4}>
                <VStack gap={4}>
                  <Heading level={3} >Projection</Heading>
                  <Grid columns={{ minWidth: 140, max: 3 }} gap={3}>
                    <Metric label="Invested" value={inr(sipResult.totalInvested)} />
                    <Metric label="Value" value={inr(sipResult.maturityValue)} tone="accent" />
                    <Metric label="Gains" value={inr(sipResult.totalGains)} />
                  </Grid>
                  <VStack gap={0} maxWidth="100%">
                    <ResponsiveContainer width="100%" aspect={2}>
                      <LineChart data={sipResult.schedule}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-subtle)" />
                        <XAxis dataKey="year" />
                        <YAxis tickFormatter={(v) => inr(v)} />
                        <Tooltip formatter={(v) => inr(Number(v ?? 0))} />
                        <Line type="monotone" dataKey="invested" stroke="var(--color-text-secondary)" dot={false} name="Invested" />
                        <Line type="monotone" dataKey="value" stroke="var(--color-accent-solid)" dot={false} name="Value" />
                      </LineChart>
                    </ResponsiveContainer>
                  </VStack>
                </VStack>
              </Card>
            </Grid>
          )}

          {tab === "loan" && (
            <Grid columns={{ minWidth: 320, max: 2 }} gap={4} align="start">
              <Card padding={4}>
                <VStack gap={4}>
                  <Heading level={3} >Loan inputs</Heading>
                  <NumberInput label="Principal" value={loanInput.principal} onChange={(v) => setLoanInput({ ...loanInput, principal: v ?? 0 })} min={0} step={10000} />
                  <NumberInput label="Annual interest rate (%)" value={loanInput.annualRatePct} onChange={(v) => setLoanInput({ ...loanInput, annualRatePct: v ?? 0 })} min={0} step={0.1} />
                  <NumberInput label="Tenure (years)" value={loanInput.years} onChange={(v) => setLoanInput({ ...loanInput, years: v ?? 1 })} min={1} step={1} />
                  <Slider label="Tenure (years)" min={1} max={30} value={loanInput.years} onChange={(v: number | [number, number]) => setLoanInput({ ...loanInput, years: typeof v === 'number' ? v : v[0] })} />
                </VStack>
              </Card>
              <Card padding={4}>
                <VStack gap={4}>
                  <Heading level={3} >Amortization snapshot</Heading>
                  <Grid columns={{ minWidth: 140, max: 3 }} gap={3}>
                    <Metric label="EMI" value={inr(loanResult.emi)} tone="accent" />
                    <Metric label="Total interest" value={inr(loanResult.totalInterest)} />
                    <Metric label="Total payment" value={inr(loanResult.totalPayment)} />
                  </Grid>
                  <VStack gap={0} maxWidth="100%">
                    <ResponsiveContainer width="100%" aspect={2}>
                      <LineChart data={loanResult.schedule.filter((_, i) => i % 6 === 0 || i === loanResult.schedule.length - 1)}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-subtle)" />
                        <XAxis dataKey="month" />
                        <YAxis tickFormatter={(v) => inr(v)} />
                        <Tooltip formatter={(v) => inr(Number(v ?? 0))} />
                        <Line type="monotone" dataKey="balance" stroke="var(--color-accent-solid)" dot={false} name="Balance" />
                      </LineChart>
                    </ResponsiveContainer>
                  </VStack>
                </VStack>
              </Card>
            </Grid>
          )}

          {tab === "retirement" && (
            <Grid columns={{ minWidth: 320, max: 2 }} gap={4} align="start">
              <Card padding={4}>
                <VStack gap={4}>
                  <Heading level={3} >Retirement inputs</Heading>
                  <NumberInput label="Current age" value={retInput.currentAge} onChange={(v) => setRetInput({ ...retInput, currentAge: v ?? 0 })} min={18} step={1} />
                  <NumberInput label="Retirement age" value={retInput.retirementAge} onChange={(v) => setRetInput({ ...retInput, retirementAge: v ?? 0 })} min={retInput.currentAge + 1} step={1} />
                  <NumberInput label="Monthly expense (today)" value={retInput.monthlyExpenseToday} onChange={(v) => setRetInput({ ...retInput, monthlyExpenseToday: v ?? 0 })} min={0} step={1000} />
                  <NumberInput label="Inflation (%)" value={retInput.inflationPct} onChange={(v) => setRetInput({ ...retInput, inflationPct: v ?? 0 })} min={0} step={0.25} />
                  <NumberInput label="Pre-retirement return (%)" value={retInput.preRetirementReturnPct} onChange={(v) => setRetInput({ ...retInput, preRetirementReturnPct: v ?? 0 })} min={0} step={0.25} />
                  <NumberInput label="Post-retirement return (%)" value={retInput.postRetirementReturnPct} onChange={(v) => setRetInput({ ...retInput, postRetirementReturnPct: v ?? 0 })} min={0} step={0.25} />
                  <NumberInput label="Current corpus" value={retInput.currentCorpus} onChange={(v) => setRetInput({ ...retInput, currentCorpus: v ?? 0 })} min={0} step={10000} />
                  <NumberInput label="Monthly SIP" value={retInput.monthlySip} onChange={(v) => setRetInput({ ...retInput, monthlySip: v ?? 0 })} min={0} step={1000} />
                  <NumberInput label="Life expectancy" value={retInput.lifeExpectancy} onChange={(v) => setRetInput({ ...retInput, lifeExpectancy: v ?? 0 })} min={retInput.retirementAge + 1} step={1} />
                </VStack>
              </Card>
              <Card padding={4}>
                <VStack gap={4}>
                  <Heading level={3} >Readiness</Heading>
                  <Grid columns={{ minWidth: 140, max: 2 }} gap={3}>
                    <Metric label="Corpus needed" value={inr(retResult.requiredCorpus)} tone="accent" />
                    <Metric label="Projected corpus" value={inr(retResult.projectedCorpus)} />
                    <Metric label="Gap (if any)" value={inr(retResult.gap)} tone={retResult.gap <= 0 ? "primary" : "accent"} />
                    <Metric label="Required monthly SIP" value={inr(Math.round(retResult.requiredMonthlySip))} />
                  </Grid>
                  <VStack gap={0} maxWidth="100%">
                    <ResponsiveContainer width="100%" aspect={2}>
                      <LineChart data={retResult.projection}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-subtle)" />
                        <XAxis dataKey="age" />
                        <YAxis tickFormatter={(v) => inr(v)} />
                        <Tooltip formatter={(v) => inr(Number(v ?? 0))} />
                        <Line type="monotone" dataKey="corpus" stroke="var(--color-accent-solid)" dot={false} name="Corpus" />
                      </LineChart>
                    </ResponsiveContainer>
                  </VStack>
                </VStack>
              </Card>
            </Grid>
          )}

          {tab === "budget" && (
            <Grid columns={{ minWidth: 320, max: 2 }} gap={4} align="start">
              <Card padding={4}>
                <VStack gap={4}>
                  <Heading level={3}>Monthly budget</Heading>
                  {budgetItems.map((item, idx) => (
                    <HStack key={item.id} gap={2} vAlign="end" wrap="wrap">
                      <VStack gap={1}>
                        <Text type="supporting" color="secondary">{item.category} ({item.type})</Text>
                      </VStack>
                      <NumberInput
                        label={item.category}
                        value={item.amount}
                        onChange={(v) => {
                          const next = [...budgetItems];
                          next[idx] = { ...item, amount: v ?? 0 };
                          setBudgetItems(next);
                        }}
                        min={0}
                        step={500}
                      />
                    </HStack>
                  ))}
                </VStack>
              </Card>
              <Card padding={4}>
                <VStack gap={4}>
                  <Heading level={3}>Summary</Heading>
                  <Grid columns={{ minWidth: 140, max: 3 }} gap={3}>
                    <Metric label="Income" value={inr(budgetResult.totalIncome)} />
                    <Metric label="Expense" value={inr(budgetResult.totalExpense)} />
                    <Metric label="Savings" value={inr(budgetResult.savings)} tone="accent" />
                  </Grid>
                  <Text type="supporting" color="secondary">Savings rate: {pct(budgetResult.savingsRate)}</Text>
                  <VStack gap={0} maxWidth="100%">
                    <ResponsiveContainer width="100%" aspect={2}>
                      <BarChart data={budgetResult.byCategory}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-subtle)" />
                        <XAxis dataKey="category" hide />
                        <YAxis tickFormatter={(v) => inr(v)} />
                        <Tooltip formatter={(v) => inr(Number(v ?? 0))} />
                        <Bar dataKey="amount" fill="var(--color-accent-solid)" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </VStack>
                </VStack>
              </Card>
            </Grid>
          )}
        </VStack>
      </Section>

      <Section padding={4}>
        <Card padding={4}>
          <VStack gap={2}>
            <Text type="supporting" color="secondary">TRANSPARENCY</Text>
            <Heading level={2} >Assumptions & disclaimer</Heading>
            <Text type="body" color="secondary">
              ArthSutra provides simplified estimates for India (INR, en-IN). Tax rules reflect FY 2024–25 style slabs as coded in this project and may not cover every surcharge/cess edge case or personal situation. Investment, loan, and retirement projections are mathematical models with user-supplied assumptions (returns, inflation) and do not guarantee outcomes. Not financial, tax, or legal advice.
            </Text>
          </VStack>
        </Card>
      </Section>
    </VStack>
  );
}
