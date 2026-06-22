import React, { useState } from 'react';
import type { BugReportAnalysis } from '../types';
import { Copy, Check, Download, Split, Sparkles, FileText } from 'lucide-react';

interface RewriteViewerProps {
  analysis: BugReportAnalysis;
  originalContent: string;
}

export const RewriteViewer: React.FC<RewriteViewerProps> = ({ analysis, originalContent }) => {
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'preview' | 'raw' | 'compare'>('preview');

  const handleCopy = () => {
    navigator.clipboard.writeText(analysis.rewrittenReport);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([analysis.rewrittenReport], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    // Create professional file name
    const sanitizedTitle = analysis.rewrittenReport
      .split('\n')[0]
      .replace(/^#+\s*/, '')
      .replace(/[^a-z0-9]/gi, '_')
      .toLowerCase()
      .substring(0, 40) || 'polished_bug_report';
      
    link.setAttribute('download', `${sanitizedTitle}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Basic custom markdown renderer to show beautiful HTML output for the preview tab
  const renderMarkdown = (md: string) => {
    const lines = md.split('\n');
    let insideCodeBlock = false;
    let codeContent: string[] = [];
    let insideTable = false;
    let tableRows: string[][] = [];

    const elements: React.ReactNode[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Code Block Detection
      if (line.startsWith('```')) {
        if (insideCodeBlock) {
          elements.push(
            <pre key={`code-${i}`} style={{
              backgroundColor: 'rgba(0, 0, 0, 0.4)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '1rem',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.85rem',
              overflowX: 'auto',
              marginBottom: '1rem',
              color: 'hsl(142, 60%, 75%)'
            }}>
              <code>{codeContent.join('\n')}</code>
            </pre>
          );
          codeContent = [];
          insideCodeBlock = false;
        } else {
          insideCodeBlock = true;
        }
        continue;
      }

      if (insideCodeBlock) {
        codeContent.push(line);
        continue;
      }

      // Table Detection
      const isTableRow = line.trim().startsWith('|') && line.trim().endsWith('|');
      if (isTableRow) {
        if (!insideTable) {
          insideTable = true;
        }
        
        // Skip separator rows like | :--- | :--- |
        if (!line.includes('---')) {
          const cells = line.split('|').map(c => c.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
          tableRows.push(cells);
        }
        continue;
      } else if (insideTable) {
        // Table ended
        elements.push(
          <div key={`table-${i}`} style={{ overflowX: 'auto', marginBottom: '1rem' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '0.85rem',
              textAlign: 'left'
            }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                  {tableRows[0]?.map((cell, idx) => (
                    <th key={`th-${idx}`} style={{ padding: '0.5rem 0.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>{cell}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tableRows.slice(1).map((row, rowIdx) => (
                  <tr key={`tr-${rowIdx}`} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    {row.map((cell, cellIdx) => (
                      <td key={`td-${cellIdx}`} style={{ padding: '0.5rem 0.75rem', color: 'var(--text-secondary)' }}>
                        {cell.startsWith('**') && cell.endsWith('**') ? <strong>{cell.replace(/\*\*/g, '')}</strong> : cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        tableRows = [];
        insideTable = false;
      }

      // Standard markdown elements
      if (line.startsWith('# ')) {
        elements.push(<h1 key={i} style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.75rem', marginTop: '1rem' }}>{line.replace('# ', '')}</h1>);
      } else if (line.startsWith('## ')) {
        elements.push(<h2 key={i} style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem', marginTop: '1.25rem', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '0.25rem' }}>{line.replace('## ', '')}</h2>);
      } else if (line.startsWith('### ')) {
        elements.push(<h3 key={i} style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.5rem', marginTop: '1rem' }}>{line.replace('### ', '')}</h3>);
      } else if (line.startsWith('* ') || line.startsWith('- ')) {
        elements.push(<li key={i} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginLeft: '1.5rem', marginBottom: '0.25rem', listStyleType: 'disc' }}>{parseInlineMarkdown(line.substring(2))}</li>);
      } else if (/^\d+\.\s/.test(line)) {
        const text = line.replace(/^\d+\.\s/, '');
        elements.push(<li key={i} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginLeft: '1.5rem', marginBottom: '0.25rem', listStyleType: 'decimal' }}>{parseInlineMarkdown(text)}</li>);
      } else if (line.trim() !== '') {
        elements.push(<p key={i} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.75rem', lineHeight: '1.6' }}>{parseInlineMarkdown(line)}</p>);
      }
    }

    return elements;
  };

  // Helper function to parse inline elements like bold and code blocks
  const parseInlineMarkdown = (text: string) => {
    // Basic bold parsing: **text**
    const parts: React.ReactNode[] = [];
    let currentText = text;
    let boldRegex = /\*\*([^*]+)\*\*/;
    let inlineCodeRegex = /`([^`]+)`/;
    let id = 0;

    while (currentText.length > 0) {
      const boldMatch = boldRegex.exec(currentText);
      const codeMatch = inlineCodeRegex.exec(currentText);

      // Find the earliest match
      let match = null;
      let isBold = false;
      
      if (boldMatch && codeMatch) {
        if (boldMatch.index < codeMatch.index) {
          match = boldMatch;
          isBold = true;
        } else {
          match = codeMatch;
        }
      } else if (boldMatch) {
        match = boldMatch;
        isBold = true;
      } else if (codeMatch) {
        match = codeMatch;
      }

      if (match) {
        // Add preceding text
        if (match.index > 0) {
          parts.push(currentText.substring(0, match.index));
        }
        // Add matched element
        if (isBold) {
          parts.push(<strong key={id++}>{match[1]}</strong>);
        } else {
          parts.push(<code key={id++} style={{
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid var(--border-color)',
            borderRadius: '4px',
            padding: '0.1rem 0.3rem',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.8rem',
            color: 'hsl(217, 91%, 70%)'
          }}>{match[1]}</code>);
        }
        currentText = currentText.substring(match.index + match[0].length);
      } else {
        parts.push(currentText);
        break;
      }
    }

    return parts;
  };

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Top Details bar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
        gap: '0.75rem',
        padding: '0.75rem',
        background: 'rgba(255, 255, 255, 0.01)',
        border: '1px solid var(--border-color)',
        borderRadius: '10px',
        marginBottom: '1rem'
      }}>
        <div>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Suggested Severity</span>
          <span style={{ 
            fontSize: '0.9rem', 
            fontWeight: 700, 
            color: analysis.suggestedSeverity === 'Critical' || analysis.suggestedSeverity === 'High' ? 'var(--score-red)' : 'var(--text-primary)' 
          }}>{analysis.suggestedSeverity}</span>
        </div>
        <div>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Suggested Priority</span>
          <span style={{ 
            fontSize: '0.9rem', 
            fontWeight: 700, 
            color: analysis.suggestedPriority === 'Highest' || analysis.suggestedPriority === 'High' ? 'var(--score-red)' : 'var(--text-primary)'
          }}>{analysis.suggestedPriority}</span>
        </div>
        <div>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Classification Category</span>
          <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-primary)' }}>{analysis.category}</span>
        </div>
      </div>

      {/* Tabs and Actions Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', background: 'rgba(0,0,0,0.2)', padding: '0.25rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
          <button
            onClick={() => setViewMode('preview')}
            style={{
              padding: '0.35rem 0.75rem',
              borderRadius: '6px',
              border: 'none',
              background: viewMode === 'preview' ? 'var(--accent-primary)' : 'none',
              color: viewMode === 'preview' ? 'white' : 'var(--text-secondary)',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem'
            }}
          >
            <Sparkles size={14} />
            AI Refactored
          </button>
          <button
            onClick={() => setViewMode('raw')}
            style={{
              padding: '0.35rem 0.75rem',
              borderRadius: '6px',
              border: 'none',
              background: viewMode === 'raw' ? 'var(--accent-primary)' : 'none',
              color: viewMode === 'raw' ? 'white' : 'var(--text-secondary)',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem'
            }}
          >
            <FileText size={14} />
            Raw Markdown
          </button>
          <button
            onClick={() => setViewMode('compare')}
            style={{
              padding: '0.35rem 0.75rem',
              borderRadius: '6px',
              border: 'none',
              background: viewMode === 'compare' ? 'var(--accent-primary)' : 'none',
              color: viewMode === 'compare' ? 'white' : 'var(--text-secondary)',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem'
            }}
          >
            <Split size={14} />
            Side-by-Side Diff
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={handleCopy} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', height: '36px' }}>
            {copied ? <Check size={14} color="var(--score-green)" /> : <Copy size={14} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
          <button onClick={handleDownload} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', height: '36px' }}>
            <Download size={14} />
            Export
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, minHeight: '350px', display: 'flex', flexDirection: 'column' }}>
        {viewMode === 'preview' && (
          <div style={{
            flex: 1,
            overflowY: 'auto',
            maxHeight: '450px',
            backgroundColor: 'rgba(0,0,0,0.15)',
            border: '1px solid var(--border-color)',
            borderRadius: '10px',
            padding: '1.25rem',
            boxShadow: 'inset 0 4px 12px rgba(0,0,0,0.15)'
          }}>
            {renderMarkdown(analysis.rewrittenReport)}
          </div>
        )}

        {viewMode === 'raw' && (
          <textarea
            readOnly
            value={analysis.rewrittenReport}
            style={{
              flex: 1,
              fontFamily: 'var(--font-mono)',
              fontSize: '0.85rem',
              backgroundColor: 'rgba(0,0,0,0.25)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: '10px',
              padding: '1rem',
              minHeight: '350px',
              resize: 'none',
              boxShadow: 'inset 0 4px 12px rgba(0,0,0,0.25)'
            }}
          />
        )}

        {viewMode === 'compare' && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '1rem',
            flex: 1
          }}>
            {/* Original Box */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--score-red)', marginBottom: '0.4rem', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--score-red)' }} />
                Original Raw Report
              </div>
              <div style={{
                flex: 1,
                overflowY: 'auto',
                maxHeight: '380px',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.8rem',
                backgroundColor: 'rgba(239, 68, 68, 0.02)',
                border: '1px solid rgba(239, 68, 68, 0.1)',
                borderRadius: '8px',
                padding: '1rem',
                color: 'var(--text-secondary)',
                whiteSpace: 'pre-wrap'
              }}>
                {originalContent}
              </div>
            </div>

            {/* Refactored Box */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--score-green)', marginBottom: '0.4rem', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--score-green)' }} />
                Polished AI Defect
              </div>
              <div style={{
                flex: 1,
                overflowY: 'auto',
                maxHeight: '380px',
                backgroundColor: 'rgba(16, 185, 129, 0.02)',
                border: '1px solid rgba(16, 185, 129, 0.1)',
                borderRadius: '8px',
                padding: '1rem',
                boxShadow: 'inset 0 4px 12px rgba(0,0,0,0.1)'
              }}>
                {renderMarkdown(analysis.rewrittenReport)}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
