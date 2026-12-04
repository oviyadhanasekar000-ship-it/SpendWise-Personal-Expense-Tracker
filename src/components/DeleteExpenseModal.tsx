import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Expense, formatINR } from '../types/expense';

interface DeleteExpenseModalProps {
  expense: Expense;
  onCancel: () => void;
  onConfirm: (id: string) => void;
}

export const DeleteExpenseModal: React.FC<DeleteExpenseModalProps> = ({
  expense,
  onCancel,
  onConfirm,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-expense-heading"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
    >
      <div className="w-full max-w-sm terminal-panel rounded-xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#F87171] shrink-0 mt-0.5" />
          <div>
            <h2
              id="delete-expense-heading"
              className="font-mono text-base font-semibold text-[#E6EFEA]"
            >
              Delete Expense?
            </h2>
            <p className="text-xs text-[#A3B3AA] mt-1 leading-relaxed">
              Are you sure you want to remove{' '}
              <span className="text-[#E6EFEA] font-medium">
                {expense.title}
              </span>{' '}
              ({formatINR(expense.amount)})? This action cannot be undone.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-[#39FF14]/25 px-4 py-2 font-mono text-xs text-[#A3B3AA] hover:text-[#E6EFEA] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(expense.id)}
            className="rounded-lg bg-[#EF4444] hover:bg-[#DC2626] text-white font-mono text-xs font-semibold px-4 py-2 cursor-pointer"
          >
            Confirm Delete
          </button>
        </div>
      </div>
    </div>
  );
};
