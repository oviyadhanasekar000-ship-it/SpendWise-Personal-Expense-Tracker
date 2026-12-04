import React, { useState } from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  History,
  BarChart3,
  Wallet,
  LogOut,
  Menu,
  X,
  Terminal,
} from 'lucide-react';
import { AppView, UserSession } from '../types/expense';

interface SidebarLayoutProps {
  session: UserSession;
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: AppView;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Dashboard', icon: LayoutDashboard },
  { id: 'add-expense', label: 'Add Expense', shortLabel: 'Add', icon: PlusCircle },
  { id: 'transactions', label: 'Transactions', shortLabel: 'Transactions', icon: History },
  { id: 'analytics', label: 'Analytics', shortLabel: 'Analytics', icon: BarChart3 },
  { id: 'budget', label: 'Monthly Budget', shortLabel: 'Budget', icon: Wallet },
];

const VIEW_TITLES: Record<AppView, string> = {
  dashboard: 'Dashboard Overview',
  'add-expense': 'Add Expense',
  transactions: 'Transaction History',
  analytics: 'Spending Analytics',
  budget: 'Monthly Budget',
};

export const SidebarLayout: React.FC<SidebarLayoutProps> = ({
  session,
  activeView,
  onNavigate,
  onLogout,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#050807] text-[#E6EFEA] flex flex-col md:flex-row">
      {/* Desktop & Tablet Sidebar (always visible from md: 768px+) */}
      <aside className="hidden md:flex md:flex-col md:w-56 lg:w-64 md:shrink-0 bg-[#080D0A] border-r border-[#39FF14]/20 min-h-screen sticky top-0 h-screen">
        <div className="px-5 lg:px-6 py-5 border-b border-[#39FF14]/15 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#39FF14]/10 border border-[#39FF14]/40 flex items-center justify-center text-[#39FF14]">
            <Terminal className="w-4 h-4" />
          </div>
          <span className="font-mono text-lg font-bold tracking-tight text-[#E6EFEA] whitespace-nowrap">
            Spend<span className="text-[#39FF14]">Wise</span>
          </span>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 px-3 py-5 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39FF14]/60 ${
                  isActive
                    ? 'bg-[#39FF14]/12 text-[#39FF14] border border-[#39FF14]/40 font-mono'
                    : 'text-[#A3B3AA] hover:text-[#E6EFEA] hover:bg-[#101814] border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#39FF14]/15 space-y-3">
          <div className="px-2">
            <p className="text-sm font-medium text-[#E6EFEA] truncate">
              {session.name}
            </p>
            <p className="text-xs text-[#8D9B93]">Local Demo Storage</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-[#39FF14]/25 bg-[#050807] hover:border-[#EF4444]/60 hover:text-[#FCA5A5] px-4 py-2 text-xs font-mono font-medium text-[#A3B3AA] transition-colors whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header + Always-Visible Navigation Strip (< 768px) */}
      <header className="md:hidden sticky top-0 z-30 bg-[#080D0A]/95 backdrop-blur border-b border-[#39FF14]/20">
        <div className="px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="p-1.5 rounded-lg border border-[#39FF14]/25 text-[#39FF14] hover:bg-[#39FF14]/10 transition-colors"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="font-mono text-base font-bold text-[#E6EFEA] whitespace-nowrap">
              Spend<span className="text-[#39FF14]">Wise</span>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeView !== 'transactions' && (
              <button
                type="button"
                onClick={() => handleNavClick('transactions')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#39FF14]/35 bg-[#050807] text-[#E6EFEA] font-mono text-xs font-medium px-2.5 py-1.5 whitespace-nowrap"
              >
                <History className="w-3.5 h-3.5 text-[#39FF14]" />
                <span>Transactions</span>
              </button>
            )}
            {activeView !== 'add-expense' && (
              <button
                type="button"
                onClick={() => handleNavClick('add-expense')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#39FF14] text-[#050807] font-mono text-xs font-semibold px-2.5 py-1.5 whitespace-nowrap"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            )}
          </div>
        </div>

        <nav
          aria-label="Mobile quick navigation"
          className="px-3 pb-2 flex items-center gap-1.5 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-[#39FF14]/15 text-[#39FF14] border border-[#39FF14]/45 font-semibold'
                    : 'text-[#A3B3AA] border border-transparent hover:text-[#E6EFEA]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[#080D0A] border-r border-[#39FF14]/25 flex flex-col h-full">
            <div className="px-5 py-4 border-b border-[#39FF14]/15 flex items-center justify-between">
              <span className="font-mono text-lg font-bold text-[#E6EFEA]">
                Spend<span className="text-[#39FF14]">Wise</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-lg text-[#A3B3AA] hover:text-[#E6EFEA]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav className="flex-1 p-3 space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#39FF14]/12 text-[#39FF14] border border-[#39FF14]/40 font-mono'
                        : 'text-[#A3B3AA] hover:text-[#E6EFEA] hover:bg-[#101814] border border-transparent'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-[#39FF14]/15 space-y-3">
              <div>
                <p className="text-sm font-medium text-[#E6EFEA] truncate">
                  {session.name}
                </p>
                <p className="text-xs text-[#8D9B93]">Local Demo Storage</p>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-[#39FF14]/25 bg-[#050807] px-4 py-2 text-xs font-mono font-medium text-[#A3B3AA]"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Desktop & Tablet Top Header */}
        <header className="hidden md:flex items-center justify-between gap-6 px-6 lg:px-8 py-4 border-b border-[#39FF14]/15 bg-[#050807]">
          <div className="flex items-center gap-2 text-sm text-[#8D9B93] whitespace-nowrap">
            <span>SpendWise</span>
            <span aria-hidden="true">/</span>
            <span className="font-mono text-[#E6EFEA] font-medium">
              {VIEW_TITLES[activeView]}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeView !== 'transactions' && (
              <button
                type="button"
                onClick={() => handleNavClick('transactions')}
                className="inline-flex items-center gap-2 rounded-lg border border-[#39FF14]/35 bg-[#0B110E] hover:border-[#39FF14]/70 text-[#E6EFEA] font-mono text-xs font-medium px-3.5 py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <History className="w-3.5 h-3.5 text-[#39FF14]" />
                <span>Transactions</span>
              </button>
            )}
            {activeView !== 'add-expense' && (
              <button
                type="button"
                onClick={() => handleNavClick('add-expense')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#39FF14] hover:bg-[#52FF33] text-[#050807] font-mono text-xs font-semibold px-4 py-2 transition-colors whitespace-nowrap shrink-0 neon-glow-sm cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add Expense</span>
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
