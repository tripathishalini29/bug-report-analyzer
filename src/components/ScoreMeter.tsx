import React, { useEffect, useState } from 'react';

interface ScoreMeterProps {
  score: number;
}

export const ScoreMeter: React.FC<ScoreMeterProps> = ({ score }) => {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    // Smooth counter animation on load/update
    let start = 0;
    const duration = 800; // ms
    const stepTime = 16; // ~60fps
    const totalSteps = duration / stepTime;
    const increment = (score - start) / totalSteps;
    
    let currentStep = 0;
    const timer = setInterval(() => {
      currentStep++;
      if (currentStep >= totalSteps) {
        setAnimatedScore(score);
        clearInterval(timer);
      } else {
        setAnimatedScore(Math.round(increment * currentStep));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [score]);

  // SVG Circle calculations
  const radius = 60;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  const getScoreColor = (val: number) => {
    if (val < 50) return 'var(--score-red)';
    if (val < 80) return 'var(--score-yellow)';
    return 'var(--score-green)';
  };

  const getScoreLabel = (val: number) => {
    if (val < 50) return 'Weak Report';
    if (val < 80) return 'Needs Polish';
    return 'Professional Defect';
  };

  const activeColor = getScoreColor(score);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '1rem 0' }}>
      <div style={{ position: 'relative', width: '150px', height: '150px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="150" height="150" viewBox="0 0 150 150" style={{ transform: 'rotate(-90deg)' }}>
          {/* Background Track Circle */}
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="transparent"
            stroke="rgba(255, 255, 255, 0.03)"
            strokeWidth={strokeWidth}
          />
          {/* Animated Active Score Circle */}
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="transparent"
            stroke={activeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 0.1s ease-out, stroke 0.3s ease'
            }}
          />
        </svg>
        <div style={{
          position: 'absolute',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>
            {animatedScore}
          </span>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            / 100
          </span>
        </div>
      </div>
      
      <div style={{ marginTop: '1rem', textAlign: 'center' }}>
        <div style={{ 
          fontSize: '1rem', 
          fontWeight: 700, 
          color: activeColor, 
          letterSpacing: '-0.01em',
          textTransform: 'uppercase'
        }}>
          {getScoreLabel(score)}
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
          Defect Lifecycle Quality Score
        </p>
      </div>
    </div>
  );
};
