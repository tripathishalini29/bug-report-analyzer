export interface CriteriaScores {
  titleClarity: number;
  stepsToReproduce: number;
  expectedVsActual: number;
  environmentDetails: number;
  severityPriority: number;
  screenshotsLogs: number;
}

export interface CriteriaFeedback {
  titleClarity: string;
  stepsToReproduce: string;
  expectedVsActual: string;
  environmentDetails: string;
  severityPriority: string;
  screenshotsLogs: string;
}

export interface BugReportAnalysis {
  overallScore: number;
  scores: CriteriaScores;
  feedback: CriteriaFeedback;
  rewrittenReport: string;
  suggestedSeverity: 'Low' | 'Medium' | 'High' | 'Critical';
  suggestedPriority: 'Low' | 'Medium' | 'High' | 'Highest';
  category: 'Functional' | 'UI/UX' | 'Performance' | 'Security' | 'Crash' | 'Other';
}

export interface SampleBugReport {
  id: string;
  title: string;
  description: string;
  content: string;
  level: 'Terrible' | 'Weak' | 'Medium' | 'Good' | 'Excellent';
}
