import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  AlertTriangle,
  PlusCircle,
  Wallet,
  Receipt,
  TrendingDown,
  ShieldCheck,
  Pencil,
  Trash2,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  AppView,
  CATEGORY_COLORS,
  Expense,
  ExpenseCategory,
  UserSession,
  formatDisplayDate,
  formatINR,
  getCurrentMonthPrefix,
} from '../types/expense';
import { EditExpenseModal } from './EditExpenseModal';
import { DeleteExpenseModal } from './DeleteExpenseModal';

interface DashboardViewProps {
  session: UserSession;
  expenses: Expense[];
  monthlyBudget: number;
  onUpdateExpense: (
    id: string,
    updates: {
      title: string;
      description: string;
      amount: number;
      category: ExpenseCategory;
      date: string;
    }
  ) => void;
  onDeleteExpense: (id: string) => void;
  onNavigate: (view: AppView) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  session,
  expenses,
  monthlyBudget,
  onUpdateExpense,
  onDeleteExpense,
  onNavigate,
}) => {
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const currentMonthPrefix = getCurrentMonthPrefix();

  const currentMonthLabel = useMemo(() => {
    const now = new Date();
    return now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  }, []);

  const currentMonthExpenses = useMemo(
    () => expenses.filter((e) => e.date.startsWith(currentMonthPrefix)),
    [expenses, currentMonthPrefix]
  );

  const totalMonthSpent = useMemo(
    () => currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0),
    [currentMonthExpenses]
  );

  const remainingBudget = monthlyBudget - totalMonthSpent;
  const utilizationPct =
    monthlyBudget > 0 ? Math.round((totalMonthSpent / monthlyBudget) * 100) : 0;
  const isOverBudget = remainingBudget < 0;
  const isWarning = !isOverBudget && utilizationPct >= 80;

  const recentTransactions = useMemo(
    () =>
      [...expenses]
        .sort((a, b) => {
          if (a.date !== b.date) return b.date.localeCompare(a.date);
          return b.createdAt.localeCompare(a.createdAt);
        })
        .slice(0, 5),
    [expenses]
  );

  const barColor = isOverBudget
    ? 'bg-[#EF4444]'
    : isWarning
      ? 'bg-[#F59E0B]'
      : 'bg-[#39FF14]';

  const handleSaveEdit = (
    id: string,
    updates: {
      title: string;
      description: string;
      amount: number;
      category: ExpenseCategory;
      date: string;
    }
  ) => {
    onUpdateExpense(id, updates);
    setStatusMessage(
      `Updated "${updates.title}" (${formatINR(updates.amount)}).`
    );
    setEditingExpense(null);
  };

  const handleConfirmDelete = (id: string) => {
    const target = deletingExpense;
    onDeleteExpense(id);
    if (target) {
      setStatusMessage(
        `Deleted "${target.title}" (${formatINR(target.amount)}).`
      );
    }
    setDeletingExpense(null);
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-[#39FF14] mb-1">{currentMonthLabel}</p>
          <h1 className="font-mono text-2xl sm:text-3xl font-bold text-[#E6EFEA] tracking-tight text-balance">
            Welcome back, {session.name}
          </h1>
          <p className="text-sm text-[#8D9B93] mt-1">
            Monitor your monthly cash flow, remaining budget, and recent expenses.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('budget')}
            className="inline-flex items-center gap-2 rounded-lg border border-[#39FF14]/35 bg-[#0B110E] hover:border-[#39FF14]/70 px-4 py-2 text-xs font-mono font-medium text-[#E6EFEA] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Wallet className="w-3.5 h-3.5 text-[#39FF14]" />
            <span>Adjust Budget</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl border border-[#39FF14]/45 bg-[#39FF14]/10 px-4 py-3 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-sm text-[#E6EFEA]">
            <CheckCircle2 className="w-4 h-4 text-[#39FF14] shrink-0" />
            <span>{statusMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            aria-label="Dismiss notification"
            className="p-1 text-[#8D9B93] hover:text-[#E6EFEA] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Budget Alert Banner */}
      {isOverBudget && (
        <div
          role="alert"
          className="rounded-xl border border-[#EF4444]/50 bg-[#EF4444]/10 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#F87171] shrink-0 mt-0.5" />
            <div>
              <p className="font-mono text-sm font-semibold text-[#FCA5A5]">
                Monthly Budget Exceeded by {formatINR(Math.abs(remainingBudget))}
              </p>
              <p className="text-xs text-[#FECACA]/80 mt-0.5">
                Current month expenses ({formatINR(totalMonthSpent)}) have crossed your {formatINR(monthlyBudget)} limit.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('budget')}
            className="self-start sm:self-center text-xs font-mono font-semibold text-[#FCA5A5] hover:text-white underline underline-offset-4 whitespace-nowrap cursor-pointer"
          >
            Review Budget
          </button>
        </div>
      )}

      {/* 4-Column KPI Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="terminal-panel-hover rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-[#8D9B93] mb-3">
            <span>Month Expenses</span>
            <TrendingDown className="w-4 h-4 text-[#39FF14]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#E6EFEA] tabular-nums">
            {formatINR(totalMonthSpent)}
          </p>
          <p className="text-xs text-[#8D9B93] mt-1.5">
            {currentMonthExpenses.length} entries this month
          </p>
        </div>

        <div className="terminal-panel-hover rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-[#8D9B93] mb-3">
            <span>Monthly Budget</span>
            <Wallet className="w-4 h-4 text-[#39FF14]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#E6EFEA] tabular-nums">
            {formatINR(monthlyBudget)}
          </p>
          <p className="text-xs text-[#8D9B93] mt-1.5">
            {utilizationPct}% utilized
          </p>
        </div>

        <div className="terminal-panel-hover rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-[#8D9B93] mb-3">
            <span>Remaining Budget</span>
            {isOverBudget ? (
              <AlertTriangle className="w-4 h-4 text-[#EF4444]" />
            ) : (
              <ShieldCheck className="w-4 h-4 text-[#39FF14]" />
            )}
          </div>
          <p
            className={`font-mono text-2xl font-bold tabular-nums ${
              isOverBudget
                ? 'text-[#F87171]'
                : isWarning
                  ? 'text-[#FBBF24]'
                  : 'text-[#39FF14]'
            }`}
          >
            {isOverBudget ? `-${formatINR(Math.abs(remainingBudget))}` : formatINR(remainingBudget)}
          </p>
          <p className="text-xs text-[#8D9B93] mt-1.5">
            {isOverBudget
              ? 'Over monthly limit'
              : isWarning
                ? 'Approaching budget limit'
                : 'Within budget target'}
          </p>
        </div>

        <div className="terminal-panel-hover rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-[#8D9B93] mb-3">
            <span>Transactions</span>
            <Receipt className="w-4 h-4 text-[#39FF14]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#E6EFEA] tabular-nums">
            {currentMonthExpenses.length}
          </p>
          <p className="text-xs text-[#8D9B93] mt-1.5">
            {expenses.length} total recorded
          </p>
        </div>
      </div>

      {/* Budget Progress Strip */}
      <section className="terminal-panel rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="font-mono text-sm font-semibold text-[#E6EFEA]">
              Monthly Budget Utilization
            </h2>
            <p className="text-xs text-[#8D9B93]">
              {formatINR(totalMonthSpent)} spent of {formatINR(monthlyBudget)} allocated
            </p>
          </div>
          <span
            className={`font-mono text-sm font-semibold tabular-nums ${
              isOverBudget
                ? 'text-[#F87171]'
                : isWarning
                  ? 'text-[#FBBF24]'
                  : 'text-[#39FF14]'
            }`}
          >
            {utilizationPct}%
          </span>
        </div>

        <div className="w-full h-2.5 rounded-full bg-[#050807] border border-[#39FF14]/15 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${barColor}`}
            style={{ width: `${Math.min(100, Math.max(0, utilizationPct))}%` }}
          />
        </div>
      </section>

      {/* Recent Transactions Section with inline Edit & Delete */}
      <section className="terminal-panel rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#39FF14]/15 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-mono text-base font-semibold text-[#E6EFEA]">
              Recent Transactions
            </h2>
            <p className="text-xs text-[#8D9B93]">
              Latest recorded expenses across all categories
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('transactions')}
            className="inline-flex items-center gap-1.5 text-xs font-mono font-medium text-[#39FF14] hover:text-[#6DFF52] transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>View All Transactions</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="font-mono text-sm font-semibold text-[#E6EFEA] mb-1">
              No transactions recorded yet
            </p>
            <p className="text-xs text-[#8D9B93] mb-5 max-w-sm mx-auto">
              Start logging your daily expenses to populate your dashboard metrics and charts.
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
        ) : (
          <div className="divide-y divide-[#39FF14]/10">
            {recentTransactions.map((expense) => (
              <div
                key={expense.id}
                className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#101814] transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[#E6EFEA] truncate">
                    {expense.title}
                  </p>
                  {expense.description && (
                    <p className="text-xs text-[#A3B3AA] truncate mt-0.5">
                      {expense.description}
                    </p>
                  )}
                  <div className="flex items-center gap-2 text-xs text-[#8D9B93] mt-0.5">
                    <span
                      style={{ color: CATEGORY_COLORS[expense.category] }}
                      className="font-mono"
                    >
                      {expense.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatDisplayDate(expense.date)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <p className="font-mono text-sm font-semibold text-[#E6EFEA] tabular-nums whitespace-nowrap">
                    {formatINR(expense.amount)}
                  </p>
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingExpense(expense)}
                      aria-label={`Edit ${expense.title}`}
                      title="Edit expense"
                      className="p-1.5 rounded-md border border-[#39FF14]/20 text-[#A3B3AA] hover:text-[#39FF14] hover:border-[#39FF14]/50 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingExpense(expense)}
                      aria-label={`Delete ${expense.title}`}
                      title="Delete expense"
                      className="p-1.5 rounded-md border border-[#39FF14]/20 text-[#A3B3AA] hover:text-[#F87171] hover:border-[#EF4444]/50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {editingExpense && (
        <EditExpenseModal
          expense={editingExpense}
          onClose={() => setEditingExpense(null)}
          onSave={handleSaveEdit}
        />
      )}

      {deletingExpense && (
        <DeleteExpenseModal
          expense={deletingExpense}
          onCancel={() => setDeletingExpense(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  );
};
