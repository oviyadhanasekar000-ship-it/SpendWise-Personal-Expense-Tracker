import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { PlusCircle } from 'lucide-react';
import {
  AppView,
  CATEGORY_COLORS,
  EXPENSE_CATEGORIES,
  Expense,
  formatINR,
  getCurrentMonthPrefix,
} from '../types/expense';

interface AnalyticsViewProps {
  expenses: Expense[];
  onNavigate: (view: AppView) => void;
}

type CategoryScope = 'month' | 'all';

interface MonthlyDatum {
  monthKey: string;
  label: string;
  total: number;
}

interface CategoryDatum {
  name: string;
  value: number;
  color: string;
  pct: number;
}

function getLastSixMonths(): Array<{ key: string; label: string }> {
  const now = new Date();
  const months: Array<{ key: string; label: string }> = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-IN', {
      month: 'short',
      year: '2-digit',
    });
    months.push({ key, label });
  }
  return months;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  expenses,
  onNavigate,
}) => {
  const [categoryScope, setCategoryScope] = useState<CategoryScope>('all');
  const currentMonthPrefix = getCurrentMonthPrefix();

  const monthlyData: MonthlyDatum[] = useMemo(() => {
    const months = getLastSixMonths();
    const totalsByMonth = new Map<string, number>();

    for (const exp of expenses) {
      const prefix = exp.date.slice(0, 7);
      totalsByMonth.set(prefix, (totalsByMonth.get(prefix) || 0) + exp.amount);
    }

    return months.map((m) => ({
      monthKey: m.key,
      label: m.label,
      total: Math.round((totalsByMonth.get(m.key) || 0) * 100) / 100,
    }));
  }, [expenses]);

  const scopedExpenses = useMemo(() => {
    if (categoryScope === 'month') {
      return expenses.filter((e) => e.date.startsWith(currentMonthPrefix));
    }
    return expenses;
  }, [expenses, categoryScope, currentMonthPrefix]);

  const categoryData: CategoryDatum[] = useMemo(() => {
    const totals = new Map<string, number>();
    let grandTotal = 0;

    for (const exp of scopedExpenses) {
      totals.set(exp.category, (totals.get(exp.category) || 0) + exp.amount);
      grandTotal += exp.amount;
    }

    return EXPENSE_CATEGORIES.map((cat) => {
      const val = Math.round((totals.get(cat) || 0) * 100) / 100;
      const pct = grandTotal > 0 ? Math.round((val / grandTotal) * 1000) / 10 : 0;
      return {
        name: cat,
        value: val,
        color: CATEGORY_COLORS[cat],
        pct,
      };
    })
      .filter((item) => item.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [scopedExpenses]);

  const scopedTotal = useMemo(
    () => scopedExpenses.reduce((sum, e) => sum + e.amount, 0),
    [scopedExpenses]
  );

  const sixMonthTotal = useMemo(
    () => monthlyData.reduce((sum, m) => sum + m.total, 0),
    [monthlyData]
  );

  if (expenses.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-mono text-2xl font-bold text-[#E6EFEA] tracking-tight">
            Spending Analytics
          </h1>
          <p className="text-sm text-[#8D9B93] mt-1">
            Visualize monthly spending trends and category breakdowns.
          </p>
        </div>

        <div className="terminal-panel rounded-xl px-6 py-16 text-center">
          <p className="font-mono text-base font-semibold text-[#E6EFEA] mb-1">
            No analytics data available
          </p>
          <p className="text-xs text-[#8D9B93] mb-5 max-w-md mx-auto">
            Add your first expense to generate monthly bar trends and category distribution charts.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('add-expense')}
            className="inline-flex items-center gap-2 rounded-lg bg-[#39FF14] hover:bg-[#52FF33] text-[#050807] font-mono text-xs font-semibold px-4 py-2.5 transition-colors whitespace-nowrap cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add First Expense</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-mono text-2xl font-bold text-[#E6EFEA] tracking-tight">
            Spending Analytics
          </h1>
          <p className="text-sm text-[#8D9B93] mt-1">
            Live monthly totals and category shares updated from your transactions.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Monthly Spending Bar Chart */}
        <section className="xl:col-span-7 terminal-panel rounded-xl p-5 sm:p-6 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h2 className="font-mono text-base font-semibold text-[#E6EFEA]">
                Monthly Spending (Last 6 Months)
              </h2>
              <p className="text-xs text-[#8D9B93]">
                6-month cumulative spend:{' '}
                <span className="font-mono text-[#39FF14] tabular-nums">
                  {formatINR(sixMonthTotal)}
                </span>
              </p>
            </div>
          </div>

          <div className="h-72 sm:h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyData}
                margin={{ top: 10, right: 12, left: 4, bottom: 8 }}
              >
                <CartesianGrid
                  stroke="rgba(57, 255, 20, 0.1)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  stroke="#8D9B93"
                  tick={{ fill: '#A3B3AA', fontSize: 12, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: 'rgba(57, 255, 20, 0.2)' }}
                  tickLine={false}
                />
                <YAxis
                  stroke="#8D9B93"
                  tick={{ fill: '#A3B3AA', fontSize: 12, fontFamily: 'JetBrains Mono' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val: number) =>
                    val >= 1000 ? `₹${(val / 1000).toFixed(1)}k` : `₹${val}`
                  }
                />
                <Tooltip
                  cursor={{ fill: 'rgba(57, 255, 20, 0.07)' }}
                  contentStyle={{
                    backgroundColor: '#0B110E',
                    border: '1px solid rgba(57, 255, 20, 0.45)',
                    borderRadius: '8px',
                    fontFamily: 'JetBrains Mono',
                    fontSize: '12px',
                    color: '#E6EFEA',
                  }}
                  formatter={(value: unknown) => [
                    formatINR(Number(value ?? 0)),
                    'Spent',
                  ]}
                />
                <Bar
                  dataKey="total"
                  fill="#39FF14"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Category-wise Expense Doughnut Chart */}
        <section className="xl:col-span-5 terminal-panel rounded-xl p-5 sm:p-6 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-mono text-base font-semibold text-[#E6EFEA]">
                Category Breakdown
              </h2>
              <p className="text-xs text-[#8D9B93]">
                Total:{' '}
                <span className="font-mono text-[#E6EFEA] tabular-nums">
                  {formatINR(scopedTotal)}
                </span>
              </p>
            </div>

            <div className="inline-flex rounded-lg bg-[#050807] border border-[#39FF14]/20 p-1 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setCategoryScope('month')}
                className={`px-3 py-1 rounded-md font-mono text-xs transition-colors whitespace-nowrap cursor-pointer ${
                  categoryScope === 'month'
                    ? 'bg-[#39FF14] text-[#050807] font-semibold'
                    : 'text-[#A3B3AA] hover:text-[#E6EFEA]'
                }`}
              >
                This Month
              </button>
              <button
                type="button"
                onClick={() => setCategoryScope('all')}
                className={`px-3 py-1 rounded-md font-mono text-xs transition-colors whitespace-nowrap cursor-pointer ${
                  categoryScope === 'all'
                    ? 'bg-[#39FF14] text-[#050807] font-semibold'
                    : 'text-[#A3B3AA] hover:text-[#E6EFEA]'
                }`}
              >
                All Time
              </button>
            </div>
          </div>

          {categoryData.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
              <p className="font-mono text-sm text-[#E6EFEA] mb-1">
                No expenses in this period
              </p>
              <p className="text-xs text-[#8D9B93]">
                Switch to All Time or log an expense for the current month.
              </p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between gap-4">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={58}
                      outerRadius={88}
                      paddingAngle={3}
                      stroke="#050807"
                      strokeWidth={2}
                    >
                      {categoryData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0B110E',
                        border: '1px solid rgba(57, 255, 20, 0.45)',
                        borderRadius: '8px',
                        fontFamily: 'JetBrains Mono',
                        fontSize: '12px',
                        color: '#E6EFEA',
                      }}
                      formatter={(value: unknown, name: unknown) => [
                        formatINR(Number(value ?? 0)),
                        String(name ?? ''),
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Clean Tabular Category Legend */}
              <div className="space-y-2 border-t border-[#39FF14]/15 pt-4">
                {categoryData.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      <span className="text-[#E6EFEA] truncate">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-3 font-mono tabular-nums shrink-0">
                      <span className="text-[#8D9B93]">{item.pct}%</span>
                      <span className="text-[#E6EFEA] font-medium">
                        {formatINR(item.value)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
