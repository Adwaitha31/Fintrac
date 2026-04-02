import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Lightbulb,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/insights', label: 'Insights', icon: Lightbulb },
];

export default function Sidebar() {
  const { state } = useApp();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-mark">F</div>
        <div className="sidebar-logo-text">Fin<span>trac</span></div>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section-label">Menu</div>
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <Icon size={16} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="role-badge">
          <div className={`role-dot ${state.role}`} />
          <div>
            <div className="role-label">{state.role === 'admin' ? 'Admin' : 'Viewer'}</div>
            <div className="role-sub">{state.role === 'admin' ? 'Full access' : 'Read only'}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
