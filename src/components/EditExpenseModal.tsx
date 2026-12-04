import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  Expense,
  ExpenseCategory,
} from '../types/expense';

interface EditExpenseModalProps {
  expense: Expense;
  onClose: () => void;
  onSave: (
    id: string,
    updates: {
      title: string;
      description: string;
      amount: number;
      category: ExpenseCategory;
      date: string;
    }
  ) => void;
}

export const EditExpenseModal: React.FC<EditExpenseModalProps> = ({
  expense,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState(expense.title);
  const [description, setDescription] = useState(expense.description || '');
  const [amount, setAmount] = useState(String(expense.amount));
  const [category, setCategory] = useState<ExpenseCategory>(expense.category);
  const [date, setDate] = useState(expense.date);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const parsed = Number(amount);

    if (!trimmedTitle) {
      setError('Title is required.');
      return;
    }
    if (trimmedTitle.length > 100) {
      setError('Title must be 100 characters or fewer.');
      return;
    }
    if (trimmedDescription.length > 240) {
      setError('Description must be 240 characters or fewer.');
      return;
    }
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setError('Enter a valid amount greater than ₹0.');
      return;
    }
    if (parsed > 10000000) {
      setError('Amount cannot exceed ₹1,00,00,000.');
      return;
    }
    if (!date) {
      setError('Date is required.');
      return;
    }

    onSave(expense.id, {
      title: trimmedTitle,
      description: trimmedDescription,
      amount: Math.round(parsed * 100) / 100,
      category,
      date,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-expense-heading"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
    >
      <div className="w-full max-w-md terminal-panel rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2
            id="edit-expense-heading"
            className="font-mono text-lg font-semibold text-[#E6EFEA]"
          >
            Edit Expense
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-md text-[#8D9B93] hover:text-[#E6EFEA] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <p className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2 text-xs text-[#FCA5A5]">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="edit-title"
              className="block text-xs font-mono text-[#A3B3AA] mb-1.5"
            >
              Title
            </label>
            <input
              id="edit-title"
              type="text"
              maxLength={100}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg bg-[#050807] border border-[#39FF14]/25 px-3.5 py-2 text-sm text-[#E6EFEA] focus:outline-none focus:border-[#39FF14]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="edit-amount"
                className="block text-xs font-mono text-[#A3B3AA] mb-1.5"
              >
                Amount (₹)
              </label>
              <input
                id="edit-amount"
                type="number"
                step="0.01"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-lg bg-[#050807] border border-[#39FF14]/25 px-3.5 py-2 font-mono text-sm text-[#E6EFEA] tabular-nums focus:outline-none focus:border-[#39FF14]"
              />
            </div>
            <div>
              <label
                htmlFor="edit-date"
                className="block text-xs font-mono text-[#A3B3AA] mb-1.5"
              >
                Date
              </label>
              <input
                id="edit-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg bg-[#050807] border border-[#39FF14]/25 px-3.5 py-2 font-mono text-sm text-[#E6EFEA] focus:outline-none focus:border-[#39FF14]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="edit-category"
              className="block text-xs font-mono text-[#A3B3AA] mb-1.5"
            >
              Category
            </label>
            <select
              id="edit-category"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as ExpenseCategory)
              }
              className="w-full rounded-lg bg-[#050807] border border-[#39FF14]/25 px-3.5 py-2 text-sm text-[#E6EFEA] focus:outline-none focus:border-[#39FF14]"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="edit-description"
                className="block text-xs font-mono text-[#A3B3AA]"
              >
                Description
              </label>
              <span className="font-mono text-[11px] text-[#8D9B93] tabular-nums">
                {description.length}/240
              </span>
            </div>
            <textarea
              id="edit-description"
              rows={3}
              maxLength={240}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional notes..."
              className="w-full rounded-lg bg-[#050807] border border-[#39FF14]/25 px-3.5 py-2 text-sm text-[#E6EFEA] placeholder:text-[#56635C] focus:outline-none focus:border-[#39FF14] resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#39FF14]/25 px-4 py-2 font-mono text-xs text-[#A3B3AA] hover:text-[#E6EFEA] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#39FF14] hover:bg-[#52FF33] text-[#050807] font-mono text-xs font-semibold px-4 py-2 cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
