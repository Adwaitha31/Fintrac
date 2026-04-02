import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  RadialBarChart, RadialBar,
} from 'recharts';
import { useApp } from '../context/AppContext';
import {
  groupByMonth,
  getSpendingByCategory,
  generateInsights,
  getSummaryStats,
  formatCurrency,
} from '../utils/dataHelpers';

const MONTHS = { '2025-10': 'Oct', '2025-11': 'Nov', '2025-12': 'Dec', '2026-01': 'Jan', '2026-02': 'Feb', '2026-03': 'Mar' };

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 12px', fontSize: 12, boxShadow: 'var(--shadow)' }}>
        <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>{label}</div>
        {payload.map((p) => (
          <div key={p.name} style={{ color: p.fill || p.color, marginBottom: 2 }}>
            {p.name}: {formatCurrency(p.value)}
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function Insights() {
  const { state } = useApp();
  const { transactions } = state;

  const stats = getSummaryStats(transactions);
  const monthlyData = groupByMonth(transactions).map((m) => ({
    ...m,
    name: MONTHS[m.month] || m.month,
  }));
  const categoryData = getSpendingByCategory(transactions);
  const insights = generateInsights(transactions);
  const savingsRate = parseFloat(stats.savingsRate);

  const dayPatternData = (() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const totals = Array(7).fill(0);
    const counts = Array(7).fill(0);
    transactions.filter((t) => t.type === 'expense').forEach((t) => {
      const d = new Date(t.date).getDay();
      totals[d] += t.amount;
      counts[d]++;
    });
    return days.map((name, i) => ({ name, avg: counts[i] > 0 ? Math.round(totals[i] / counts[i]) : 0, total: totals[i] }));
  })();

  return (
    <div className="page fade-in">
      <div className="page-header">
        <h1 className="page-title">Insights</h1>
        <p className="page-subtitle">Patterns and observations — Oct 2025 to Mar 2026.</p>
      </div>

      {/* Insight Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginBottom: 20 }}>
        {insights.map((ins, i) => (
          <div key={i} className={`insight-card ${ins.type}`}>
            <div className="insight-badge" data-type={ins.type}>{ins.icon}</div>
            <div>
              <div className="insight-title">{ins.title}</div>
              <div className="insight-desc">{ins.desc || ins.description}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Monthly Income vs Expense */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <span className="card-title">Monthly Income vs Expenses</span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>6-month comparison</span>
        </div>
        <div style={{ height: 220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
              <Bar dataKey="income" name="Income" fill="#22c55e" radius={[4, 4, 0, 0]} maxBarSize={28} />
              <Bar dataKey="expense" name="Expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        {/* Category Breakdown */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Spending by Category</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {categoryData.slice(0, 7).map((cat) => {
              const pct = ((cat.value / categoryData.reduce((s, c) => s + c.value, 0)) * 100).toFixed(1);
              return (
                <div key={cat.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{cat.name}</span>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>
                      {formatCurrency(cat.value)} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({pct}%)</span>
                    </span>
                  </div>
                  <div style={{ height: 5, background: 'var(--bg-alt)', borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: cat.color, borderRadius: 99, transition: 'width 700ms ease' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Day of Week Patterns */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Avg Spend by Day</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Average expense per day of week</span>
          </div>
          <div style={{ height: 190 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dayPatternData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="avg" name="Avg Spend" fill="var(--accent)" radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Savings Rate */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Savings Rate</span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Target: 20% or above</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Current savings rate</span>
              <span style={{ fontSize: 18, fontWeight: 700, color: savingsRate >= 20 ? 'var(--income)' : 'var(--warning)', letterSpacing: '-0.5px' }}>{savingsRate}%</span>
            </div>
            <div className="savings-bar-track">
              <div className="savings-bar-fill" style={{ width: `${Math.min(savingsRate, 100)}%` }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 11, color: 'var(--text-muted)' }}>
              <span>0%</span>
              <span style={{ color: 'var(--income)' }}>20% target</span>
              <span>100%</span>
            </div>
          </div>
          <div style={{ textAlign: 'center', flexShrink: 0 }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              width: 52, height: 52, borderRadius: '50%',
              background: savingsRate >= 20 ? 'var(--income-bg)' : 'var(--warning-bg)',
              border: `2px solid ${savingsRate >= 20 ? 'var(--income)' : 'var(--warning)'}`,
              fontSize: 11, fontWeight: 700,
              color: savingsRate >= 20 ? 'var(--income)' : 'var(--warning)',
              marginBottom: 4,
            }}>
              {savingsRate >= 20 ? 'Good' : 'Low'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', maxWidth: 100, textAlign: 'center' }}>
              {savingsRate >= 20 ? 'On track' : 'Below target'}
            </div>
          </div>
        </div>
        <div style={{ marginTop: 16, padding: '12px 16px', background: savingsRate >= 20 ? 'var(--income-bg)' : 'var(--warning-bg)', borderRadius: 'var(--radius)', fontSize: 13, color: savingsRate >= 20 ? 'var(--income)' : 'var(--warning)' }}>
          {savingsRate >= 20
            ? `You're saving ${formatCurrency(stats.balance)} overall — great financial discipline!`
            : `You need to save ${formatCurrency(stats.totalIncome * 0.2 - stats.balance)} more to hit the 20% savings threshold.`}
        </div>
      </div>
    </div>
  );
}
