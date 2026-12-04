import { useEffect, useState } from 'react';
import { AuthView } from './components/AuthView';
import { SidebarLayout } from './components/SidebarLayout';
import { DashboardView } from './components/DashboardView';
import { AddExpenseView } from './components/AddExpenseView';
import { TransactionsView } from './components/TransactionsView';
import { AnalyticsView } from './components/AnalyticsView';
import { BudgetView } from './components/BudgetView';
import {
  clearSession,
  getStoredSession,
  loadExpenses,
  loadMonthlyBudget,
  saveExpenses,
  saveMonthlyBudget,
  startDemoSession,
} from './services/expenseStore';
import {
  AppView,
  Expense,
  ExpenseCategory,
  UserSession,
} from './types/expense';

export default function App() {
  const [session, setSession] = useState<UserSession | null>(() =>
    getStoredSession()
  );
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [monthlyBudget, setMonthlyBudget] = useState<number>(15000);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(false);

  useEffect(() => {
    if (!session) {
      setExpenses([]);
      return;
    }
    setIsLoadingData(true);
    const loadedExpenses = loadExpenses(session.userId);
    const loadedBudget = loadMonthlyBudget();
    setExpenses(loadedExpenses);
    setMonthlyBudget(loadedBudget);
    setIsLoadingData(false);
  }, [session]);

  const handleEnterDemo = (displayName: string) => {
    const nextSession = startDemoSession(displayName);
    setSession(nextSession);
    setActiveView('dashboard');
  };

  const handleLogout = () => {
    clearSession();
    setSession(null);
    setActiveView('dashboard');
  };

  const handleAddExpense = (data: {
    title: string;
    description: string;
    amount: number;
    category: ExpenseCategory;
    date: string;
  }) => {
    if (!session) return;
    const now = new Date().toISOString();
    const generatedId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `exp-${crypto.randomUUID()}`
        : `exp-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const newExpense: Expense = {
      id: generatedId,
      userId: session.userId,
      title: data.title,
      description: data.description,
      amount: data.amount,
      category: data.category,
      date: data.date,
      createdAt: now,
      updatedAt: now,
    };
    setExpenses((prev) => {
      const next = [newExpense, ...prev];
      saveExpenses(next);
      return next;
    });
  };

  const handleUpdateExpense = (
    id: string,
    updates: {
      title: string;
      description: string;
      amount: number;
      category: ExpenseCategory;
      date: string;
    }
  ) => {
    const now = new Date().toISOString();
    setExpenses((prev) => {
      const next = prev.map((item) =>
        item.id === id
          ? {
              ...item,
              ...updates,
              updatedAt: now,
            }
          : item
      );
      saveExpenses(next);
      return next;
    });
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveExpenses(next);
      return next;
    });
  };

  const handleUpdateBudget = (newBudget: number) => {
    setMonthlyBudget(newBudget);
    saveMonthlyBudget(newBudget);
  };

  if (!session) {
    return <AuthView onEnterDemo={handleEnterDemo} />;
  }

  return (
    <SidebarLayout
      session={session}
      activeView={activeView}
      onNavigate={setActiveView}
      onLogout={handleLogout}
    >
      {isLoadingData ? (
        <div className="space-y-4" aria-busy="true">
          <div className="h-24 rounded-xl bg-[#0B110E] border border-[#39FF14]/15 animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="h-28 rounded-xl bg-[#0B110E] border border-[#39FF14]/15 animate-pulse" />
            <div className="h-28 rounded-xl bg-[#0B110E] border border-[#39FF14]/15 animate-pulse" />
            <div className="h-28 rounded-xl bg-[#0B110E] border border-[#39FF14]/15 animate-pulse" />
            <div className="h-28 rounded-xl bg-[#0B110E] border border-[#39FF14]/15 animate-pulse" />
          </div>
        </div>
      ) : (
        <>
          {activeView === 'dashboard' && (
            <DashboardView
              session={session}
              expenses={expenses}
              monthlyBudget={monthlyBudget}
              onUpdateExpense={handleUpdateExpense}
              onDeleteExpense={handleDeleteExpense}
              onNavigate={setActiveView}
            />
          )}
          {activeView === 'add-expense' && (
            <AddExpenseView
              onAddExpense={handleAddExpense}
              onNavigate={setActiveView}
            />
          )}
          {activeView === 'transactions' && (
            <TransactionsView
              expenses={expenses}
              onUpdateExpense={handleUpdateExpense}
              onDeleteExpense={handleDeleteExpense}
              onNavigate={setActiveView}
            />
          )}
          {activeView === 'analytics' && (
            <AnalyticsView expenses={expenses} onNavigate={setActiveView} />
          )}
          {activeView === 'budget' && (
            <BudgetView
              expenses={expenses}
              monthlyBudget={monthlyBudget}
              onUpdateBudget={handleUpdateBudget}
            />
          )}
        </>
      )}
    </SidebarLayout>
  );
}
