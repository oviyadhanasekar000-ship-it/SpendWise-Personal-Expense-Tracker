# SpendWise – Personal Expense Tracker

A futuristic, cyberpunk terminal-inspired personal expense tracking web application built with React, TypeScript, Vite, Tailwind CSS, and Recharts. Designed as a clean, responsive financial control dashboard for tracking daily expenses in Indian Rupees (`₹`), managing monthly budgets, and visualizing spending patterns.

> **Data Persistence Notice:** The current version runs in **Local Demo Mode** using browser `localStorage` for expense records and monthly budget settings (and `sessionStorage` for the active demo workspace session). It does **not** yet connect to Firebase Authentication or Cloud Firestore, and no passwords are stored locally.

---

## Project Overview

SpendWise provides a structured, dark-mode financial dashboard (`#050807` background with `#39FF14` neon-green accents) focused on everyday personal expense management. Unauthenticated visitors start on the Login and Registration screen, where client-side validation and Firebase setup instructions are presented alongside a one-click Local Demo Workspace entry to test the complete application.

---

## Technologies Used

Based on the actual project dependencies and source code:

- **React 19** (`react`, `react-dom`) — Component-based UI and client state management
- **TypeScript** (`typescript`) — Static typing across data models, storage helpers, and UI components
- **Vite** (`vite`, `@vitejs/plugin-react`) — Fast development server and production bundler
- **Tailwind CSS v4** (`tailwindcss`, `@tailwindcss/vite`, `autoprefixer`) — Utility-first styling and responsive layout
- **Recharts** (`recharts`) — Responsive monthly bar chart and category doughnut chart
- **Lucide React** (`lucide-react`) — Interface icons
- **Google Fonts** (`JetBrains Mono` & `Plus Jakarta Sans`, loaded in `index.html`) — Monospace tabular numerals/headings paired with readable sans-serif body text
- **Web Storage API** (`localStorage` & `sessionStorage`) — Client-side demo persistence for expenses, budget, and active workspace session

---

## Main Features

### 1. Login & Registration (`src/components/AuthView.tsx`)
- Tabbed **Sign In** and **Create Account** forms with client-side validation (name length, email format, minimum 6-character password, and confirm-password matching).
- Show/hide password visibility toggles on all password fields.
- Honest Firebase status notice explaining that cloud authentication is not yet provisioned (no fake login and no passwords stored in `localStorage`).
- **Local Demo Workspace** entry (with optional display name) to access the protected dashboard and sign out back to the auth screen.

### 2. Protected Dashboard (`src/components/DashboardView.tsx`)
- Personalized welcome header displaying the active user's name.
- Four summary KPI cards: **Month Expenses**, **Monthly Budget**, **Remaining Budget**, and **Transactions** count.
- Monthly budget utilization progress bar and automatic overspend warning banner when expenses exceed the budget.
- **Recent Transactions** list displaying the 5 newest entries with category, date, and `₹` amount.

### 3. Add Expense (`src/components/AddExpenseView.tsx`)
- Simple validated form with expense title/description (up to 100 characters), amount in Indian Rupees (`₹`), category selection (`Food`, `Travel`, `Shopping`, `Education`, `Bills`, `Entertainment`, `Health`, `Other`), and date picker.
- Inline validation messages and a confirmation banner upon saving.

### 4. Transaction History (`src/components/TransactionsView.tsx`)
- Complete list of recorded expenses (table view on desktop, card rows on mobile) with a live filtered total.
- Search by expense title, filter by category, and sort by date (`Newest First` / `Oldest First`) or amount (`High to Low` / `Low to High`).
- Edit modal for updating any existing transaction and a confirmation dialog before deleting an expense.
- Empty states for both zero recorded expenses and unmatched filter queries.

### 5. Spending Analytics (`src/components/AnalyticsView.tsx`)
- **Monthly Spending Bar Chart** (last 6 months) built with Recharts.
- **Category Breakdown Doughnut Chart** with a **This Month / All Time** toggle and a tabular legend showing percentage shares and `₹` totals.
- Automatically updates whenever expenses are added, edited, or deleted.

### 6. Monthly Budget (`src/components/BudgetView.tsx`)
- Set or update the monthly budget in `₹` with validation and quick preset buttons (`₹5,000`, `₹10,000`, `₹15,000`, `₹25,000`).
- Displays allocated budget, current month amount spent, remaining or overspent amount, and a color-coded utilization progress bar.
- Warning alerts when spending approaches (`>= 80%`) or exceeds (`> 100%`) the monthly limit, plus a current-month spending breakdown by category.

---

## Project Folder Structure

```text
.
├── .env.example
├── .gitignore
├── README.md
├── bun.lock
├── index.html
├── metadata.json
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── components/
    │   ├── AddExpenseView.tsx
    │   ├── AnalyticsView.tsx
    │   ├── AuthView.tsx
    │   ├── BudgetView.tsx
    │   ├── DashboardView.tsx
    │   ├── SidebarLayout.tsx
    │   └── TransactionsView.tsx
    ├── services/
    │   └── expenseStore.ts
    └── types/
        └── expense.ts
```

---

## Installation Instructions

1. **Clone the repository:**
   ```bash
   git clone <your-repository-url>
   cd <repository-folder>
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

---

## Running Locally

Use the scripts defined in `package.json`:

- **Start the development server** (runs Vite on port `3000`, accessible at `http://localhost:3000`):
  ```bash
  npm run dev
  ```

- **Run TypeScript type-checking:**
  ```bash
  npm run lint
  ```

- **Build the production bundle:**
  ```bash
  npm run build
  ```

- **Preview the production build locally:**
  ```bash
  npm run preview
  ```

- **Clean build output:**
  ```bash
  npm run clean
  ```

---

## Current Limitations & Storage Details

- **Local Demo Storage:** All expenses (`spendwise_demo_expenses_v1`) and monthly budget settings (`spendwise_demo_budget_v1`) are stored locally in your browser's `localStorage`. On first launch, a set of sample expenses is seeded so charts and tables can be evaluated immediately; all entries can be edited or deleted.
- **No Cloud Backend Yet:** Firebase Authentication and Cloud Firestore are not yet configured in this version. To enable multi-device cloud accounts and private per-user Firestore persistence in a future update, provision a Firebase project, enable the Email/Password provider in Firebase Authentication, and connect the Firebase SDK with user-scoped Firestore security rules.

## Assignment 4 - Git Workflow
This project demonstrates Git branching, commits, merging and version control.
