import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Wallet,
} from 'lucide-react';
import {
  CATEGORY_COLORS,
  EXPENSE_CATEGORIES,
  Expense,
  formatINR,
  getCurrentMonthPrefix,
} from '../types/expense';

interface BudgetViewProps {
  expenses: Expense[];
  monthlyBudget: number;
  onUpdateBudget: (newBudget: number) => void;
}

const PRESET_BUDGETS = [5000, 10000, 15000, 25000];

export const BudgetView: React.FC<BudgetViewProps> = ({
  expenses,
  monthlyBudget,
  onUpdateBudget,
}) => {
  const [budgetInput, setBudgetInput] = useState(String(monthlyBudget));
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const currentMonthPrefix = getCurrentMonthPrefix();
  const currentMonthLabel = useMemo(() => {
    const now = new Date();
    return now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  }, []);

  const currentMonthExpenses = useMemo(
    () => expenses.filter((e) => e.date.startsWith(currentMonthPrefix)),
    [expenses, currentMonthPrefix]
  );

  const amountSpent = useMemo(
    () => currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0),
    [currentMonthExpenses]
  );

  const remainingAmount = monthlyBudget - amountSpent;
  const utilizationPct =
    monthlyBudget > 0 ? Math.round((amountSpent / monthlyBudget) * 100) : 0;
  const isExceeded = remainingAmount < 0;
  const isWarning = !isExceeded && utilizationPct >= 80;

  const categoryTotals = useMemo(() => {
    const map = new Map<string, number>();
    for (const exp of currentMonthExpenses) {
      map.set(exp.category, (map.get(exp.category) || 0) + exp.amount);
    }
    return EXPENSE_CATEGORIES.map((cat) => ({
      category: cat,
      amount: map.get(cat) || 0,
      color: CATEGORY_COLORS[cat],
    }))
      .filter((c) => c.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [currentMonthExpenses]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(budgetInput);

    if (!budgetInput.trim()) {
      setError('Please enter a monthly budget amount.');
      setSavedNotice(null);
      return;
    }
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setError('Monthly budget must be greater than ₹0.');
      setSavedNotice(null);
      return;
    }
    if (parsed > 100000000) {
      setError('Budget cannot exceed ₹10,00,00,000.');
      setSavedNotice(null);
      return;
    }

    const rounded = Math.round(parsed * 100) / 100;
    onUpdateBudget(rounded);
    setError(null);
    setSavedNotice(`Monthly budget updated to ${formatINR(rounded)}.`);
  };

  const applyPreset = (amount: number) => {
    setBudgetInput(String(amount));
    setError(null);
  };

  const barColor = isExceeded
    ? 'bg-[#EF4444]'
    : isWarning
      ? 'bg-[#F59E0B]'
      : 'bg-[#39FF14]';

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-mono text-[#39FF14] mb-1">{currentMonthLabel}</p>
        <h1 className="font-mono text-2xl font-bold text-[#E6EFEA] tracking-tight">
          Monthly Budget
        </h1>
        <p className="text-sm text-[#8D9B93] mt-1">
          Configure your monthly spending cap and monitor budget utilization in real time.
        </p>
      </div>

      {/* Warning Banners */}
      {isExceeded && (
        <div
          role="alert"
          className="rounded-xl border border-[#EF4444]/55 bg-[#EF4444]/10 px-5 py-4 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-[#F87171] shrink-0 mt-0.5" />
          <div>
            <p className="font-mono text-sm font-semibold text-[#FCA5A5]">
              Budget Warning: Spending Limit Exceeded
            </p>
            <p className="text-xs text-[#FECACA]/85 mt-1 leading-relaxed">
              You have spent {formatINR(amountSpent)}, which exceeds your monthly budget of{' '}
              {formatINR(monthlyBudget)} by {formatINR(Math.abs(remainingAmount))}.
            </p>
          </div>
        </div>
      )}

      {isWarning && (
        <div
          role="alert"
          className="rounded-xl border border-[#F59E0B]/50 bg-[#F59E0B]/10 px-5 py-4 flex items-start gap-3"
        >
          <ShieldAlert className="w-5 h-5 text-[#FBBF24] shrink-0 mt-0.5" />
          <div>
            <p className="font-mono text-sm font-semibold text-[#FDE68A]">
              Approaching Monthly Limit ({utilizationPct}% Used)
            </p>
            <p className="text-xs text-[#FDE68A]/80 mt-1">
              Only {formatINR(remainingAmount)} remains for {currentMonthLabel}.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Budget Editor Form */}
        <section className="lg:col-span-5 terminal-panel rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <Wallet className="w-5 h-5 text-[#39FF14]" />
            <h2 className="font-mono text-base font-semibold text-[#E6EFEA]">
              Set Monthly Budget
            </h2>
          </div>

          {savedNotice && (
            <div
              role="status"
              className="rounded-lg border border-[#39FF14]/45 bg-[#39FF14]/10 px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#E6EFEA]"
            >
              <CheckCircle2 className="w-4 h-4 text-[#39FF14] shrink-0" />
              <span>{savedNotice}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="monthly-budget-input"
                className="block text-xs font-mono text-[#A3B3AA] mb-1.5"
              >
                Budget Amount (₹ INR)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-[#39FF14]">
                  ₹
                </span>
                <input
                  id="monthly-budget-input"
                  type="number"
                  step="100"
                  min="1"
                  value={budgetInput}
                  onChange={(e) => setBudgetInput(e.target.value)}
                  className="w-full rounded-lg bg-[#050807] border border-[#39FF14]/25 pl-8 pr-3.5 py-2.5 font-mono text-base text-[#E6EFEA] tabular-nums focus:outline-none focus:border-[#39FF14] focus:ring-1 focus:ring-[#39FF14]/50"
                />
              </div>
              {error && <p className="mt-1.5 text-xs text-[#F87171]">{error}</p>}
            </div>

            <div>
              <span className="block text-xs font-mono text-[#8D9B93] mb-2">
                Quick Presets
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PRESET_BUDGETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className="py-1.5 px-2.5 rounded-md border border-[#39FF14]/25 bg-[#050807] hover:border-[#39FF14]/60 font-mono text-xs text-[#A3B3AA] hover:text-[#39FF14] transition-colors tabular-nums whitespace-nowrap cursor-pointer"
                  >
                    {formatINR(preset)}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-[#39FF14] hover:bg-[#52FF33] text-[#050807] font-mono text-sm font-semibold py-2.5 px-5 transition-colors neon-glow-sm cursor-pointer"
            >
              Update Budget
            </button>
          </form>
        </section>

        {/* Utilization Breakdown */}
        <section className="lg:col-span-7 terminal-panel rounded-xl p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-[#39FF14]/15 pb-5">
            <div>
              <p className="text-xs text-[#8D9B93] mb-1">Allocated Budget</p>
              <p className="font-mono text-xl font-bold text-[#E6EFEA] tabular-nums">
                {formatINR(monthlyBudget)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#8D9B93] mb-1">Amount Spent</p>
              <p className="font-mono text-xl font-bold text-[#E6EFEA] tabular-nums">
                {formatINR(amountSpent)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#8D9B93] mb-1">
                {isExceeded ? 'Overspent By' : 'Remaining'}
              </p>
              <p
                className={`font-mono text-xl font-bold tabular-nums ${
                  isExceeded
                    ? 'text-[#F87171]'
                    : isWarning
                      ? 'text-[#FBBF24]'
                      : 'text-[#39FF14]'
                }`}
              >
                {formatINR(Math.abs(remainingAmount))}
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div>
            <div className="flex items-center justify-between text-xs font-mono mb-2">
              <span className="text-[#A3B3AA]">Budget Utilization</span>
              <span
                className={`font-semibold tabular-nums ${
                  isExceeded
                    ? 'text-[#F87171]'
                    : isWarning
                      ? 'text-[#FBBF24]'
                      : 'text-[#39FF14]'
                }`}
              >
                {utilizationPct}%
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-[#050807] border border-[#39FF14]/20 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${barColor}`}
                style={{ width: `${Math.min(100, Math.max(0, utilizationPct))}%` }}
              />
            </div>
          </div>

          {/* Current Month Category Impact */}
          <div className="space-y-3 pt-2">
            <h3 className="font-mono text-xs font-semibold text-[#A3B3AA]">
              Current Month Spend by Category
            </h3>
            {categoryTotals.length === 0 ? (
              <p className="text-xs text-[#8D9B93]">
                No expenses recorded for {currentMonthLabel} yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {categoryTotals.map((row) => {
                  const shareOfBudget =
                    monthlyBudget > 0
                      ? Math.min(100, Math.round((row.amount / monthlyBudget) * 100))
                      : 0;
                  return (
                    <div key={row.category} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono text-[#E6EFEA]">
                          {row.category}
                        </span>
                        <span className="font-mono text-[#A3B3AA] tabular-nums">
                          {formatINR(row.amount)} ({shareOfBudget}% of budget)
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#050807] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${shareOfBudget}%`,
                            backgroundColor: row.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
