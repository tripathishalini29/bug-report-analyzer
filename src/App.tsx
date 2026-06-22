import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { SettingsModal } from './components/SettingsModal';
import { SampleSelector } from './components/SampleSelector';
import { BugReportForm } from './components/BugReportForm';
import { ScoreMeter } from './components/ScoreMeter';
import { AnalysisDetails } from './components/AnalysisDetails';
import { RewriteViewer } from './components/RewriteViewer';
import type { BugReportAnalysis } from './types';
import { analyzeBugReportWithHeuristics } from './services/heuristics';
import { analyzeBugReportWithGemini } from './services/gemini';
import { Sparkles, Terminal, FileCheck } from 'lucide-react';

function App() {
  const [content, setContent] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [analysis, setAnalysis] = useState<BugReportAnalysis | null>(null);
  const [lastSubmittedContent, setLastSubmittedContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  // Load API Key on mount
  useEffect(() => {
    const savedKey = localStorage.getItem('bug_report_analyzer_gemini_key');
    if (savedKey) {
      setApiKey(savedKey);
    }
  }, []);

  const handleSaveApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem('bug_report_analyzer_gemini_key', key);
  };

  const handleAnalyze = async () => {
    setIsLoading(true);
    setApiError('');
    try {
      if (apiKey.trim()) {
        const result = await analyzeBugReportWithGemini(content, apiKey);
        setAnalysis(result);
      } else {
        // Fallback to local rule-based engine
        const result = analyzeBugReportWithHeuristics(content);
        // Delay slightly for visual effect / loading spinner micro-animation
        await new Promise((resolve) => setTimeout(resolve, 800));
        setAnalysis(result);
      }
      setLastSubmittedContent(content);
    } catch (err: any) {
      console.error(err);
      setApiError(err.message || 'An error occurred during analysis.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container">
      {/* Header Banner */}
      <Header 
        onOpenSettings={() => setIsSettingsOpen(true)} 
        isAiActive={!!apiKey.trim()} 
      />

      {/* Main Layout Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: '1.5rem',
        alignItems: 'start'
      }} className="main-grid">
        
        {/* Input Controls Row */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '1.5rem',
        }} className="input-row">
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }} className="selector-form-container">
            {/* Left: Samples Sidebar */}
            <div style={{ order: 2 }} className="sample-selector-col">
              <SampleSelector 
                onSelectSample={(sampleContent) => {
                  setContent(sampleContent);
                  setApiError('');
                }}
                activeContent={content}
              />
            </div>

            {/* Right: Bug report text area form */}
            <div style={{ order: 1 }} className="form-col">
              <BugReportForm 
                content={content}
                onChangeContent={setContent}
                onAnalyze={handleAnalyze}
                isLoading={isLoading}
              />
            </div>
          </div>
        </div>

        {/* Api Error Alerts */}
        {apiError && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            borderRadius: '10px',
            padding: '1rem',
            color: 'var(--score-red)',
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            animation: 'fadeIn 0.3s ease'
          }}>
            <Terminal size={20} />
            <div>
              <strong>Analysis Error:</strong> {apiError}
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                Note: Local analysis can always be run by clearing the API key in settings or checking your internet connection.
              </p>
            </div>
          </div>
        )}

        {/* Results Panels */}
        {analysis ? (
          <div 
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: '1.5rem',
              marginTop: '0.5rem'
            }} 
            className="results-grid animate-fade-in"
          >
            {/* Score & Dimensions Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <ScoreMeter score={analysis.overallScore} />
              </div>
              <AnalysisDetails 
                scores={analysis.scores}
                feedback={analysis.feedback}
              />
            </div>

            {/* Refactored Output Column */}
            <div>
              <RewriteViewer 
                analysis={analysis}
                originalContent={lastSubmittedContent}
              />
            </div>
          </div>
        ) : (
          /* Empty/Initial State Promo Card */
          <div className="glass-card animate-fade-in" style={{
            padding: '3rem 2rem',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1.25rem',
            minHeight: '300px',
            marginTop: '0.5rem'
          }}>
            <div style={{
              background: 'rgba(59, 130, 246, 0.05)',
              padding: '1.25rem',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(59, 130, 246, 0.1)'
            }}>
              <Sparkles size={36} style={{ color: 'var(--accent-primary)' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>Ready for Bug Analysis</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '500px', margin: '0 auto', lineHeight: '1.6' }}>
                Paste a raw, unstructured bug report above or pick a sample card to run the triage analyzer. The engine will score your report against standard QA criteria and draft a professional markdown revision.
              </p>
            </div>

            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '1.5rem',
              marginTop: '1rem',
              fontSize: '0.8rem',
              color: 'var(--text-muted)'
            }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <FileCheck size={16} /> Criteria Scoring
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Terminal size={16} /> Automated Formatting
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Sparkles size={16} /> AI Rewrite Refactoring
              </span>
            </div>
          </div>
        )}

      </div>

      {/* Global CSS Layout Overrides */}
      <style>{`
        /* Responsive adjustments */
        @media (min-width: 768px) {
          .selector-form-container {
            grid-template-columns: 240px 1fr !important;
          }
          .sample-selector-col {
            order: 1 !important;
          }
          .form-col {
            order: 2 !important;
          }
        }

        @media (min-width: 1024px) {
          .results-grid {
            grid-template-columns: 350px 1fr !important;
          }
        }
      `}</style>

      {/* Settings Modal */}
      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        apiKey={apiKey}
        onSaveApiKey={handleSaveApiKey}
      />
    </div>
  );
}

export default App;
