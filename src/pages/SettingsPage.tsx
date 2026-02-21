import { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function SettingsPage() {
  const { user, updateBudget } = useAuth();
  const [budget, setBudget] = useState(String(user?.monthlyBudget || 3500));
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateBudget(Number(budget));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const inputClasses = "w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary";

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage your account preferences</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass gradient-border rounded-2xl p-6"
      >
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
            <User className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="font-semibold">{user?.name}</p>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Monthly Budget ($)</label>
            <input
              type="number"
              value={budget}
              onChange={e => setBudget(e.target.value)}
              min="100"
              required
              className={inputClasses}
            />
            <p className="mt-1 text-xs text-muted-foreground">
              This is used by the AI to calculate your risk score and generate recommendations.
            </p>
          </div>

          <button
            type="submit"
            className="flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Save className="h-4 w-4" />
            Save Changes
          </button>

          {saved && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-sm text-success"
            >
              ✓ Settings saved successfully
            </motion.p>
          )}
        </form>
      </motion.div>
    </div>
  );
}
