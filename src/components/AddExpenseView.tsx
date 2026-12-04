import React, { useState } from 'react';
import { CheckCircle2, PlusCircle, History } from 'lucide-react';
import {
  AppView,
  EXPENSE_CATEGORIES,
  ExpenseCategory,
  formatINR,
  getTodayISO,
} from '../types/expense';

interface AddExpenseViewProps {
  onAddExpense: (data: {
    title: string;
    description: string;
    amount: number;
    category: ExpenseCategory;
    date: string;
  }) => void;
  onNavigate: (view: AppView) => void;
}

interface FieldErrors {
  title?: string;
  description?: string;
  amount?: string;
  date?: string;
}

export const AddExpenseView: React.FC<AddExpenseViewProps> = ({
  onAddExpense,
  onNavigate,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Food');
  const [date, setDate] = useState(getTodayISO());
  const [errors, setErrors] = useState<FieldErrors>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FieldErrors = {};

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      nextErrors.title = 'Expense title is required.';
    } else if (trimmedTitle.length > 100) {
      nextErrors.title = 'Title must be 100 characters or fewer.';
    }

    const trimmedDescription = description.trim();
    if (trimmedDescription.length > 240) {
      nextErrors.description = 'Description must be 240 characters or fewer.';
    }

    const parsedAmount = Number(amount);
    if (!amount.trim()) {
      nextErrors.amount = 'Amount is required.';
    } else if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      nextErrors.amount = 'Enter a valid amount greater than ₹0.';
    } else if (parsedAmount > 10000000) {
      nextErrors.amount = 'Amount cannot exceed ₹1,00,00,000.';
    }

    if (!date) {
      nextErrors.date = 'Date is required.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setSuccessMessage(null);
      return;
    }

    const roundedAmount = Math.round(parsedAmount * 100) / 100;
    onAddExpense({
      title: trimmedTitle,
      description: trimmedDescription,
      amount: roundedAmount,
      category,
      date,
    });

    setSuccessMessage(
      `Saved "${trimmedTitle}" (${formatINR(roundedAmount)}) under ${category}.`
    );
    setTitle('');
    setDescription('');
    setAmount('');
    setDate(getTodayISO());
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="font-mono text-2xl font-bold text-[#E6EFEA] tracking-tight">
          Add Expense
        </h1>
        <p className="text-sm text-[#8D9B93] mt-1">
          Record a new expense in Indian Rupees (₹). Totals and charts update immediately.
        </p>
      </div>

      {successMessage && (
        <div
          role="status"
          className="rounded-xl border border-[#39FF14]/45 bg-[#39FF14]/10 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-sm text-[#E6EFEA]">
            <CheckCircle2 className="w-4 h-4 text-[#39FF14] shrink-0 mt-0.5" />
            <span>{successMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('transactions')}
            className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#39FF14] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <History className="w-3.5 h-3.5" />
            <span>View History</span>
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="terminal-panel rounded-xl p-6 sm:p-8 space-y-5"
      >
        <div>
          <label
            htmlFor="expense-title"
            className="block text-xs font-mono font-medium text-[#A3B3AA] mb-1.5"
          >
            Expense Title
          </label>
          <input
            id="expense-title"
            type="text"
            maxLength={100}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Campus Canteen Lunch, Metro Pass, Lab Manual"
            className="w-full rounded-lg bg-[#050807] border border-[#39FF14]/25 px-3.5 py-2.5 text-sm text-[#E6EFEA] placeholder:text-[#56635C] focus:outline-none focus:border-[#39FF14] focus:ring-1 focus:ring-[#39FF14]/50 transition-colors"
          />
          {errors.title && (
            <p className="mt-1.5 text-xs text-[#F87171]">{errors.title}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="expense-amount"
              className="block text-xs font-mono font-medium text-[#A3B3AA] mb-1.5"
            >
              Amount (₹ INR)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-[#39FF14]">
                ₹
              </span>
              <input
                id="expense-amount"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-lg bg-[#050807] border border-[#39FF14]/25 pl-8 pr-3.5 py-2.5 font-mono text-sm text-[#E6EFEA] placeholder:text-[#56635C] tabular-nums focus:outline-none focus:border-[#39FF14] focus:ring-1 focus:ring-[#39FF14]/50 transition-colors"
              />
            </div>
            {errors.amount && (
              <p className="mt-1.5 text-xs text-[#F87171]">{errors.amount}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="expense-date"
              className="block text-xs font-mono font-medium text-[#A3B3AA] mb-1.5"
            >
              Date
            </label>
            <input
              id="expense-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg bg-[#050807] border border-[#39FF14]/25 px-3.5 py-2.5 font-mono text-sm text-[#E6EFEA] focus:outline-none focus:border-[#39FF14] focus:ring-1 focus:ring-[#39FF14]/50 transition-colors"
            />
            {errors.date && (
              <p className="mt-1.5 text-xs text-[#F87171]">{errors.date}</p>
            )}
          </div>
        </div>

        <div>
          <span className="block text-xs font-mono font-medium text-[#A3B3AA] mb-2">
            Category
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {EXPENSE_CATEGORIES.map((cat) => {
              const selected = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`py-2 px-3 rounded-lg font-mono text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                    selected
                      ? 'bg-[#39FF14]/15 border-[#39FF14] text-[#39FF14]'
                      : 'bg-[#050807] border-[#39FF14]/20 text-[#A3B3AA] hover:border-[#39FF14]/45 hover:text-[#E6EFEA]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="expense-description"
              className="block text-xs font-mono font-medium text-[#A3B3AA]"
            >
              Description (Optional)
            </label>
            <span className="font-mono text-[11px] text-[#8D9B93] tabular-nums">
              {description.length}/240
            </span>
          </div>
          <textarea
            id="expense-description"
            rows={3}
            maxLength={240}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add optional notes such as vendor, payment method, or items bought..."
            className="w-full rounded-lg bg-[#050807] border border-[#39FF14]/25 px-3.5 py-2.5 text-sm text-[#E6EFEA] placeholder:text-[#56635C] focus:outline-none focus:border-[#39FF14] focus:ring-1 focus:ring-[#39FF14]/50 transition-colors resize-none"
          />
          {errors.description && (
            <p className="mt-1.5 text-xs text-[#F87171]">{errors.description}</p>
          )}
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-3 border-t border-[#39FF14]/15">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="w-full sm:w-auto rounded-lg border border-[#39FF14]/25 bg-[#050807] hover:border-[#39FF14]/50 px-5 py-2.5 font-mono text-xs font-medium text-[#A3B3AA] hover:text-[#E6EFEA] transition-colors whitespace-nowrap cursor-pointer"
          >
            Back to Dashboard
          </button>
          <button
            type="submit"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-[#39FF14] hover:bg-[#52FF33] text-[#050807] font-mono text-sm font-semibold px-6 py-2.5 transition-colors whitespace-nowrap neon-glow-sm cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Save Expense</span>
          </button>
        </div>
      </form>
    </div>
  );
};
