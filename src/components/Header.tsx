import React from 'react';
import { Settings, ShieldAlert, BadgeCheck } from 'lucide-react';

interface HeaderProps {
  onOpenSettings: () => void;
  isAiActive: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings, isAiActive }) => {
  return (
    <header className="header glass-card" style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{
          background: 'var(--accent-gradient)',
          padding: '0.75rem',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)'
        }}>
          <ShieldAlert size={28} color="white" />
        </div>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.025em', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            Bug Report Quality Analyzer
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Evaluate, score, and professionally rewrite defect reports for rapid triage.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.35rem',
          background: isAiActive ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
          border: `1px solid ${isAiActive ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`,
          padding: '0.4rem 0.8rem',
          borderRadius: '20px',
          fontSize: '0.8rem',
          fontWeight: 600,
          color: isAiActive ? 'var(--score-green)' : 'var(--score-yellow)'
        }}>
          <BadgeCheck size={14} />
          {isAiActive ? 'Gemini 3.5 AI Enabled' : 'Local Heuristics Engine'}
        </div>
        
        <button
          onClick={onOpenSettings}
          className="btn btn-secondary"
          style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', borderRadius: '8px' }}
          aria-label="Open Settings"
        >
          <Settings size={18} />
          Settings
        </button>
      </div>
    </header>
  );
};
