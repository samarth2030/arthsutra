export interface BudgetItem {
  id: string;
  name: string;
  amount: number;
  type: "income" | "expense";
  category: string;
}

export interface BudgetResult {
  totalIncome: number;
  totalExpense: number;
  savings: number;
  savingsRate: number;
  byCategory: { category: string; amount: number; type: "income" | "expense" }[];
  expenseShare: { category: string; amount: number; share: number }[];
}

export function calculateBudget(items: BudgetItem[]): BudgetResult {
  const valid = items.filter((i) => i.name.trim() && Number.isFinite(i.amount));
  const totalIncome = valid.filter((i) => i.type === "income").reduce((s, i) => s + Math.max(0, i.amount), 0);
  const totalExpense = valid.filter((i) => i.type === "expense").reduce((s, i) => s + Math.max(0, i.amount), 0);
  const savings = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? (savings / totalIncome) * 100 : 0;

  const catMap = new Map<string, { category: string; amount: number; type: "income" | "expense" }>();
  for (const item of valid) {
    const key = `${item.type}:${item.category || "Other"}`;
    const prev = catMap.get(key) || { category: item.category || "Other", amount: 0, type: item.type };
    prev.amount += Math.max(0, item.amount);
    catMap.set(key, prev);
  }
  const byCategory = Array.from(catMap.values()).sort((a, b) => b.amount - a.amount);
  const expenseShare = byCategory
    .filter((c) => c.type === "expense")
    .map((c) => ({ category: c.category, amount: c.amount, share: totalExpense > 0 ? (c.amount / totalExpense) * 100 : 0 }));

  return { totalIncome, totalExpense, savings, savingsRate, byCategory, expenseShare };
}

export const DEFAULT_BUDGET: BudgetItem[] = [
  { id: "i1", name: "Salary (in-hand)", amount: 120000, type: "income", category: "Salary" },
  { id: "i2", name: "Freelance / other", amount: 10000, type: "income", category: "Other income" },
  { id: "e1", name: "Rent / home loan EMI", amount: 35000, type: "expense", category: "Housing" },
  { id: "e2", name: "Groceries & essentials", amount: 15000, type: "expense", category: "Essentials" },
  { id: "e3", name: "Transport", amount: 6000, type: "expense", category: "Transport" },
  { id: "e4", name: "Utilities & subscriptions", amount: 5000, type: "expense", category: "Utilities" },
  { id: "e5", name: "SIP / investments", amount: 25000, type: "expense", category: "Investing" },
  { id: "e6", name: "Insurance", amount: 4000, type: "expense", category: "Protection" },
  { id: "e7", name: "Lifestyle", amount: 12000, type: "expense", category: "Lifestyle" },
];
