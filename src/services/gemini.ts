import { GoogleGenerativeAI } from '@google/generative-ai';
import type { BugReportAnalysis } from '../types';

export async function analyzeBugReportWithGemini(
  content: string,
  apiKey: string
): Promise<BugReportAnalysis> {
  if (!apiKey) {
    throw new Error('Gemini API key is required to use AI analysis.');
  }

  // Initialize the client
  const ai = new GoogleGenerativeAI(apiKey);
  const model = ai.getGenerativeModel({ model: 'gemini-2.5-flash' });

  const prompt = `You are a Principal QA Architect and Defect Triage expert. Your job is to analyze raw bug reports, score them based on writing quality, and rewrite them into professional, clear, and actionable defect logs that developers can easily work on.

Analyze the following user-submitted bug report:

---
${content}
---

Return a JSON response conforming strictly to this interface:

\`\`\`typescript
interface BugReportAnalysis {
  overallScore: number; // Weighted average (0-100) of the criteria scores
  scores: {
    titleClarity: number; // 0 to 100
    stepsToReproduce: number; // 0 to 100
    expectedVsActual: number; // 0 to 100
    environmentDetails: number; // 0 to 100
    severityPriority: number; // 0 to 100
    screenshotsLogs: number; // 0 to 100
  };
  feedback: {
    titleClarity: string; // Explaining why the score was given, and how to improve it
    stepsToReproduce: string;
    expectedVsActual: string;
    environmentDetails: string;
    severityPriority: string;
    screenshotsLogs: string;
  };
  rewrittenReport: string; // Polished, industry-standard GitHub Flavored Markdown (GFM) defect report.
  suggestedSeverity: 'Low' | 'Medium' | 'High' | 'Critical';
  suggestedPriority: 'Low' | 'Medium' | 'High' | 'Highest';
  category: 'Functional' | 'UI/UX' | 'Performance' | 'Security' | 'Crash' | 'Other';
}
\`\`\`

Rules for the 'rewrittenReport' output:
1. Start with a highly descriptive title (e.g. "[Component] Verb phrase describing exact failure state"). Do not put the markdown heading symbol '#' inside the rewritten text, start with '## Defect Details' or similar, as it will be displayed in a panel.
2. Group metadata in a clean list (Category, Severity, Priority).
3. Present Environment details in a beautiful Markdown Table.
4. List steps to reproduce as a numbered list with bold actions (e.g. "1. **Navigate** to Checkout page").
5. Clearly separate **Expected Behavior** and **Actual Behavior** under headers.
6. Create structured sections for **Logs/Diagnostics** and **Supporting Attachments** (providing placeholders like '[Attach Console screenshot here]').
7. Format any error stack trace inside a fenced code block with appropriate language highlighting (e.g., \`\`\`javascript or \`\`\`java).
8. Maintain a strict, professional engineering tone. Avoid any chatty conversations or meta-remarks like "Here is your rewritten report:". Start immediately with the markdown content.`;

  try {
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.1,
      },
    });

    const responseText = result.response.text();
    if (!responseText) {
      throw new Error('Empty response received from Gemini.');
    }

    const parsed: BugReportAnalysis = JSON.parse(responseText);
    
    // Perform simple validations to ensure the AI returned everything required
    if (typeof parsed.overallScore !== 'number') {
      throw new Error('AI analysis failed: Invalid structure returned.');
    }

    return parsed;
  } catch (error: any) {
    console.error('Error during Gemini API call:', error);
    throw new Error(error.message || 'Failed to complete AI analysis. Check your API key and connection.');
  }
}
