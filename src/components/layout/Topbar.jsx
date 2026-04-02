import React from 'react';
import { useLocation } from 'react-router-dom';
import { Shield, User, Download, Moon, Sun } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getSummaryStats } from '../../utils/dataHelpers';

const PAGE_META = {
  '/': { title: 'Dashboard', sub: 'Financial overview — Oct 2025 to Mar 2026' },
  '/transactions': { title: 'Transactions', sub: 'Manage and explore your activity' },
  '/insights': { title: 'Insights', sub: 'Patterns & observations from your data' },
};

export default function Topbar() {
  const { state, dispatch, addToast } = useApp();
  const location = useLocation();
  const meta = PAGE_META[location.pathname] || { title: 'Fintrac', sub: '' };

  const handleRoleChange = (e) => {
    dispatch({ type: 'SET_ROLE', payload: e.target.value });
    addToast(`Switched to ${e.target.value} role`, 'info');
  };

  const handleExport = () => {
    if (state.role !== 'admin') return;
    const headers = ['Date', 'Merchant', 'Category', 'Type', 'Amount'];
    const rows = state.transactions.map((t) =>
      [t.date, t.merchant, t.category, t.type, t.amount].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fintrac_transactions.csv';
    a.click();
    URL.revokeObjectURL(url);
    addToast('Transactions exported as CSV', 'success');
  };

  const handleToggleDark = () => {
    dispatch({ type: 'TOGGLE_DARK' });
    addToast(state.darkMode ? 'Light mode enabled' : 'Dark mode enabled', 'info');
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <span className="topbar-title">{meta.title}</span>
        <span className="topbar-sub">{meta.sub}</span>
      </div>

      <div className="topbar-right">
        {state.role === 'admin' && (
          <button className="btn btn-secondary btn-sm" onClick={handleExport} title="Export CSV">
            <Download size={13} />
            Export
          </button>
        )}

        <button
          className="topbar-icon-btn"
          onClick={handleToggleDark}
          title={state.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {state.darkMode ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        <div className="role-switcher">
          {state.role === 'admin' ? <Shield size={14} style={{ color: 'var(--accent)' }} /> : <User size={14} />}
          <select value={state.role} onChange={handleRoleChange}>
            <option value="viewer">Viewer</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>
    </header>
  );
}
