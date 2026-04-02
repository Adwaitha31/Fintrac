import React from 'react';
import { useApp } from '../../context/AppContext';

export default function Toast() {
  const { state, dispatch } = useApp();

  return (
    <div className="toast-container">
      {state.toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`}>
          <span className="toast-icon">
            {t.type === 'success' ? '✓' : t.type === 'error' ? '✕' : 'ℹ'}
          </span>
          {t.message}
        </div>
      ))}
    </div>
  );
}
