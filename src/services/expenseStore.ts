import { Expense, ExpenseCategory, UserSession } from '../types/expense';

const SESSION_KEY = 'spendwise_demo_session_v1';
const EXPENSES_KEY = 'spendwise_demo_expenses_v1';
const BUDGET_KEY = 'spendwise_demo_budget_v1';

const DEFAULT_MONTHLY_BUDGET = 15000;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function getRelativeDateISO(monthsAgo: number, day: number): string {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
  const daysInMonth = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  const clampedDay = Math.min(day, daysInMonth);
  return `${target.getFullYear()}-${pad2(target.getMonth() + 1)}-${pad2(clampedDay)}`;
}

function createSeedExpenses(userId: string): Expense[] {
  const nowIso = new Date().toISOString();
  const currentDay = new Date().getDate();
  const d1 = Math.max(1, currentDay - 1);
  const d2 = Math.max(1, currentDay - 3);

  const items: Array<{
    id: string;
    title: string;
    description: string;
    amount: number;
    category: ExpenseCategory;
    date: string;
  }> = [
    {
      id: 'exp-seed-1',
      title: 'Campus Canteen Lunch & Coffee',
      description: 'Afternoon thali meal and cold brew between lectures.',
      amount: 240,
      category: 'Food',
      date: getRelativeDateISO(0, currentDay),
    },
    {
      id: 'exp-seed-2',
      title: 'Metro Card Recharge',
      description: 'Monthly smart card top-up for daily college commute.',
      amount: 600,
      category: 'Travel',
      date: getRelativeDateISO(0, d1),
    },
    {
      id: 'exp-seed-3',
      title: 'Operating Systems Textbook & Lab Manual',
      description: 'Printed lab workbook and reference textbook from campus store.',
      amount: 1450,
      category: 'Education',
      date: getRelativeDateISO(0, d2),
    },
    {
      id: 'exp-seed-4',
      title: 'Broadband & Mobile Data Plan',
      description: 'Monthly fiber internet and 5G recharge.',
      amount: 999,
      category: 'Bills',
      date: getRelativeDateISO(0, 1),
    },
    {
      id: 'exp-seed-5',
      title: 'Pharmacy & Vitamin Supplements',
      description: 'Multivitamins and basic first-aid supplies.',
      amount: 520,
      category: 'Health',
      date: getRelativeDateISO(1, 18),
    },
    {
      id: 'exp-seed-6',
      title: 'Weekend Movie Tickets',
      description: 'Evening show tickets and snacks with friends.',
      amount: 680,
      category: 'Entertainment',
      date: getRelativeDateISO(1, 11),
    },
    {
      id: 'exp-seed-7',
      title: 'Mechanical Keyboard Keycaps',
      description: 'PBT replacement keycap set for coding setup.',
      amount: 1890,
      category: 'Shopping',
      date: getRelativeDateISO(2, 22),
    },
    {
      id: 'exp-seed-8',
      title: 'Semester Reference Guides',
      description: 'Database management and computer networks exam guides.',
      amount: 1200,
      category: 'Education',
      date: getRelativeDateISO(2, 9),
    },
    {
      id: 'exp-seed-9',
      title: 'Hostel Mess & Snacks',
      description: 'Monthly hostel mess subscription and late-night snacks.',
      amount: 3100,
      category: 'Food',
      date: getRelativeDateISO(3, 14),
    },
  ];

  return items.map((item) => ({
    ...item,
    userId,
    createdAt: nowIso,
    updatedAt: nowIso,
  }));
}

function deduplicateExpenses(expenses: Expense[]): Expense[] {
  const seen = new Set<string>();
  const unique: Expense[] = [];
  for (const item of expenses) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      unique.push(item);
    }
  }
  return unique;
}

export function getStoredSession(): UserSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserSession>;
    if (
      typeof parsed.userId === 'string' &&
      typeof parsed.name === 'string' &&
      parsed.mode === 'demo'
    ) {
      return {
        userId: parsed.userId,
        name: parsed.name,
        mode: 'demo',
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function startDemoSession(name: string): UserSession {
  const cleanName = name.trim() || 'Student Demo';
  const session: UserSession = {
    userId: 'demo-workspace',
    name: cleanName.slice(0, 48),
    mode: 'demo',
  };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function clearSession(): void {
  sessionStorage.removeItem(SESSION_KEY);
}

export function loadExpenses(userId: string): Expense[] {
  try {
    const raw = localStorage.getItem(EXPENSES_KEY);
    if (raw === null) {
      const seeded = createSeedExpenses(userId);
      localStorage.setItem(EXPENSES_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const normalized: Expense[] = [];
    for (const item of parsed) {
      if (
        item &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.amount === 'number' &&
        Number.isFinite(item.amount) &&
        typeof item.category === 'string' &&
        typeof item.date === 'string'
      ) {
        normalized.push({
          id: item.id,
          userId: typeof item.userId === 'string' ? item.userId : userId,
          title: item.title,
          description: typeof item.description === 'string' ? item.description : '',
          amount: item.amount,
          category: item.category as ExpenseCategory,
          date: item.date,
          createdAt:
            typeof item.createdAt === 'string'
              ? item.createdAt
              : new Date().toISOString(),
          updatedAt:
            typeof item.updatedAt === 'string'
              ? item.updatedAt
              : new Date().toISOString(),
        });
      }
    }
    return deduplicateExpenses(normalized);
  } catch {
    return [];
  }
}

export function saveExpenses(expenses: Expense[]): void {
  const unique = deduplicateExpenses(expenses);
  localStorage.setItem(EXPENSES_KEY, JSON.stringify(unique));
}

export function loadMonthlyBudget(): number {
  try {
    const raw = localStorage.getItem(BUDGET_KEY);
    if (raw === null) {
      localStorage.setItem(BUDGET_KEY, String(DEFAULT_MONTHLY_BUDGET));
      return DEFAULT_MONTHLY_BUDGET;
    }
    const val = Number(raw);
    if (Number.isFinite(val) && val > 0) {
      return val;
    }
    return DEFAULT_MONTHLY_BUDGET;
  } catch {
    return DEFAULT_MONTHLY_BUDGET;
  }
}

export function saveMonthlyBudget(amount: number): void {
  localStorage.setItem(BUDGET_KEY, String(amount));
}
