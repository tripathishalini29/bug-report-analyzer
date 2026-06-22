import React from 'react';
import type { SampleBugReport } from '../types';
import { FileText, ChevronRight } from 'lucide-react';

interface SampleSelectorProps {
  onSelectSample: (content: string) => void;
  activeContent: string;
}

export const samples: SampleBugReport[] = [
  {
    id: 'bug_01',
    title: 'App crash',
    description: 'Extremely brief, missing steps and environment details.',
    level: 'Terrible',
    content: `# App crash

It crash when I login. Please fix.`
  },
  {
    id: 'bug_02',
    title: 'Checkout button not working',
    description: 'Vague description, missing system parameters and expected outcomes.',
    level: 'Weak',
    content: `# Checkout button not working

Checkout button doesn't work on mobile. I tried clicking checkout and nothing happens. I'm trying to buy items in my cart. Please fix ASAP!`
  },
  {
    id: 'bug_06',
    title: 'Dashboards loading weirdly',
    description: 'Semi-detailed but describes a highly flaky, non-reproducible UI issue.',
    level: 'Medium',
    content: `# Dashboards loading weirdly

Sometimes the dashboard loads weirdly and some widgets are in the wrong place. If I refresh it goes away, but it happens every few days. I'm using Safari. Please check.`
  },
  {
    id: 'bug_08',
    title: 'Payment button text mismatch',
    description: 'Has reproduction steps, expected/actual results, but misses environment.',
    level: 'Good',
    content: `# UI - Payment button says "Submit" instead of "Pay Now"

Steps to reproduce:
1. Put an item in your shopping cart.
2. Complete shipping information and go to checkout page.
3. Observe the label of the blue button at the bottom of the page.

Expected Result:
Button text should display "Pay Now ($X.XX)" matching the design system specifications.

Actual Result:
Button text displays generic "Submit".`
  },
  {
    id: 'bug_05',
    title: 'NullPointer on Promo Code',
    description: 'Fully structured with severity, env, steps, error logs, and expected/actual split.',
    level: 'Excellent',
    content: `# Functional - App crashes with NullPointerException when adding a promo code on Checkout page

**Severity:** High
**Priority:** High

**Environment:**
- Browser: Chrome 124.0
- OS: macOS Sonoma 14.4
- Environment: Staging v2.4.1-rc3
- Device: Macbook Pro 14"

**Steps to Reproduce:**
1. Navigate to the shopping site and add any item to the cart.
2. Click the cart icon to open the Checkout drawer.
3. In the "Promo Code" input field, enter the code WINTER20.
4. Click the "Apply" button.

**Expected Result:**
The promo code should be validated, a 20% discount should be calculated and displayed, and the cart total should update.

**Actual Result:**
The page turns white. The console shows an error:
Uncaught TypeError: Cannot read properties of null (reading 'discountPercent') at CheckoutDrawer.tsx:124

**Logs/Attachments:**
See attached console screenshot and server trace logs.
2026-06-01 14:10:05.123 ERROR [CheckoutService] Failed to validate promo code WINTER20: NullPointerException at com.shop.promo.PromoValidator.getDiscount(PromoValidator.java:45)`
  }
];

export const SampleSelector: React.FC<SampleSelectorProps> = ({ onSelectSample, activeContent }) => {
  const getBadgeColor = (level: SampleBugReport['level']) => {
    switch (level) {
      case 'Terrible': return 'var(--score-red)';
      case 'Weak': return 'hsl(28, 90%, 55%)';
      case 'Medium': return 'var(--score-yellow)';
      case 'Good': return 'hsl(142, 60%, 50%)';
      case 'Excellent': return 'var(--score-green)';
      default: return 'var(--text-secondary)';
    }
  };

  return (
    <div className="glass-card" style={{ height: '100%' }}>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <FileText size={18} style={{ color: 'var(--accent-primary)' }} />
        Sample Bug Reports
      </h3>
      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
        Load preset templates of varying writing quality to test scoring metrics and AI restructuring.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {samples.map((sample) => {
          const isSelected = activeContent.trim() === sample.content.trim();
          
          return (
            <button
              key={sample.id}
              onClick={() => onSelectSample(sample.content)}
              style={{
                width: '100%',
                background: isSelected ? 'rgba(59, 130, 246, 0.08)' : 'rgba(255, 255, 255, 0.02)',
                border: `1px solid ${isSelected ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                borderRadius: '10px',
                padding: '0.85rem 1rem',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                outline: 'none'
              }}
              className="sample-btn"
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                  <span style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    padding: '0.15rem 0.4rem',
                    borderRadius: '4px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    color: getBadgeColor(sample.level),
                    border: `1px solid rgba(255, 255, 255, 0.03)`
                  }}>
                    {sample.level}
                  </span>
                  <span style={{ 
                    fontSize: '0.85rem', 
                    fontWeight: 600, 
                    color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: 'block',
                    maxWidth: '150px'
                  }}>
                    {sample.title}
                  </span>
                </div>
                <p style={{ 
                  fontSize: '0.75rem', 
                  color: 'var(--text-muted)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}>
                  {sample.description}
                </p>
              </div>
              <ChevronRight size={16} style={{ 
                color: isSelected ? 'var(--accent-primary)' : 'var(--text-muted)',
                transition: 'transform 0.2s ease',
                transform: isSelected ? 'translateX(2px)' : 'none'
              }} />
            </button>
          );
        })}
      </div>
    </div>
  );
};
