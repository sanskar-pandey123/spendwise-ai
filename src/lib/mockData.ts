// Mock transaction data and AI simulation utilities

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  type: 'income' | 'expense';
  date: string;
  note: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  riskScore: number;
  monthlyBudget: number;
}

export const CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Bills & Utilities',
  'Healthcare',
  'Education',
  'Travel',
  'Groceries',
  'Subscriptions',
  'Income',
  'Freelance',
  'Other',
] as const;

export const EXPENSE_CATEGORIES = CATEGORIES.filter(c => c !== 'Income' && c !== 'Freelance');

const randomId = () => Math.random().toString(36).substring(2, 10);

function randomDate(monthsBack: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() - Math.floor(Math.random() * monthsBack));
  d.setDate(Math.floor(Math.random() * 28) + 1);
  return d.toISOString().split('T')[0];
}

export function generateMockTransactions(count = 60): Transaction[] {
  const txns: Transaction[] = [];
  for (let i = 0; i < count; i++) {
    const isIncome = Math.random() < 0.2;
    txns.push({
      id: randomId(),
      amount: isIncome
        ? Math.floor(Math.random() * 4000) + 1000
        : Math.floor(Math.random() * 300) + 10,
      category: isIncome
        ? (Math.random() < 0.5 ? 'Income' : 'Freelance')
        : EXPENSE_CATEGORIES[Math.floor(Math.random() * EXPENSE_CATEGORIES.length)],
      type: isIncome ? 'income' : 'expense',
      date: randomDate(6),
      note: isIncome ? 'Monthly payment' : '',
    });
  }
  return txns.sort((a, b) => b.date.localeCompare(a.date));
}

// AI simulation functions
export function calculateRiskScore(transactions: Transaction[], budget: number): number {
  const expenses = transactions.filter(t => t.type === 'expense');
  if (expenses.length === 0) return 0;
  const totalExpense = expenses.reduce((s, t) => s + t.amount, 0);
  const avgMonthly = totalExpense / 6;
  const ratio = avgMonthly / budget;
  return Math.min(100, Math.round(ratio * 80 + Math.random() * 10));
}

export function getRiskLevel(score: number): 'Low' | 'Medium' | 'High' {
  if (score < 40) return 'Low';
  if (score < 70) return 'Medium';
  return 'High';
}

export function getCategoryBreakdown(transactions: Transaction[]) {
  const expenses = transactions.filter(t => t.type === 'expense');
  const map: Record<string, number> = {};
  expenses.forEach(t => {
    map[t.category] = (map[t.category] || 0) + t.amount;
  });
  return Object.entries(map)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export function getMonthlyTrend(transactions: Transaction[]) {
  const map: Record<string, { income: number; expense: number }> = {};
  transactions.forEach(t => {
    const month = t.date.substring(0, 7);
    if (!map[month]) map[month] = { income: 0, expense: 0 };
    if (t.type === 'income') map[month].income += t.amount;
    else map[month].expense += t.amount;
  });
  return Object.entries(map)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, data]) => ({ month, ...data }));
}

export function generateBudgetSuggestions(transactions: Transaction[], budget: number): string[] {
  const breakdown = getCategoryBreakdown(transactions);
  const suggestions: string[] = [];
  const totalExpense = breakdown.reduce((s, c) => s + c.value, 0);

  if (totalExpense > budget * 6) {
    suggestions.push(`Your total spending exceeds your budget by ${Math.round(((totalExpense / 6) - budget) / budget * 100)}%. Consider reducing discretionary spending.`);
  }

  const top = breakdown[0];
  if (top) {
    suggestions.push(`"${top.name}" is your largest expense category at $${top.value.toLocaleString()}. Look for ways to optimize here.`);
  }

  suggestions.push('Set up automatic savings of 20% of your income before spending.');
  suggestions.push('Review subscriptions monthly — cancel unused services.');
  suggestions.push('Use the 50/30/20 rule: 50% needs, 30% wants, 20% savings.');

  return suggestions;
}

export function predictNextMonthExpense(transactions: Transaction[]): number {
  const trend = getMonthlyTrend(transactions);
  if (trend.length < 2) return 0;
  const recent = trend.slice(-3);
  const avg = recent.reduce((s, m) => s + m.expense, 0) / recent.length;
  // Simple trend: slight increase prediction
  return Math.round(avg * 1.05);
}

export const mockUser: User = {
  id: '1',
  name: 'Alex Morgan',
  email: 'alex@spendsense.ai',
  riskScore: 58,
  monthlyBudget: 3500,
};
