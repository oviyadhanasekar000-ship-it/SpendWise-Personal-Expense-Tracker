import React, { useMemo, useState } from 'react';
import {
  Search,
  Pencil,
  Trash2,
  X,
  ArrowUpDown,
  PlusCircle,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import {
  AppView,
  CATEGORY_COLORS,
  EXPENSE_CATEGORIES,
  Expense,
  ExpenseCategory,
  formatDisplayDate,
  formatINR,
} from '../types/expense';

interface TransactionsViewProps {
  expenses: Expense[];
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

type SortOption = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  expenses,
  onUpdateExpense,
  onDeleteExpense,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ExpenseCategory>('All');
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Edit modal state
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editCategory, setEditCategory] = useState<ExpenseCategory>('Food');
  const [editDate, setEditDate] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  // Delete confirmation modal state
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return expenses
      .filter((item) => {
        const matchesQuery =
          !q ||
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q);
        const matchesCat =
          categoryFilter === 'All' || item.category === categoryFilter;
        return matchesQuery && matchesCat;
      })
      .sort((a, b) => {
        if (sortBy === 'date-desc') {
          return a.date !== b.date
            ? b.date.localeCompare(a.date)
            : b.createdAt.localeCompare(a.createdAt);
        }
        if (sortBy === 'date-asc') {
          return a.date !== b.date
            ? a.date.localeCompare(b.date)
            : a.createdAt.localeCompare(b.createdAt);
        }
        if (sortBy === 'amount-desc') {
          return b.amount - a.amount;
        }
        return a.amount - b.amount;
      });
  }, [expenses, searchQuery, categoryFilter, sortBy]);

  const filteredTotal = useMemo(
    () => filteredExpenses.reduce((sum, item) => sum + item.amount, 0),
    [filteredExpenses]
  );

  const openEditModal = (expense: Expense) => {
    setEditingExpense(expense);
    setEditTitle(expense.title);
    setEditDescription(expense.description || '');
    setEditAmount(String(expense.amount));
    setEditCategory(expense.category);
    setEditDate(expense.date);
    setEditError(null);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExpense) return;

    const trimmedTitle = editTitle.trim();
    const trimmedDescription = editDescription.trim();
    const parsed = Number(editAmount);

    if (!trimmedTitle) {
      setEditError('Title is required.');
      return;
    }
    if (trimmedTitle.length > 100) {
      setEditError('Title must be 100 characters or fewer.');
      return;
    }
    if (trimmedDescription.length > 240) {
      setEditError('Description must be 240 characters or fewer.');
      return;
    }
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setEditError('Enter a valid amount greater than ₹0.');
      return;
    }
    if (parsed > 10000000) {
      setEditError('Amount cannot exceed ₹1,00,00,000.');
      return;
    }
    if (!editDate) {
      setEditError('Date is required.');
      return;
    }

    const roundedAmount = Math.round(parsed * 100) / 100;
    onUpdateExpense(editingExpense.id, {
      title: trimmedTitle,
      description: trimmedDescription,
      amount: roundedAmount,
      category: editCategory,
      date: editDate,
    });
    setStatusMessage(
      `Updated "${trimmedTitle}" (${formatINR(roundedAmount)}).`
    );
    setEditingExpense(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingExpense) return;
    const deletedTitle = deletingExpense.title;
    const deletedAmount = deletingExpense.amount;
    onDeleteExpense(deletingExpense.id);
    setStatusMessage(
      `Deleted "${deletedTitle}" (${formatINR(deletedAmount)}).`
    );
    setDeletingExpense(null);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setCategoryFilter('All');
    setSortBy('date-desc');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-mono text-2xl font-bold text-[#E6EFEA] tracking-tight">
            Transaction History
          </h1>
          <p className="text-sm text-[#8D9B93] mt-1">
            Search, filter, sort, edit, or delete your recorded expenses.
          </p>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-xs text-[#8D9B93]">Filtered Total</p>
          <p className="font-mono text-xl font-bold text-[#39FF14] tabular-nums">
            {formatINR(filteredTotal)}
          </p>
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
            aria-label="Dismiss status notification"
            className="p-1 text-[#8D9B93] hover:text-[#E6EFEA] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter & Search Toolbar */}
      <section className="terminal-panel rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-[#8D9B93] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            aria-label="Search transactions by title or description"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title or description..."
            className="w-full rounded-lg bg-[#050807] border border-[#39FF14]/25 pl-10 pr-3.5 py-2 text-sm text-[#E6EFEA] placeholder:text-[#56635C] focus:outline-none focus:border-[#39FF14] transition-colors"
          />
        </div>

        <div className="md:col-span-4">
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as 'All' | ExpenseCategory)
            }
            className="w-full rounded-lg bg-[#050807] border border-[#39FF14]/25 px-3.5 py-2 text-sm text-[#E6EFEA] focus:outline-none focus:border-[#39FF14] transition-colors"
          >
            <option value="All">All Categories</option>
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3 relative flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-[#8D9B93] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            aria-label="Sort transactions"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="w-full rounded-lg bg-[#050807] border border-[#39FF14]/25 pl-10 pr-3.5 py-2 text-sm text-[#E6EFEA] focus:outline-none focus:border-[#39FF14] transition-colors"
          >
            <option value="date-desc">Date: Newest First</option>
            <option value="date-asc">Date: Oldest First</option>
            <option value="amount-desc">Amount: High to Low</option>
            <option value="amount-asc">Amount: Low to High</option>
          </select>
        </div>
      </section>

      {/* Transactions Table / List */}
      <section className="terminal-panel rounded-xl overflow-hidden">
        {expenses.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="font-mono text-base font-semibold text-[#E6EFEA] mb-1">
              No expenses recorded yet
            </p>
            <p className="text-xs text-[#8D9B93] mb-5">
              Add your first transaction to start tracking your spending history.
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
        ) : filteredExpenses.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="font-mono text-base font-semibold text-[#E6EFEA] mb-1">
              No matching transactions
            </p>
            <p className="text-xs text-[#8D9B93] mb-5">
              Try adjusting your search query or category filter.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-2 rounded-lg border border-[#39FF14]/40 bg-[#39FF14]/10 hover:bg-[#39FF14]/20 text-[#39FF14] font-mono text-xs font-semibold px-4 py-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#39FF14]/15 text-xs font-mono text-[#8D9B93]">
                    <th className="py-3.5 px-5 font-medium">Title &amp; Description</th>
                    <th className="py-3.5 px-4 font-medium">Category</th>
                    <th className="py-3.5 px-4 font-medium">Date</th>
                    <th className="py-3.5 px-4 font-medium text-right">Amount</th>
                    <th className="py-3.5 px-5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#39FF14]/10 text-sm">
                  {filteredExpenses.map((expense) => (
                    <tr
                      key={expense.id}
                      className="hover:bg-[#101814] transition-colors"
                    >
                      <td className="py-3 px-5 max-w-md">
                        <p className="font-medium text-[#E6EFEA]">
                          {expense.title}
                        </p>
                        {expense.description ? (
                          <p className="text-xs text-[#8D9B93] mt-0.5 line-clamp-2">
                            {expense.description}
                          </p>
                        ) : (
                          <p className="text-xs text-[#56635C] mt-0.5">
                            No description
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs whitespace-nowrap align-top pt-3.5">
                        <span style={{ color: CATEGORY_COLORS[expense.category] }}>
                          {expense.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-[#A3B3AA] tabular-nums whitespace-nowrap align-top pt-3.5">
                        {formatDisplayDate(expense.date)}
                      </td>
                      <td className="py-3 px-4 font-mono text-sm font-semibold text-[#E6EFEA] tabular-nums text-right whitespace-nowrap align-top pt-3.5">
                        {formatINR(expense.amount)}
                      </td>
                      <td className="py-3 px-5 text-right whitespace-nowrap align-top pt-3">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(expense)}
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
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Rows */}
            <div className="md:hidden divide-y divide-[#39FF14]/10">
              {filteredExpenses.map((expense) => (
                <div key={expense.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#E6EFEA]">
                        {expense.title}
                      </p>
                      {expense.description && (
                        <p className="text-xs text-[#8D9B93] mt-0.5 leading-relaxed">
                          {expense.description}
                        </p>
                      )}
                      <div className="flex items-center gap-2 text-xs text-[#8D9B93] mt-1">
                        <span
                          className="font-mono"
                          style={{ color: CATEGORY_COLORS[expense.category] }}
                        >
                          {expense.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {formatDisplayDate(expense.date)}
                        </span>
                      </div>
                    </div>
                    <p className="font-mono text-sm font-semibold text-[#E6EFEA] tabular-nums shrink-0">
                      {formatINR(expense.amount)}
                    </p>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(expense)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#39FF14]/25 text-xs font-mono text-[#A3B3AA] hover:text-[#39FF14]"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingExpense(expense)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#EF4444]/30 text-xs font-mono text-[#FCA5A5]"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Edit Modal */}
      {editingExpense && (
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
                onClick={() => setEditingExpense(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-md text-[#8D9B93] hover:text-[#E6EFEA] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {editError && (
              <p className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2 text-xs text-[#FCA5A5]">
                {editError}
              </p>
            )}

            <form onSubmit={handleSaveEdit} className="space-y-4">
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
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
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
                    value={editAmount}
                    onChange={(e) => setEditAmount(e.target.value)}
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
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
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
                  value={editCategory}
                  onChange={(e) =>
                    setEditCategory(e.target.value as ExpenseCategory)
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
                    {editDescription.length}/240
                  </span>
                </div>
                <textarea
                  id="edit-description"
                  rows={3}
                  maxLength={240}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  placeholder="Optional notes..."
                  className="w-full rounded-lg bg-[#050807] border border-[#39FF14]/25 px-3.5 py-2 text-sm text-[#E6EFEA] placeholder:text-[#56635C] focus:outline-none focus:border-[#39FF14] resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingExpense(null)}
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
      )}

      {/* Delete Confirmation Modal */}
      {deletingExpense && (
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
                    {deletingExpense.title}
                  </span>{' '}
                  ({formatINR(deletingExpense.amount)})? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingExpense(null)}
                className="rounded-lg border border-[#39FF14]/25 px-4 py-2 font-mono text-xs text-[#A3B3AA] hover:text-[#E6EFEA] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-lg bg-[#EF4444] hover:bg-[#DC2626] text-white font-mono text-xs font-semibold px-4 py-2 cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
