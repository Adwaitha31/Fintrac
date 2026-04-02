import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import { Wallet, TrendingUp, TrendingDown, Percent, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import SummaryCard from '../components/cards/SummaryCard';
import {
  getSummaryStats,
  getCurrentMonthStats,
  groupByMonth,
  getSpendingByCategory,
  getBalanceTrend,
  formatCurrency,
  formatDate,
} from '../utils/dataHelpers';

const CATEGORY_ICONS = {
  'Food & Dining': 'FD',
  'Transport': 'TR',
  'Entertainment': 'EN',
  'Shopping': 'SH',
  'Utilities': 'UT',
  'Healthcare': 'HC',
  'Salary': 'SA',
  'Freelance': 'FL',
  'Subscriptions': 'SB',
  'Travel': 'TV',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 8,
        padding: '8px 12px',
        fontSize: 12,
        boxShadow: 'var(--shadow)',
      }}>
        <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>{label}</div>
        {payload.map((p) => (
          <div key={p.dataKey} style={{ color: p.color }}>
            {p.name}: {formatCurrency(p.value)}
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { state, apiLoading } = useApp();
  const navigate = useNavigate();
  const { transactions } = state;

  const stats = getSummaryStats(transactions);
  const monthStats = getCurrentMonthStats(transactions);
  const balanceTrend = getBalanceTrend(transactions);
  const spendingByCategory = getSpendingByCategory(transactions);
  const topCategories = spendingByCategory.slice(0, 5);
  const totalExp = spendingByCategory.reduce((s, c) => s + c.value, 0);

  const recentTx = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);

  if (apiLoading) {
    return (
      <div className="page fade-in">
        <div className="page-header">
          <div className="skeleton" style={{ width: 200, height: 28, marginBottom: 8 }} />
          <div className="skeleton" style={{ width: 280, height: 16 }} />
        </div>
        <div className="grid-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="summary-card">
              <div className="skeleton" style={{ width: 80, height: 12, marginBottom: 12 }} />
              <div className="skeleton" style={{ width: 120, height: 28, marginBottom: 8 }} />
              <div className="skeleton" style={{ width: 60, height: 16 }} />
            </div>
          ))}
        </div>
        <div className="grid-2">
          {[1,2].map(i => <div key={i} className="card skeleton" style={{ height: 260 }} />)}
        </div>
        <div className="card">
          <div className="skeleton" style={{ width: 160, height: 16, marginBottom: 20 }} />
          {[...Array(4)].map((_, i) => (
            <div key={i} style={{ display: 'flex', gap: 12, padding: '8px 6px', alignItems: 'center' }}>
              <div className="skeleton" style={{ width: 32, height: 32, borderRadius: 6 }} />
              <div style={{ flex: 1 }}>
                <div className="skeleton" style={{ width: '60%', height: 13, marginBottom: 5 }} />
                <div className="skeleton" style={{ width: '40%', height: 11 }} />
              </div>
              <div className="skeleton" style={{ width: 70, height: 13 }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="page fade-in">
      <div className="page-header">
        <h1 className="page-title">Good evening</h1>
        <p className="page-subtitle">Here's a snapshot of your finances — Oct 2025 to Mar 2026.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid-4">
        <SummaryCard
          label="Total Balance"
          value={stats.balance}
          icon={Wallet}
          iconBg="var(--bg-alt)"
        />
        <SummaryCard
          label="Total Income"
          value={stats.totalIncome}
          colorClass="income-color"
          icon={TrendingUp}
          iconBg="var(--income-bg)"
          change={monthStats.incomeChange}
          changeLabel="vs last month"
        />
        <SummaryCard
          label="Total Expenses"
          value={stats.totalExpense}
          colorClass="expense-color"
          icon={TrendingDown}
          iconBg="var(--expense-bg)"
          change={monthStats.expenseChange}
          changeLabel="vs last month"
        />
        <SummaryCard
          label="Savings Rate"
          value={stats.savingsRate}
          prefix=""
          icon={Percent}
          iconBg="var(--accent-light)"
          changeLabel="of total income saved"
        />
      </div>

      {/* Charts Row */}
      <div className="grid-2">
        {/* Balance Trend */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Balance Trend</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Running cumulative balance</span>
          </div>
          <div className="chart-wrapper" style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={balanceTrend} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="balanceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4338ca" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#4338ca" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="balance" name="Balance" stroke="#4338ca" strokeWidth={2} fill="url(#balanceGrad)" dot={{ r: 3, fill: '#4338ca', strokeWidth: 0 }} activeDot={{ r: 5, fill: '#4338ca', strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Spending Breakdown */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Spending Breakdown</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>By category</span>
          </div>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <div style={{ width: 130, height: 130, flexShrink: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={topCategories}
                    cx="50%" cy="50%"
                    innerRadius={38}
                    outerRadius={58}
                    paddingAngle={2}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {topCategories.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v) => formatCurrency(v)}
                    contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid var(--border)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="donut-legend">
              {topCategories.map((c) => (
                <div key={c.name} className="donut-legend-item">
                  <div className="donut-legend-dot" style={{ background: c.color }} />
                  <span className="donut-legend-name">{c.name}</span>
                  <span className="donut-legend-value">{formatCurrency(c.value)}</span>
                  <span className="donut-legend-pct">{((c.value / totalExp) * 100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Recent Transactions</span>
          <span className="card-action" onClick={() => navigate('/transactions')} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            View all <ArrowRight size={12} />
          </span>
        </div>
        <div className="mini-tx-list">
          {recentTx.map((tx) => (
            <div key={tx.id} className="mini-tx-item">
              <div
                className="mini-tx-icon"
                style={{
                  background: tx.type === 'income' ? 'var(--income-bg)' : 'var(--bg-alt)',
                }}
              >
                <span style={{
                  fontSize: 9, fontWeight: 800, letterSpacing: '0.03em',
                  color: tx.type === 'income' ? 'var(--income)' : 'var(--text-muted)',
                }}>
                  {CATEGORY_ICONS[tx.category] || 'TX'}
                </span>
              </div>
              <div className="mini-tx-info">
                <div className="mini-tx-merchant">{tx.merchant}</div>
                <div className="mini-tx-date">{formatDate(tx.date)} · {tx.category}</div>
              </div>
              <div className={`mini-tx-amount ${tx.type}`}>
                {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
