import React, { useState, useMemo } from 'react';
import { Search, Plus, Pencil, Trash2, ArrowUpDown, ChevronUp, ChevronDown } from 'lucide-react';
import { useApp } from '../context/AppContext';
import TransactionModal from '../components/transactions/TransactionModal';
import { CATEGORIES, CATEGORY_COLORS } from '../data/transactions';
import { formatCurrency, formatDate } from '../utils/dataHelpers';

const CATEGORY_ICONS = {
  'Food & Dining': 'FD', 'Transport': 'TR', 'Entertainment': 'EN',
  'Shopping': 'SH', 'Utilities': 'UT', 'Healthcare': 'HC',
  'Salary': 'SA', 'Freelance': 'FL', 'Subscriptions': 'SB', 'Travel': 'TV',
};

const MONTH_LABELS = {
  '2025-10': 'October 2025', '2025-11': 'November 2025', '2025-12': 'December 2025',
  '2026-01': 'January 2026', '2026-02': 'February 2026', '2026-03': 'March 2026',
};

export default function Transactions() {
  const { state, dispatch, addToast, apiLoading } = useApp();
  const { transactions, filters, role } = state;

  const [showModal, setShowModal] = useState(false);
  const [editTx, setEditTx] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const setFilter = (payload) => dispatch({ type: 'SET_FILTER', payload });

  // Derive available months from data
  const availableMonths = useMemo(() => {
    const months = [...new Set(transactions.map((t) => t.date.slice(0, 7)))].sort();
    return months;
  }, [transactions]);


  const handleSort = (col) => {
    if (filters.sortBy === col) {
      setFilter({ sortDir: filters.sortDir === 'asc' ? 'desc' : 'asc' });
    } else {
      setFilter({ sortBy: col, sortDir: col === 'amount' ? 'desc' : 'desc' });
    }
  };

  const filtered = useMemo(() => {
    let list = [...transactions];
    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter((t) => t.merchant.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
    }
    if (filters.type !== 'all') list = list.filter((t) => t.type === filters.type);
    if (filters.category !== 'all') list = list.filter((t) => t.category === filters.category);
    if (filters.month && filters.month !== 'all') list = list.filter((t) => t.date.startsWith(filters.month));

    list.sort((a, b) => {
      let va = a[filters.sortBy], vb = b[filters.sortBy];
      if (filters.sortBy === 'date') { va = new Date(va); vb = new Date(vb); }
      if (filters.sortBy === 'amount') { va = Number(va); vb = Number(vb); }
      if (filters.sortDir === 'asc') return va > vb ? 1 : -1;
      return va < vb ? 1 : -1;
    });
    return list;
  }, [transactions, filters]);

  const confirmDelete = () => {
    dispatch({ type: 'DELETE_TRANSACTION', payload: deleteId });
    addToast('Transaction deleted', 'error');
    setDeleteId(null);
  };

  const SortIcon = ({ col }) => {
    if (filters.sortBy !== col) return <ArrowUpDown size={11} style={{ opacity: 0.4 }} />;
    return filters.sortDir === 'asc' ? <ChevronUp size={11} /> : <ChevronDown size={11} />;
  };

  const totalShown = filtered.reduce((s, t) => (t.type === 'expense' ? s - t.amount : s + t.amount), 0);

  // Mock API loading skeleton
  if (apiLoading) {
    return (
      <div className="page fade-in">
        <div className="page-header">
          <div className="skeleton" style={{ width: 160, height: 28, marginBottom: 8 }} />
          <div className="skeleton" style={{ width: 240, height: 16 }} />
        </div>
        <div className="filter-bar">
          {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ width: 140, height: 36, borderRadius: 8 }} />)}
        </div>
        <div className="table-wrap">
          {[...Array(8)].map((_, i) => (
            <div key={i} style={{ display: 'flex', gap: 16, padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
              <div className="skeleton" style={{ width: 80, height: 14 }} />
              <div className="skeleton" style={{ flex: 1, height: 14 }} />
              <div className="skeleton" style={{ width: 100, height: 14 }} />
              <div className="skeleton" style={{ width: 60, height: 14 }} />
              <div className="skeleton" style={{ width: 80, height: 14 }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="page fade-in">
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Transactions</h1>
          <p className="page-subtitle">
            {filtered.length} records &nbsp;·&nbsp;
            <span style={{ color: totalShown >= 0 ? 'var(--income)' : 'var(--expense)', fontWeight: 600 }}>
              Net {totalShown >= 0 ? '+' : ''}{formatCurrency(totalShown)}
            </span>
          </p>
        </div>
        {role === 'admin' && (
          <button className="btn btn-primary" onClick={() => { setEditTx(null); setShowModal(true); }}>
            <Plus size={14} /> Add Transaction
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="search-input-wrap">
          <Search size={14} />
          <input
            className="search-input"
            placeholder="Search merchant or category…"
            value={filters.search}
            onChange={(e) => setFilter({ search: e.target.value })}
          />
        </div>
        <select className="filter-select" value={filters.type} onChange={(e) => setFilter({ type: e.target.value })}>
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select className="filter-select" value={filters.category} onChange={(e) => setFilter({ category: e.target.value })}>
          <option value="all">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="filter-select" value={filters.month || 'all'} onChange={(e) => setFilter({ month: e.target.value })}>
          <option value="all">All Months</option>
          {availableMonths.map((m) => (
            <option key={m} value={m}>{MONTH_LABELS[m] || m}</option>
          ))}
        </select>
        {(filters.search || filters.type !== 'all' || filters.category !== 'all' || (filters.month && filters.month !== 'all')) && (
          <button className="btn btn-ghost btn-sm" onClick={() => dispatch({ type: 'RESET_FILTERS' })}>
            Clear filters
          </button>
        )}
      </div>

      {/* Table */}
      <div className="table-wrap">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <div className="empty-state-text">No transactions found</div>
            <div className="empty-state-sub">Try adjusting your filters or search term</div>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th onClick={() => handleSort('date')} className={filters.sortBy === 'date' ? 'sorted' : ''}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>Date <SortIcon col="date" /></span>
                </th>
                <th>Merchant</th>
                <th>Category</th>
                <th>Type</th>
                <th onClick={() => handleSort('amount')} className={filters.sortBy === 'amount' ? 'sorted' : ''} style={{ textAlign: 'right' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'flex-end' }}>Amount <SortIcon col="amount" /></span>
                </th>
                {role === 'admin' && <th style={{ textAlign: 'right' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map((tx) => (
                <tr key={tx.id}>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12, whiteSpace: 'nowrap' }}>{formatDate(tx.date)}</td>
                  <td className="td-merchant">
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="tx-cat-badge" style={{ background: CATEGORY_COLORS[tx.category] + '22', color: CATEGORY_COLORS[tx.category], fontSize: 9, fontWeight: 700, letterSpacing: '0.03em' }}>
                        {CATEGORY_ICONS[tx.category] || 'TX'}
                      </span>
                      {tx.merchant}
                    </span>
                  </td>
                  <td>
                    <span className="category-dot">
                      <span className="category-dot-circle" style={{ background: CATEGORY_COLORS[tx.category] || '#94a3b8' }} />
                      {tx.category}
                    </span>
                  </td>
                  <td>
                    <span className={`chip ${tx.type}`}>
                      {tx.type === 'income' ? '+' : '−'} {tx.type}
                    </span>
                  </td>
                  <td className={`td-amount ${tx.type}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </td>
                  {role === 'admin' && (
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button className="btn-icon" title="Edit" onClick={() => { setEditTx(tx); setShowModal(true); }}>
                        <Pencil size={13} />
                      </button>
                      <button className="btn-icon danger" title="Delete" onClick={() => setDeleteId(tx.id)}>
                        <Trash2 size={13} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modals */}
      {showModal && (
        <TransactionModal
          onClose={() => { setShowModal(false); setEditTx(null); }}
          existing={editTx}
        />
      )}

      {deleteId && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 360 }}>
            <div className="modal-title">Delete Transaction</div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
              Are you sure you want to delete this transaction? This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
