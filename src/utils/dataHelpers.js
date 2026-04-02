import { CATEGORY_COLORS } from '../data/transactions';

// Format currency in INR
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

// Format date to readable string
export const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

// Get month label
export const getMonthLabel = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
};

// Group transactions by month
export const groupByMonth = (transactions) => {
  const grouped = {};
  transactions.forEach((t) => {
    const key = t.date.slice(0, 7); // YYYY-MM
    if (!grouped[key]) grouped[key] = { income: 0, expense: 0, month: key };
    if (t.type === 'income') grouped[key].income += t.amount;
    else grouped[key].expense += t.amount;
  });
  return Object.values(grouped).sort((a, b) => a.month.localeCompare(b.month));
};

// Spending by category (expenses only)
export const getSpendingByCategory = (transactions) => {
  const grouped = {};
  transactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      if (!grouped[t.category]) grouped[t.category] = 0;
      grouped[t.category] += t.amount;
    });
  return Object.entries(grouped)
    .map(([name, value]) => ({ name, value, color: CATEGORY_COLORS[name] || '#94a3b8' }))
    .sort((a, b) => b.value - a.value);
};

// Compute summary stats
export const getSummaryStats = (transactions) => {
  const totalIncome = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const balance = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? ((balance / totalIncome) * 100).toFixed(1) : 0;
  return { totalIncome, totalExpense, balance, savingsRate };
};

// Get current month stats
export const getCurrentMonthStats = (transactions) => {
  const now = new Date('2026-03-30'); // fixed for mock data (last transaction in range)
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const lastMonth = `${now.getFullYear()}-${String(now.getMonth()).padStart(2, '0')}`;

  const thisMonthTx = transactions.filter((t) => t.date.startsWith(thisMonth));
  const lastMonthTx = transactions.filter((t) => t.date.startsWith(lastMonth));

  const thisIncome = thisMonthTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const thisExpense = thisMonthTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const lastIncome = lastMonthTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const lastExpense = lastMonthTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  const incomeChange = lastIncome > 0 ? (((thisIncome - lastIncome) / lastIncome) * 100).toFixed(1) : 0;
  const expenseChange = lastExpense > 0 ? (((thisExpense - lastExpense) / lastExpense) * 100).toFixed(1) : 0;

  return { thisIncome, thisExpense, incomeChange, expenseChange };
};

// Generate smart insights from data
export const generateInsights = (transactions) => {
  const insights = [];
  const byCategory = getSpendingByCategory(transactions);
  const monthlyData = groupByMonth(transactions);

  if (byCategory.length > 0) {
    const top = byCategory[0];
    const total = byCategory.reduce((s, c) => s + c.value, 0);
    const pct = ((top.value / total) * 100).toFixed(0);
    insights.push({
      icon: 'TOP',
      title: `${top.name} is your biggest spend`,
      description: `${pct}% of total expenses — ${formatCurrency(top.value)} in the selected period.`,
      type: 'warning',
    });
  }

  if (monthlyData.length >= 2) {
    const latest = monthlyData[monthlyData.length - 1];
    const prev = monthlyData[monthlyData.length - 2];
    const diff = latest.expense - prev.expense;
    const sign = diff > 0 ? 'up' : 'down';
    insights.push({
      icon: diff > 0 ? 'UP' : 'DOWN',
      title: `Spending ${sign} this month`,
      description: `Expenses ${sign === 'up' ? 'increased' : 'decreased'} by ${formatCurrency(Math.abs(diff))} compared to last month.`,
      type: diff > 0 ? 'caution' : 'positive',
    });
  }

  const totalIncome = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

  if (savingsRate > 0) {
    insights.push({
      icon: 'SAVE',
      title: `You're saving ${savingsRate.toFixed(1)}% of income`,
      description: savingsRate >= 20
        ? 'Great job! You are above the recommended 20% savings threshold.'
        : 'Try to push savings above 20% for better financial health.',
      type: savingsRate >= 20 ? 'positive' : 'caution',
    });
  }

  const subscriptions = transactions.filter((t) => t.category === 'Subscriptions' && t.type === 'expense');
  if (subscriptions.length > 0) {
    const total = subscriptions.reduce((s, t) => s + t.amount, 0);
    insights.push({
      icon: 'SUB',
      title: `${formatCurrency(total)} spent on subscriptions`,
      description: `Across ${subscriptions.length} subscription charges. Review if all are actively used.`,
      type: 'info',
    });
  }

  return insights;
};

// Balance over time (cumulative)
export const getBalanceTrend = (transactions) => {
  const sorted = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
  let running = 0;
  const byMonth = {};
  sorted.forEach((t) => {
    const month = t.date.slice(0, 7);
    running += t.type === 'income' ? t.amount : -t.amount;
    byMonth[month] = running;
  });
  return Object.entries(byMonth).map(([month, balance]) => ({
    month: new Date(month + '-01').toLocaleDateString('en-IN', { month: 'short' }),
    balance,
  }));
};
