import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Brain, TrendingUp, Lightbulb, AlertTriangle, Target } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { useAuth } from '@/contexts/AuthContext';
import { useTransactions } from '@/contexts/TransactionContext';
import {
  calculateRiskScore, getRiskLevel, getCategoryBreakdown,
  generateBudgetSuggestions, predictNextMonthExpense, getMonthlyTrend,
} from '@/lib/mockData';
import RiskMeter from '@/components/RiskMeter';

const fadeUp = (i: number) => ({
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.4 } },
});

export default function AIInsights() {
  const { user } = useAuth();
  const { transactions } = useTransactions();
  const budget = user?.monthlyBudget || 3500;

  const riskScore = useMemo(() => calculateRiskScore(transactions, budget), [transactions, budget]);
  const riskLevel = getRiskLevel(riskScore);
  const suggestions = useMemo(() => generateBudgetSuggestions(transactions, budget), [transactions, budget]);
  const predicted = useMemo(() => predictNextMonthExpense(transactions), [transactions]);
  const categoryData = useMemo(() => getCategoryBreakdown(transactions).slice(0, 6), [transactions]);
  const trend = useMemo(() => getMonthlyTrend(transactions), [transactions]);

  const alerts: string[] = [];
  if (riskLevel === 'High') alerts.push('⚠️ High-risk spending behavior detected. Immediate budget review recommended.');
  if (predicted > budget) alerts.push(`⚠️ Predicted next month expense ($${predicted.toLocaleString()}) exceeds your budget ($${budget.toLocaleString()}).`);
  const avgMonthly = trend.length ? trend.reduce((s, m) => s + m.expense, 0) / trend.length : 0;
  const lastMonth = trend[trend.length - 1]?.expense || 0;
  if (lastMonth > avgMonthly * 1.15) alerts.push('⚠️ Last month spending was 15%+ above your average.');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">AI Insights</h1>
        <p className="mt-1 text-sm text-muted-foreground">Behavioral analysis powered by machine learning</p>
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
          {alerts.map((a, i) => (
            <div key={i} className="flex items-center gap-3 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {a}
            </div>
          ))}
        </motion.div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Risk */}
        <motion.div variants={fadeUp(0)} initial="hidden" animate="visible">
          <RiskMeter score={riskScore} />
        </motion.div>

        {/* Predicted expense */}
        <motion.div variants={fadeUp(1)} initial="hidden" animate="visible" className="glass gradient-border rounded-2xl p-6">
          <div className="mb-4 flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <TrendingUp className="h-4 w-4 text-primary" />
            Next Month Prediction
          </div>
          <p className="text-4xl font-extrabold text-foreground">${predicted.toLocaleString()}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Based on linear regression of your spending history
          </p>
          <div className="mt-4 flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" />
            <span className="text-sm">Budget: <span className="font-semibold text-foreground">${budget.toLocaleString()}</span></span>
          </div>
        </motion.div>

        {/* Overspending analysis */}
        <motion.div variants={fadeUp(2)} initial="hidden" animate="visible" className="glass gradient-border rounded-2xl p-6">
          <div className="mb-4 flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Brain className="h-4 w-4 text-primary" />
            Behavior Classification
          </div>
          <p className="mb-1 text-lg font-bold">
            {riskLevel === 'Low' ? '✅ Conservative Spender' : riskLevel === 'Medium' ? '⚡ Moderate Spender' : '🔥 Aggressive Spender'}
          </p>
          <p className="text-sm text-muted-foreground">
            {riskLevel === 'Low'
              ? 'Your spending patterns indicate disciplined financial behavior with consistent savings habits.'
              : riskLevel === 'Medium'
                ? 'You show balanced spending with occasional overspending in specific categories.'
                : 'Multiple high-frequency spending patterns detected. Budget optimization strongly recommended.'}
          </p>
        </motion.div>
      </div>

      {/* Category analysis chart */}
      <motion.div variants={fadeUp(3)} initial="hidden" animate="visible" className="glass gradient-border rounded-2xl p-6">
        <h3 className="mb-4 text-sm font-medium text-muted-foreground">Category Analysis</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={categoryData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 16%)" />
            <XAxis dataKey="name" tick={{ fill: 'hsl(215, 12%, 55%)', fontSize: 11 }} angle={-20} textAnchor="end" height={60} />
            <YAxis tick={{ fill: 'hsl(215, 12%, 55%)', fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(220, 18%, 10%)',
                border: '1px solid hsl(220, 14%, 20%)',
                borderRadius: '8px',
                color: 'hsl(210, 20%, 95%)',
              }}
            />
            <Bar dataKey="value" fill="hsl(174, 72%, 50%)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Suggestions */}
      <motion.div variants={fadeUp(4)} initial="hidden" animate="visible" className="glass gradient-border rounded-2xl p-6">
        <div className="mb-4 flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Lightbulb className="h-4 w-4 text-warning" />
          AI Budget Recommendations
        </div>
        <div className="space-y-3">
          {suggestions.map((s, i) => (
            <div key={i} className="flex items-start gap-3 rounded-lg bg-secondary/50 p-3">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">
                {i + 1}
              </span>
              <p className="text-sm text-foreground">{s}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
