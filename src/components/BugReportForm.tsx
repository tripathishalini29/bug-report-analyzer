import React, { useState, useEffect } from 'react';
import { Send, RefreshCw, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';

interface BugReportFormProps {
  content: string;
  onChangeContent: (content: string) => void;
  onAnalyze: () => void;
  isLoading: boolean;
}

interface ChecklistItem {
  id: string;
  label: string;
  status: boolean;
}

export const BugReportForm: React.FC<BugReportFormProps> = ({
  content,
  onChangeContent,
  onAnalyze,
  isLoading,
}) => {
  const [error, setError] = useState('');
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);

  // Live quality checker logic
  useEffect(() => {
    const text = content.toLowerCase();
    const lines = content.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    
    // Checks
    const hasTitle = lines.length > 0 && (
      lines[0].startsWith('#') || 
      lines[0].toLowerCase().startsWith('title:') || 
      lines[0].split(/\s+/).length >= 3
    );
    const hasSteps = /\d+[\.\)\-]\s/g.test(content) || /^[\*\-]\s/gm.test(content);
    const hasExp = /expect|should|intended|correct behavior/i.test(text);
    const hasAct = /actual|instead|but got|error|crashes|fail|bug|defect/i.test(text);
    const hasEnv = /chrome|firefox|safari|edge|macos|windows|ios|android|build|version|device|staging|production|env/i.test(text);
    const hasEvidence = /screenshot|log|trace|attach|image|png|jpg|gif|video/i.test(text);

    setChecklist([
      { id: 'title', label: 'Descriptive Title', status: hasTitle },
      { id: 'steps', label: 'Reproduction Steps (1, 2, 3...)', status: hasSteps },
      { id: 'exp', label: 'Expected Behavior', status: hasExp },
      { id: 'act', label: 'Actual Outcome / Defect State', status: hasAct },
      { id: 'env', label: 'System/Environment Details', status: hasEnv },
      { id: 'evidence', label: 'Screenshots / Logs Reference', status: hasEvidence },
    ]);
  }, [content]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setError('Please enter a bug report or select a sample first.');
      return;
    }
    setError('');
    onAnalyze();
  };

  const handleClear = () => {
    onChangeContent('');
    setError('');
  };

  const allPassed = checklist.length > 0 && checklist.every(item => item.status);
  const passedCount = checklist.filter(item => item.status).length;

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Raw Bug Report Input</h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.1rem' }}>
            Write or paste a bug report below to trigger the live checklist scanner.
          </p>
        </div>
        {content && (
          <button 
            type="button" 
            onClick={handleClear} 
            style={{ 
              background: 'none', 
              border: 'none', 
              color: 'var(--text-muted)', 
              fontSize: '0.8rem', 
              cursor: 'pointer',
              textDecoration: 'underline'
            }}
          >
            Clear Text
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div className="form-group" style={{ display: 'flex', flexDirection: 'column', flex: 1, marginBottom: '1rem' }}>
          <label htmlFor="bug-content" className="visually-hidden">Bug Report Content</label>
          <textarea
            id="bug-content"
            value={content}
            onChange={(e) => {
              onChangeContent(e.target.value);
              if (e.target.value.trim()) setError('');
            }}
            placeholder="Paste your raw bug report text here (e.g., 'Checkout fails when I click pay on mobile. It shows an error')..."
            style={{ 
              flex: 1, 
              minHeight: '260px',
              fontFamily: content.trim() ? 'var(--font-mono)' : 'var(--font-sans)',
              fontSize: '0.9rem'
            }}
            disabled={isLoading}
          />
        </div>

        {/* Live Quality Checklist Panel */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.01)',
          border: '1px solid var(--border-color)',
          borderRadius: '10px',
          padding: '1rem',
          marginBottom: '1.25rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.02em' }}>
              Live Report Checklist
            </span>
            <span style={{ 
              fontSize: '0.75rem', 
              fontWeight: 700, 
              color: allPassed ? 'var(--score-green)' : 'var(--text-secondary)',
              background: 'rgba(255,255,255,0.03)',
              padding: '0.15rem 0.5rem',
              borderRadius: '10px'
            }}>
              {passedCount} / {checklist.length} Passed
            </span>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '0.5rem 1rem'
          }}>
            {checklist.map((item) => (
              <div 
                key={item.id} 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.4rem', 
                  fontSize: '0.8rem',
                  color: item.status ? 'var(--text-primary)' : 'var(--text-muted)',
                  transition: 'color 0.2s ease'
                }}
              >
                {item.status ? (
                  <CheckCircle2 size={14} style={{ color: 'var(--score-green)', flexShrink: 0 }} />
                ) : (
                  <XCircle size={14} style={{ color: 'rgba(255, 255, 255, 0.1)', flexShrink: 0 }} />
                )}
                <span>{item.label}</span>
              </div>
            ))}
          </div>

          {allPassed && (
            <div style={{
              marginTop: '0.75rem',
              fontSize: '0.75rem',
              fontWeight: 600,
              color: 'var(--score-green)',
              background: 'rgba(16, 185, 129, 0.05)',
              padding: '0.4rem',
              borderRadius: '6px',
              textAlign: 'center',
              border: '1px solid rgba(16, 185, 129, 0.1)',
              animation: 'fadeIn 0.3s ease'
            }}>
              ✓ Excellent layout! Standard structural elements detected. Ready for analysis.
            </div>
          )}
        </div>

        {error && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            borderRadius: '6px',
            padding: '0.75rem',
            marginBottom: '1rem',
            color: 'var(--score-red)',
            fontSize: '0.85rem'
          }}>
            <AlertTriangle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%', height: '48px', position: 'relative', overflow: 'hidden' }}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <RefreshCw size={18} className="spinner" />
              AI Triaging Defect...
            </>
          ) : (
            <>
              <Send size={18} />
              Run Quality Analysis
            </>
          )}
        </button>
      </form>
    </div>
  );
};
