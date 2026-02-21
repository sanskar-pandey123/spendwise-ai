import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { DollarSign, TrendingDown, TrendingUp, CreditCard } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import { useAuth } from '@/contexts/AuthContext';
import { useTransactions } from '@/contexts/TransactionContext';
import {
  calculateRiskScore, getCategoryBreakdown, getMonthlyTrend,
} from '@/lib/mockData';
import RiskMeter from '@/components/RiskMeter';

const PIE_COLORS = [
  'hsl(174, 72%, 50%)', 'hsl(190, 80%, 45%)', 'hsl(152, 60%, 48%)',
  'hsl(38, 92%, 55%)', 'hsl(280, 60%, 55%)', 'hsl(0, 72%, 55%)',
  'hsl(220, 60%, 55%)', 'hsl(320, 60%, 55%)',
];

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.4 },
  }),
};

export default function Dashboard() {
  const { user } = useAuth();
  const { transactions } = useTransactions();

  const stats = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'expense');
    const income = transactions.filter(t => t.type === 'income');
    const totalExpense = expenses.reduce((s, t) => s + t.amount, 0);
    const totalIncome = income.reduce((s, t) => s + t.amount, 0);
    return {
      totalExpense,
      totalIncome,
      balance: totalIncome - totalExpense,
      txCount: transactions.length,
    };
  }, [transactions]);

  const riskScore = useMemo(
    () => calculateRiskScore(transactions, user?.monthlyBudget || 3500),
    [transactions, user],
  );
  const categoryData = useMemo(() => getCategoryBreakdown(transactions), [transactions]);
  const trendData = useMemo(() => getMonthlyTrend(transactions), [transactions]);

  const summaryCards = [
    { label: 'Total Income', value: stats.totalIncome, icon: TrendingUp, prefix: '$' },
    { label: 'Total Expenses', value: stats.totalExpense, icon: TrendingDown, prefix: '$' },
    { label: 'Balance', value: stats.balance, icon: DollarSign, prefix: '$' },
    { label: 'Transactions', value: stats.txCount, icon: CreditCard, prefix: '' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="mt-1 text-sm text-muted-foreground">Here's your financial overview</p>
      </div>

      {/* Summary cards */}
      <motion.div
        initial="hidden"
        animate="visible"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {summaryCards.map((card, i) => (
          <motion.div key={card.label} custom={i} variants={cardVariants} className="glass gradient-border rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{card.label}</span>
              <card.icon className="h-4 w-4 text-primary" />
            </div>
            <p className="text-2xl font-bold">
              {card.prefix}{card.value.toLocaleString()}
            </p>
          </motion.div>
        ))}
      </motion.div>

      {/* Charts row */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Spending trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass gradient-border rounded-2xl p-6 lg:col-span-2"
        >
          <h3 className="mb-4 text-sm font-medium text-muted-foreground">Monthly Trend</h3>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(152, 60%, 48%)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(152, 60%, 48%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(174, 72%, 50%)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(174, 72%, 50%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 16%)" />
              <XAxis dataKey="month" tick={{ fill: 'hsl(215, 12%, 55%)', fontSize: 12 }} />
              <YAxis tick={{ fill: 'hsl(215, 12%, 55%)', fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(220, 18%, 10%)',
                  border: '1px solid hsl(220, 14%, 20%)',
                  borderRadius: '8px',
                  color: 'hsl(210, 20%, 95%)',
                }}
              />
              <Area type="monotone" dataKey="income" stroke="hsl(152, 60%, 48%)" fill="url(#incomeGrad)" strokeWidth={2} />
              <Area type="monotone" dataKey="expense" stroke="hsl(174, 72%, 50%)" fill="url(#expenseGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Risk meter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <RiskMeter score={riskScore} />
        </motion.div>
      </div>

      {/* Category breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="glass gradient-border rounded-2xl p-6"
      >
        <h3 className="mb-4 text-sm font-medium text-muted-foreground">Spending by Category</h3>
        <div className="flex flex-col items-center gap-6 md:flex-row">
          <ResponsiveContainer width={220} height={220}>
            <PieChart>
              <Pie
                data={categoryData.slice(0, 8)}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={90}
                dataKey="value"
                paddingAngle={3}
                stroke="none"
              >
                {categoryData.slice(0, 8).map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="grid flex-1 grid-cols-2 gap-3">
            {categoryData.slice(0, 8).map((cat, i) => (
              <div key={cat.name} className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                <div>
                  <p className="text-xs text-muted-foreground">{cat.name}</p>
                  <p className="text-sm font-semibold">${cat.value.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
