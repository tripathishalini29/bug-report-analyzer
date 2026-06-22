import type { BugReportAnalysis, CriteriaScores, CriteriaFeedback } from '../types';

export function analyzeBugReportWithHeuristics(content: string): BugReportAnalysis {
  const normalized = content.toLowerCase();
  
  // 1. Title Clarity Scoring
  let titleScore = 20;
  let titleFeedback = "No clear title detected. A good bug report should start with a concise, descriptive title outlining the component and the issue.";
  
  // Try to find the title (first line, or line starting with #)
  const lines = content.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  let titleText = "";
  if (lines.length > 0) {
    const firstLine = lines[0];
    if (firstLine.startsWith('#')) {
      titleText = firstLine.replace(/^#+\s*/, '');
    } else if (firstLine.toLowerCase().startsWith('title:')) {
      titleText = firstLine.substring(6).trim();
    } else {
      titleText = firstLine;
    }
  }

  if (titleText) {
    const words = titleText.split(/\s+/).length;
    if (titleText.length > 15 && words >= 3) {
      titleScore = 70;
      titleFeedback = "Title detected and has reasonable length, but could be more descriptive.";
    } else {
      titleScore = 40;
      titleFeedback = "Title is too short or vague (e.g., 'it crashed'). Make it specific (e.g., '[Login] Page crashes when clicking submit button').";
    }

    // Check for professional prefixes or tags like Functional, UI, API, etc.
    const hasTag = /^[\[\({].+[\]\)}]\s*-\s*/.test(titleText) || /^[A-Z]+\s*-\s*/.test(titleText) || /^(ui|ux|api|perf|functional|crash)/i.test(titleText);
    const actionWords = /(crash|fail|broken|error|bug|missing|incorrect|wrong|unable|cannot|nullpointer)/i.test(titleText);
    
    if (hasTag && actionWords) {
      titleScore = 95;
      titleFeedback = "Excellent title structure! It includes clear categorizations/tags and descriptive action words.";
    } else if (actionWords) {
      titleScore += 15;
      titleFeedback = "Good title with action words, but consider adding a prefix component (e.g., 'UI -', 'Payment -') to make triage easier.";
    } else if (hasTag) {
      titleScore += 15;
      titleFeedback = "Good categorizations, but ensure the title clearly describes the actual defect state.";
    }
  }
  titleScore = Math.min(100, Math.max(0, titleScore));

  // 2. Steps to Reproduce Scoring
  let stepsScore = 0;
  let stepsFeedback = "Missing step-by-step instructions. Add numbered steps (1, 2, 3...) so developers can replicate the issue.";
  
  const hasStepKeywords = /step|reproduce|reproduction|replicate|scenario|flow/i.test(normalized);
  const numberedSteps = content.match(/\d+[\.\)\-]\s/g);
  const bulletSteps = content.match(/^[\*\-]\s/gm);
  
  if (numberedSteps && numberedSteps.length >= 3) {
    stepsScore = 90;
    stepsFeedback = `Excellent. Found ${numberedSteps.length} numbered steps which is ideal for a reproduction flow.`;
  } else if (numberedSteps && numberedSteps.length > 0) {
    stepsScore = 60;
    stepsFeedback = `Found only ${numberedSteps.length} steps. Try to write a more detailed step-by-step path starting from landing on the application.`;
  } else if (bulletSteps && bulletSteps.length >= 3) {
    stepsScore = 70;
    stepsFeedback = "Bullet points found. Numbered steps are preferred for reproduction paths to indicate order of operations.";
  } else if (hasStepKeywords) {
    stepsScore = 40;
    stepsFeedback = "You mentioned reproduction steps, but did not list them sequentially. Use numbered markdown lists.";
  }
  stepsScore = Math.min(100, Math.max(0, stepsScore));

  // 3. Expected vs Actual Result Scoring
  let expActScore = 0;
  let expActFeedback = "Missing both Expected and Actual results. Define what should happen versus what actually happened.";
  
  const hasExpected = /expect|should be|should have|intended|correct behavior/i.test(normalized);
  const hasActual = /actual|instead|but got|error|crashes|defect|behavior is/i.test(normalized);
  
  if (hasExpected && hasActual) {
    expActScore = 95;
    expActFeedback = "Great! Both Expected and Actual results are explicitly defined.";
  } else if (hasExpected) {
    expActScore = 50;
    expActFeedback = "Expected behavior is described, but you forgot to document the Actual result (what went wrong).";
  } else if (hasActual) {
    expActScore = 50;
    expActFeedback = "Actual behavior is described, but you forgot to document the Expected result (what it should have done).";
  }
  expActScore = Math.min(100, Math.max(0, expActScore));

  // 4. Environment Details Scoring
  let envScore = 0;
  let envFeedback = "Missing environment details (OS, Browser, Device, Build/Version, API Environment). Developers need this to reproduce.";
  
  const browsers = ['chrome', 'firefox', 'safari', 'edge', 'opera', 'browser'];
  const osSystems = ['windows', 'macos', 'mac ', 'sonoma', 'ventura', 'linux', 'ios', 'android', 'ubuntu'];
  const devEnv = ['staging', 'production', 'dev', 'local', 'test env', 'qa env', 'build', 'version', 'v1', 'v2'];
  
  let envMatches = 0;
  browsers.forEach(b => { if (normalized.includes(b)) envMatches++; });
  osSystems.forEach(o => { if (normalized.includes(o)) envMatches++; });
  devEnv.forEach(e => { if (normalized.includes(e)) envMatches++; });
  
  if (envMatches >= 4) {
    envScore = 95;
    envFeedback = "Excellent details! Found browser, operating system, and build environment indicators.";
  } else if (envMatches >= 2) {
    envScore = 65;
    envFeedback = "Some environment parameters found (e.g. browser or OS), but consider creating a formal environment details section/table.";
  } else if (envMatches > 0) {
    envScore = 30;
    envFeedback = "Vague environment reference. Specify exact browser, OS, and system build where this bug occurs.";
  }
  envScore = Math.min(100, Math.max(0, envScore));

  // 5. Severity/Priority Suggestion Scoring
  let sevPriScore = 0;
  let sevPriFeedback = "Missing severity or priority suggestions. Help triage teams by suggesting how impactful this defect is.";
  
  const hasSeverity = /severity|sev\d|critical|blocker|major|minor|cosmetic/i.test(normalized);
  const hasPriority = /priority|p\d|high|medium|low|highest|lowest/i.test(normalized);
  
  if (hasSeverity && hasPriority) {
    sevPriScore = 95;
    sevPriFeedback = "Excellent. Both severity (impact on product) and priority (urgency of fix) are suggested.";
  } else if (hasSeverity || hasPriority) {
    sevPriScore = 60;
    sevPriFeedback = "Suggested severity or priority, but it's best to include both. Severity = technical impact, Priority = business urgency.";
  }
  sevPriScore = Math.min(100, Math.max(0, sevPriScore));

  // 6. Missing Screenshots/Logs Note Scoring
  let screenshotsLogsScore = 0;
  let screenshotsLogsFeedback = "No mention of screenshots, screen recordings, console logs, or stack traces. Visual or console evidence accelerates debugging.";
  
  const screenshotTerms = ['screenshot', 'attachment', 'attached', 'image', 'png', 'jpg', 'gif', 'recording', 'video', 'evidence'];
  const logTerms = ['log', 'console', 'trace', 'stacktrace', 'error log', 'network tab', 'har file', 'exception'];
  
  const hasScreenshots = screenshotTerms.some(term => normalized.includes(term));
  const hasLogs = logTerms.some(term => normalized.includes(term));
  
  if (hasScreenshots && hasLogs) {
    screenshotsLogsScore = 100;
    screenshotsLogsFeedback = "Excellent. You referenced or attached both screenshots (visual proof) and logs (system proof).";
  } else if (hasScreenshots) {
    screenshotsLogsScore = 70;
    screenshotsLogsFeedback = "Visual evidence referenced, but remember to attach console logs/error traces if it's a technical error.";
  } else if (hasLogs) {
    screenshotsLogsScore = 70;
    screenshotsLogsFeedback = "Log files/errors referenced, but consider attaching a screenshot or video recording to show the user flow.";
  }
  screenshotsLogsScore = Math.min(100, Math.max(0, screenshotsLogsScore));

  // Compute Overall Weighted Score
  // Weights: Title (15%), Steps (30%), Exp/Act (25%), Env (15%), Severity (10%), Logs/Screenshots (5%)
  const overallScore = Math.round(
    (titleScore * 0.15) +
    (stepsScore * 0.30) +
    (expActScore * 0.25) +
    (envScore * 0.15) +
    (sevPriScore * 0.10) +
    (screenshotsLogsScore * 0.05)
  );

  // Category and Severity heuristics
  let suggestedSeverity: BugReportAnalysis['suggestedSeverity'] = 'Medium';
  if (normalized.includes('crash') || normalized.includes('exception') || normalized.includes('nullpointer') || normalized.includes('white screen') || normalized.includes('500 error')) {
    suggestedSeverity = 'High';
  }
  if (normalized.includes('security') || normalized.includes('bypass') || normalized.includes('exploit') || normalized.includes('auth bypass')) {
    suggestedSeverity = 'Critical';
  }
  if (normalized.includes('typo') || normalized.includes('font') || normalized.includes('color') || normalized.includes('alignment')) {
    suggestedSeverity = 'Low';
  }

  let suggestedPriority: BugReportAnalysis['suggestedPriority'] = 'Medium';
  if (suggestedSeverity === 'Critical') suggestedPriority = 'Highest';
  else if (suggestedSeverity === 'High') suggestedPriority = 'High';
  else if (suggestedSeverity === 'Low') suggestedPriority = 'Low';

  let category: BugReportAnalysis['category'] = 'Functional';
  if (normalized.includes('crash') || normalized.includes('exception') || normalized.includes('nullpointer')) {
    category = 'Crash';
  } else if (normalized.includes('ui') || normalized.includes('ux') || normalized.includes('css') || normalized.includes('pixel') || normalized.includes('color') || normalized.includes('alignment') || normalized.includes('overlap')) {
    category = 'UI/UX';
  } else if (normalized.includes('slow') || normalized.includes('latency') || normalized.includes('performance') || normalized.includes('delay') || normalized.includes('timeout')) {
    category = 'Performance';
  } else if (normalized.includes('security') || normalized.includes('bypass') || normalized.includes('auth') || normalized.includes('permission')) {
    category = 'Security';
  }

  // Create Heuristics Rewrite (Rule-Based Template Rebuilder)
  const finalTitle = titleText ? titleText.trim() : "Functional - Defect on Page";
  const titleTag = category === 'UI/UX' ? 'UI' : category;
  const formattedTitle = titleText.startsWith('[') ? finalTitle : `[${titleTag}] ${finalTitle}`;

  // Formulate Environment table
  const detectedBrowser = browsers.find(b => normalized.includes(b)) || 'Not specified (e.g. Chrome)';
  const detectedOS = osSystems.find(o => normalized.includes(o)) || 'Not specified (e.g. macOS)';
  const detectedEnv = devEnv.find(e => normalized.includes(e)) || 'Not specified (e.g. Staging)';

  // Build steps markdown
  let stepsMarkdown = "";
  if (numberedSteps && numberedSteps.length > 0) {
    // Extract actual steps text if possible, or build structured mockup
    const stepLines = lines.filter(line => /^\d+[\.\)\-]\s/.test(line));
    if (stepLines.length > 0) {
      stepsMarkdown = stepLines.map(s => s).join('\n');
    }
  }
  
  if (!stepsMarkdown) {
    stepsMarkdown = `1. Navigate to the affected page/component.
2. Perform the action that triggers the issue (e.g. click button, enter text).
3. Observe the system behavior.`;
  }

  // Build expected and actual markdown
  let expectedMarkdown = "The system should complete the action successfully without errors.";
  let actualMarkdown = "An error occurred or the system failed to respond.";

  if (hasExpected) {
    const expLine = lines.find(line => line.toLowerCase().includes('expect'));
    if (expLine) expectedMarkdown = expLine;
  }
  if (hasActual) {
    const actLine = lines.find(line => line.toLowerCase().includes('actual') || line.toLowerCase().includes('but got') || line.toLowerCase().includes('instead'));
    if (actLine) actualMarkdown = actLine;
  }

  const rewrittenReport = `# ${formattedTitle}

## Defect Summary
*A professionally refactored version of the reported issue. This format aligns with industry-standard defect logs for QA teams.*

### Metadata
- **Category:** ${category}
- **Suggested Severity:** ${suggestedSeverity}
- **Suggested Priority:** ${suggestedPriority}

### Environment Details
| Parameter | Value |
| :--- | :--- |
| **Operating System** | ${detectedOS.toUpperCase()} |
| **Browser / Client** | ${detectedBrowser.toUpperCase()} |
| **Environment** | ${detectedEnv.toUpperCase()} |
| **Version/Build** | v1.0.0-draft (Suggested to verify) |

### Steps to Reproduce
${stepsMarkdown}

### Expected Behavior
${expectedMarkdown}

### Actual Behavior
${actualMarkdown}

---

### Supporting Evidence & Diagnostics
* **Screenshots:** [Add link/attachment here]
* **Console Logs:**
\`\`\`
${hasLogs ? lines.find(l => l.toLowerCase().includes('log') || l.toLowerCase().includes('error')) || 'No logs snippet found. Please attach.' : 'No console errors attached. Run the step again with developer tools open and paste the stack trace.'}
\`\`\`
`;

  const scores: CriteriaScores = {
    titleClarity: titleScore,
    stepsToReproduce: stepsScore,
    expectedVsActual: expActScore,
    environmentDetails: envScore,
    severityPriority: sevPriScore,
    screenshotsLogs: screenshotsLogsScore
  };

  const feedback: CriteriaFeedback = {
    titleClarity: titleFeedback,
    stepsToReproduce: stepsFeedback,
    expectedVsActual: expActFeedback,
    environmentDetails: envFeedback,
    severityPriority: sevPriFeedback,
    screenshotsLogs: screenshotsLogsFeedback
  };

  return {
    overallScore,
    scores,
    feedback,
    rewrittenReport,
    suggestedSeverity,
    suggestedPriority,
    category
  };
}
