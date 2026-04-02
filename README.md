# Fintrac — Personal Finance Dashboard

A clean, interactive finance dashboard for tracking income, expenses, and spending patterns. Built as a frontend assessment submission.

---

## Getting Started

```bash
cd fintrac
npm install
npm run dev
```

Then open http://localhost:5173 in your browser.

---

## What's Inside

**Dashboard** — The main overview. Shows your total balance, income, expenses, and savings rate — all with animated number countups on load. There's a line chart tracking how balance grew from October 2025 to March 2026, a donut chart breaking down spending by category, and a list of recent transactions at the bottom.

**Transactions** — A full table of all 72 transactions. You can search by merchant name or category, filter by type, category, or month, and sort by date or amount. In Admin mode, you can also add new entries, edit existing ones, or delete them. The net total of whatever's currently filtered is shown right in the subtitle.

**Insights** — Auto-generated observations from the data. Tells you your biggest spending category, whether spending went up or down compared to last month, your savings rate, and how much you're spending on subscriptions. Includes bar charts, category progress bars, and a day-of-week spending pattern too.

---

## Roles

Use the dropdown in the top right to switch between Viewer and Admin.

| What you can do | Viewer | Admin |
|---|---|---|
| Browse dashboard, transactions, insights | Yes | Yes |
| Add a transaction | No | Yes |
| Edit a transaction | No | Yes |
| Delete a transaction | No | Yes |
| Export data as CSV | No | Yes |

There's no backend — everything is handled in the browser. The role you pick is saved across refreshes.

---

## Design Decisions

**Two themes, both done properly.** The default is a warm light theme that feels like a real fintech product rather than a generic dashboard. There's also a dark mode accessible from the topbar, and your preference is saved. Both themes use the same set of colour variables, so switching is instant with no visual glitches.

**Indian rupee data over six real months.** All amounts are in ₹ with merchant names like Swiggy, BESCOM, DMart, and Rapido. The data covers October 2025 to March 2026 — six real completed months that sit in the past from today. It's meant to feel like actual personal finance data, not Lorem Ipsum with numbers.

**Numbers count up when you land on the page.** The summary cards don't just show a value instantly. They count up from zero with a smooth animation. It's a small thing, but it makes the page feel more alive.

**All state is handled in one place, without Redux.** The app uses React's built-in tools to manage everything — transactions, your current role, filters, dark mode, and toast notifications. It all saves to the browser automatically, and a version number is stored alongside it so outdated cached data gets cleared cleanly when anything changes.

**Charts and summaries are always calculated fresh.** Nothing is stored twice. Every chart, card, and insight is computed directly from the transactions list whenever it's needed. So if you add or delete a transaction, everything updates immediately.

**A loading screen appears before data shows up.** When you first open the app, a brief loading state shows placeholder shimmer blocks before the real content appears. This mirrors how real apps behave when waiting for a server response.

**Category icons use short text labels, not emoji.** Each category gets a two-letter label like FD for Food, TR for Transport, SH for Shopping. Emoji look different across devices and can be hard to read at small sizes, so this approach is cleaner and more consistent.

---

## Tech Stack

- React 18 with Vite
- Recharts for all charts
- React Router for page navigation
- Plain CSS with custom colour variables — no frameworks
- Lucide React for icons
- Browser localStorage for saving data between sessions

---

## Project Structure

```
src/
├── components/
│   ├── cards/          Summary card with countup animation
│   ├── layout/         Sidebar and Topbar with dark mode toggle
│   ├── transactions/   Add and edit transaction form
│   └── ui/             Toast notifications
├── context/
│   └── AppContext.jsx  All global state, dark mode, mock loading, localStorage
├── data/
│   └── transactions.js 72 hardcoded transactions from Oct 2025 to Mar 2026
├── pages/
│   ├── Dashboard.jsx
│   ├── Transactions.jsx
│   └── Insights.jsx
└── utils/
    └── dataHelpers.js  All data calculations, insight generation, and formatting
```

---

## A Few Notes

- The transaction data is hardcoded and covers October 2025 to March 2026. The "vs last month" comparison is anchored to March 2026.
- Switching roles is done through the dropdown in the topbar — there's no real login system.
- Anything you add in Admin mode is saved in the browser and stays there on refresh.
- Your dark mode preference is also saved and restored when you come back.

