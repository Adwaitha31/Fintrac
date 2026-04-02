# Fintrac — Personal Finance Dashboard

A clean, interactive finance dashboard built to help users track income, expenses, and spending patterns. Designed with intentionality — not just functionality.

---

## Getting Started

```bash
cd fintrac
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## What's Inside

### Three Core Pages

**Dashboard** — The overview. Four summary cards (Total Balance, Income, Expenses, Savings Rate) with animated number countups. A running balance trend chart shows how your net worth grew month-over-month. A donut chart breaks down spending by category. Recent transactions are listed at the bottom with a quick link to the full view.

**Transactions** — A full table of all 72 mock transactions. Real-time search across merchant names and categories. Filter by transaction type (income/expense) or category. Sort by date or amount in either direction. In Admin mode, you can add new transactions, edit existing ones, or delete them. Net balance of the filtered view is shown inline.

**Insights** — Four auto-generated smart observations drawn from the data (top spending category, month-over-month change, savings rate, subscription audit). A grouped bar chart compares income vs expenses month by month. Category spending is shown as proportional progress bars. A day-of-week chart surfaces spending patterns. A savings rate gauge shows progress toward the 20% financial health target.

---

## Role-Based UI

Switch roles using the dropdown in the top-right corner.

| Feature | Viewer | Admin |
|---|---|---|
| View dashboard, transactions, insights | ✅ | ✅ |
| Add transaction | ❌ | ✅ |
| Edit transaction | ❌ | ✅ |
| Delete transaction | ❌ | ✅ |
| Export as CSV | ❌ | ✅ |

No backend involved — roles are managed in React Context and persisted to localStorage. The UI adapts: admin gets an "Add Transaction" button and action columns in the table; viewers see a clean read-only experience.

---

## Design Decisions

**Light theme, warm off-white background.** The palette (`#f5f4f0` background, `#ffffff` cards, `#4338ca` accent) was chosen to feel like a real fintech product (Stripe, Mercury) rather than a typical dark-mode dashboard. Dark themes with glassmorphism have become a cliché. Getting a clean light theme right takes more thought.

**Indian rupee mock data.** All amounts are in ₹ with real-sounding merchant names (Swiggy, BESCOM, DMart, Rapido). This makes the data feel grounded rather than generic placeholder text.

**Animated countups on load.** The summary card values don't just appear — they count up from zero using `requestAnimationFrame` with an ease-out curve. A small detail that makes the dashboard feel alive and intentional.

**Context + useReducer, not Redux.** The state requirements here don't justify Redux's boilerplate. A single AppContext with a typed reducer handles transactions, role, filters, and toasts cleanly. All state persists to localStorage automatically.

**Derived data, not stored state.** Charts, summaries, and insights are computed fresh from the transactions array via utility functions in `dataHelpers.js`. There's no duplicate state to keep in sync — the source of truth is the transactions list.

---

## Tech Stack

- **React 18** with **Vite**
- **Recharts** for all charts
- **React Router v6** for client-side routing
- **Vanilla CSS** with custom properties (no utility framework)
- **Lucide React** for icons
- **localStorage** for persistence

---

## Project Structure

```
src/
├── components/
│   ├── cards/          SummaryCard (with countup animation)
│   ├── layout/         Sidebar, Topbar
│   ├── transactions/   TransactionModal (add/edit form)
│   └── ui/             Toast
├── context/
│   └── AppContext.jsx  (global state, reducer, localStorage sync)
├── data/
│   └── transactions.js (72 mock transactions, Jan–Jun 2025)
├── pages/
│   ├── Dashboard.jsx
│   ├── Transactions.jsx
│   └── Insights.jsx
└── utils/
    └── dataHelpers.js  (aggregation, insights engine, formatters)
```

---

## Assumptions

- Data is fixed to Jan–Jun 2025 for demonstration purposes. The "current month" comparisons are anchored to June 2025.
- No authentication flow — role switching via dropdown is a frontend simulation only.
- All data added via the Admin form persists in localStorage between page refreshes.
