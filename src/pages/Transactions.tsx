import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Download, Search } from 'lucide-react';
import { useTransactions } from '@/contexts/TransactionContext';
import { CATEGORIES, type Transaction } from '@/lib/mockData';

export default function Transactions() {
  const { transactions, addTransaction, deleteTransaction } = useTransactions();
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');

  // Form state
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');

  const filtered = transactions.filter(t => {
    if (filterType !== 'all' && t.type !== filterType) return false;
    if (search && !t.category.toLowerCase().includes(search.toLowerCase()) && !t.note.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addTransaction({ amount: Number(amount), category, type, date, note });
    setAmount(''); setNote(''); setShowForm(false);
  };

  const exportCSV = () => {
    const headers = 'Date,Category,Type,Amount,Note\n';
    const rows = transactions.map(t => `${t.date},${t.category},${t.type},${t.amount},"${t.note}"`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'transactions.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  const inputClasses = "w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Transactions</h1>
          <p className="mt-1 text-sm text-muted-foreground">{transactions.length} total transactions</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            <Download className="h-4 w-4" /> Export
          </button>
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90">
            <Plus className="h-4 w-4" /> Add
          </button>
        </div>
      </div>

      {/* Add form */}
      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleAdd}
            className="glass gradient-border overflow-hidden rounded-2xl p-6"
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <input type="number" placeholder="Amount" value={amount} onChange={e => setAmount(e.target.value)} required min="0.01" step="0.01" className={inputClasses} />
              <select value={category} onChange={e => setCategory(e.target.value)} className={inputClasses}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={type} onChange={e => setType(e.target.value as 'income' | 'expense')} className={inputClasses}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} className={inputClasses} />
              <input type="text" placeholder="Note (optional)" value={note} onChange={e => setNote(e.target.value)} maxLength={100} className={inputClasses} />
            </div>
            <button type="submit" className="mt-4 rounded-lg bg-primary px-6 py-2 text-sm font-semibold text-primary-foreground">
              Save Transaction
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full rounded-lg border border-border bg-secondary py-2 pl-9 pr-3 text-sm text-foreground outline-none focus:border-primary"
          />
        </div>
        {(['all', 'income', 'expense'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilterType(f)}
            className={`rounded-lg px-3 py-2 text-sm font-medium capitalize transition-colors ${filterType === f ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="glass gradient-border overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Note</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 30).map(t => (
                <tr key={t.id} className="border-b border-border/50 transition-colors hover:bg-secondary/50">
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{t.date}</td>
                  <td className="px-4 py-3">{t.category}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${t.type === 'income' ? 'bg-success/20 text-success' : 'bg-destructive/20 text-destructive'}`}>
                      {t.type}
                    </span>
                  </td>
                  <td className={`px-4 py-3 text-right font-semibold ${t.type === 'income' ? 'text-success' : 'text-foreground'}`}>
                    {t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{t.note || '—'}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => deleteTransaction(t.id)} className="text-muted-foreground transition-colors hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
