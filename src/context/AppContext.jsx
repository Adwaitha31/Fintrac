import React, { createContext, useContext, useReducer, useEffect, useState } from 'react';
import { INITIAL_TRANSACTIONS } from '../data/transactions';

const AppContext = createContext(null);

const STORAGE_KEY = 'fintrac_state';

const defaultState = {
  transactions: INITIAL_TRANSACTIONS,
  role: 'viewer',
  darkMode: false,
  filters: {
    search: '',
    type: 'all',
    category: 'all',
    month: 'all',
    sortBy: 'date',
    sortDir: 'desc',
  },
  toasts: [],
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_ROLE':
      return { ...state, role: action.payload };

    case 'TOGGLE_DARK':
      return { ...state, darkMode: !state.darkMode };

    case 'SET_FILTER':
      return { ...state, filters: { ...state.filters, ...action.payload } };

    case 'RESET_FILTERS':
      return { ...state, filters: defaultState.filters };

    case 'ADD_TRANSACTION':
      return {
        ...state,
        transactions: [action.payload, ...state.transactions],
      };

    case 'EDIT_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.map((t) =>
          t.id === action.payload.id ? action.payload : t
        ),
      };

    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter((t) => t.id !== action.payload),
      };

    case 'ADD_TOAST':
      return { ...state, toasts: [...state.toasts, action.payload] };

    case 'REMOVE_TOAST':
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.payload) };

    default:
      return state;
  }
}

const DATA_VERSION = 3; // bump to evict stale localStorage

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed._version !== DATA_VERSION) {
        // stale cache — evict and use fresh defaults
        localStorage.removeItem(STORAGE_KEY);
        return defaultState;
      }
      return { ...defaultState, ...parsed, toasts: [] };
    }
  } catch (_) {}
  return defaultState;
}

// Simulated API fetch with artificial delay
export function mockFetch(data, delayMs = 700) {
  return new Promise((resolve) => setTimeout(() => resolve(data), delayMs));
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);
  const [apiLoading, setApiLoading] = useState(true);

  // Apply dark mode class to <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.darkMode);
  }, [state.darkMode]);

  // Simulate initial API data load
  useEffect(() => {
    setApiLoading(true);
    mockFetch(null, 800).then(() => setApiLoading(false));
  }, []);

  useEffect(() => {
    const { toasts, ...toSave } = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...toSave, _version: DATA_VERSION }));
  }, [state]);

  const addToast = (message, type = 'success') => {
    const id = Date.now().toString();
    dispatch({ type: 'ADD_TOAST', payload: { id, message, type } });
    setTimeout(() => dispatch({ type: 'REMOVE_TOAST', payload: id }), 3500);
  };

  return (
    <AppContext.Provider value={{ state, dispatch, addToast, apiLoading }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
