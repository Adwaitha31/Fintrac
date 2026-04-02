import React, { useEffect, useRef, useState } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

function useCountUp(target, duration = 900) {
  const [value, setValue] = useState(0);
  const startRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    startRef.current = null;
    const animate = (ts) => {
      if (!startRef.current) startRef.current = ts;
      const progress = Math.min((ts - startRef.current) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration]);

  return value;
}

export default function SummaryCard({ label, value, prefix = '₹', change, changeLabel, colorClass, icon: Icon, iconBg }) {
  const animated = useCountUp(value);

  const formatted = new Intl.NumberFormat('en-IN').format(animated);
  const isPositive = parseFloat(change) >= 0;

  return (
    <div className="summary-card fade-in">
      {Icon && (
        <div className="summary-card-icon" style={{ background: iconBg }}>
          <Icon size={16} style={{ color: 'var(--text-secondary)' }} />
        </div>
      )}
      <div className="summary-card-label">{label}</div>
      <div className={`summary-card-value ${colorClass || ''}`}>
        {prefix}{formatted}
      </div>
      {change !== undefined && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
          <span className={`summary-card-change ${isPositive ? 'up' : 'down'}`}>
            {isPositive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
            {Math.abs(change)}%
          </span>
          {changeLabel && <span className="summary-card-sub">{changeLabel}</span>}
        </div>
      )}
    </div>
  );
}
