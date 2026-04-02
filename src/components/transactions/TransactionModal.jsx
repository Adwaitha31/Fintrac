import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CATEGORIES, CATEGORY_COLORS } from '../../data/transactions';

const EMPTY = {
  merchant: '',
  amount: '',
  category: 'Food & Dining',
  type: 'expense',
  date: new Date().toISOString().slice(0, 10),
};

export default function TransactionModal({ onClose, existing }) {
  const { dispatch, addToast } = useApp();
  const [form, setForm] = useState(existing || EMPTY);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.merchant.trim()) e.merchant = 'Required';
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) e.amount = 'Enter a valid amount';
    if (!form.date) e.date = 'Required';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    if (existing) {
      dispatch({ type: 'EDIT_TRANSACTION', payload: { ...form, amount: Number(form.amount) } });
      addToast('Transaction updated', 'success');
    } else {
      dispatch({
        type: 'ADD_TRANSACTION',
        payload: { ...form, amount: Number(form.amount), id: 'tx_' + Date.now() },
      });
      addToast('Transaction added', 'success');
    }
    onClose();
  };

  const field = (key) => ({
    value: form[key],
    onChange: (e) => { setForm((f) => ({ ...f, [key]: e.target.value })); setErrors((er) => ({ ...er, [key]: undefined })); },
  });

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">
          {existing ? 'Edit Transaction' : 'Add Transaction'}
          <button className="btn-icon" onClick={onClose}><X size={16} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Merchant / Description</label>
            <input className="form-input" placeholder="e.g. Swiggy, Amazon…" {...field('merchant')} />
            {errors.merchant && <span style={{ fontSize: 11, color: 'var(--expense)', marginTop: 3, display: 'block' }}>{errors.merchant}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Amount (₹)</label>
              <input className="form-input" type="number" min="1" placeholder="0" {...field('amount')} />
              {errors.amount && <span style={{ fontSize: 11, color: 'var(--expense)', marginTop: 3, display: 'block' }}>{errors.amount}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Date</label>
              <input className="form-input" type="date" {...field('date')} />
              {errors.date && <span style={{ fontSize: 11, color: 'var(--expense)', marginTop: 3, display: 'block' }}>{errors.date}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Type</label>
              <select className="form-select" {...field('type')}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" {...field('category')}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{existing ? 'Save Changes' : 'Add Transaction'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
