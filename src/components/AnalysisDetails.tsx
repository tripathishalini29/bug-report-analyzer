import React, { useState } from 'react';
import type { CriteriaScores, CriteriaFeedback } from '../types';
import { 
  ChevronDown, 
  ChevronUp, 
  Type, 
  ListOrdered, 
  GitCompare, 
  MonitorPlay, 
  AlertTriangle, 
  Image 
} from 'lucide-react';

interface AnalysisDetailsProps {
  scores: CriteriaScores;
  feedback: CriteriaFeedback;
}

interface CriterionItem {
  id: keyof CriteriaScores;
  label: string;
  icon: React.ReactNode;
}

export const AnalysisDetails: React.FC<AnalysisDetailsProps> = ({ scores, feedback }) => {
  const [expandedId, setExpandedId] = useState<keyof CriteriaScores | null>('titleClarity');

  const criteria: CriterionItem[] = [
    { 
      id: 'titleClarity', 
      label: 'Title Clarity', 
      icon: <Type size={16} /> 
    },
    { 
      id: 'stepsToReproduce', 
      label: 'Steps to Reproduce', 
      icon: <ListOrdered size={16} /> 
    },
    { 
      id: 'expectedVsActual', 
      label: 'Expected vs Actual Result', 
      icon: <GitCompare size={16} /> 
    },
    { 
      id: 'environmentDetails', 
      label: 'Environment Details', 
      icon: <MonitorPlay size={16} /> 
    },
    { 
      id: 'severityPriority', 
      label: 'Severity/Priority Selection', 
      icon: <AlertTriangle size={16} /> 
    },
    { 
      id: 'screenshotsLogs', 
      label: 'Evidence (Screenshots & Logs)', 
      icon: <Image size={16} /> 
    }
  ];

  const getMetricColor = (val: number) => {
    if (val < 50) return 'var(--score-red)';
    if (val < 80) return 'var(--score-yellow)';
    return 'var(--score-green)';
  };

  const handleToggle = (id: keyof CriteriaScores) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Quality Dimensions</h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {criteria.map((item) => {
          const score = scores[item.id];
          const text = feedback[item.id];
          const isExpanded = expandedId === item.id;
          const metricColor = getMetricColor(score);

          return (
            <div 
              key={item.id} 
              style={{
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.01)',
                overflow: 'hidden',
                transition: 'border-color 0.2s ease'
              }}
            >
              {/* Accordion Header */}
              <button
                onClick={() => handleToggle(item.id)}
                style={{
                  width: '100%',
                  background: 'none',
                  border: 'none',
                  padding: '1rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  textAlign: 'left',
                  outline: 'none'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, minWidth: 0 }}>
                  <div style={{
                    color: metricColor,
                    background: `${metricColor}10`,
                    padding: '0.4rem',
                    borderRadius: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {item.icon}
                  </div>
                  <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {item.label}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{
                      width: '60px',
                      height: '6px',
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      borderRadius: '3px',
                      overflow: 'hidden',
                      display: 'none'
                    }} className="desktop-progress-bar">
                      <div style={{
                        width: `${score}%`,
                        height: '100%',
                        backgroundColor: metricColor,
                        borderRadius: '3px'
                      }} />
                    </div>
                    <span style={{ fontSize: '0.9rem', fontWeight: 700, color: metricColor, minWidth: '32px', textAlign: 'right' }}>
                      {score}
                    </span>
                  </div>
                  {isExpanded ? <ChevronUp size={16} style={{ color: 'var(--text-secondary)' }} /> : <ChevronDown size={16} style={{ color: 'var(--text-secondary)' }} />}
                </div>
              </button>

              {/* Accordion Content */}
              {isExpanded && (
                <div 
                  className="accordion-content"
                  style={{
                    padding: '0 1rem 1rem 1rem',
                    fontSize: '0.85rem',
                    color: 'var(--text-secondary)',
                    lineHeight: '1.5',
                    borderTop: '1px solid rgba(255, 255, 255, 0.02)',
                    backgroundColor: 'rgba(0, 0, 0, 0.05)'
                  }}
                >
                  {/* Progress Bar on mobile layout inside accordion */}
                  <div style={{
                    width: '100%',
                    height: '4px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    borderRadius: '2px',
                    overflow: 'hidden',
                    marginBottom: '0.75rem',
                    marginTop: '0.5rem'
                  }}>
                    <div style={{
                      width: `${score}%`,
                      height: '100%',
                      backgroundColor: metricColor,
                      borderRadius: '2px',
                      transition: 'width 0.4s ease'
                    }} />
                  </div>
                  <p style={{ marginTop: '0.25rem' }}>{text}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <style>{`
        @media (min-width: 640px) {
          .desktop-progress-bar {
            display: block !important;
          }
        }
      `}</style>
    </div>
  );
};
