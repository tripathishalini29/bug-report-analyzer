# 🛠️ AI-Powered Bug Report Quality Analyzer & Refactorer

[![TypeScript](https://img.shields.io/badge/Language-TypeScript-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/Framework-React%2019-cyan.svg)](https://react.dev/)
[![Playwright](https://img.shields.io/badge/Testing-Playwright%20E2E-green.svg)](https://playwright.dev/)
[![AI-Powered](https://img.shields.io/badge/AI--Integration-Gemini%203.5-orange.svg)](https://deepmind.google/technologies/gemini/)

![Dashboard Preview](./screenshots/dashboard_preview.png)

A portfolio-grade developer and QA productivity tool that evaluates the writing quality of bug reports against industry-standard defect logging criteria. It scores report details, highlights areas of improvement, and uses generative AI to instantly refactor weak, vague logs into professional, structured, developer-actionable markdown bug reports.

This project is tailored to demonstrate advanced **Defect Lifecycle Knowledge, Static Analysis Heuristics, AI Integration, and Modern Test Automation (Playwright)** for senior QA Automation & Manual Testing roles (6+ YOE).

---

## 🌟 Key Features

1. **Defect Quality Scoring**:
   Scores bug reports across **six core quality dimensions**:
   * **Title Clarity**: Specificity, component categorization, and action-verb usage.
   * **Steps to Reproduce**: Sequential, structured reproduction instructions.
   * **Expected vs. Actual Outcome**: Logical distinction between success and failure states.
   * **Environment Details**: Detection of browser, OS, build numbers, and environments.
   * **Severity/Priority Selection**: Rational recommendations for triage urgency.
   * **Evidence & Diagnostics**: Reference to logs, console traces, screenshots, or recording artifacts.

2. **Dual Triage Engines**:
   * **Gemini 3.5 AI Engine**: Conducts deep semantic evaluation of text, returns descriptive structural feedback, and writes highly polished defect logs.
   * **Local Heuristic Fallback Engine**: Fully functional offline parser that uses regex and substring heuristics to score formatting and reassemble the text into a standard template without API tokens.

3. **Interactive UI / Dashboard**:
   * ** circular SVG Score Gauge** with custom color ranges (Red: Weak, Orange: Needs Polish, Green: Professional).
   * **Interactive Accordion Feedback** detailing issues and corrections.
   * **Comparison Split-Screen Diff View** showing original raw reports side-by-side with refactored versions.
   * **Direct Markdown Export** and copy-to-clipboard utilities.
   * **Preset Sandbox Sidebar** pre-loaded with 5 representative bug reports (from terrible to perfect).

---

## 🛠️ Technology Stack

* **Frontend Build**: Vite + React 19 + TypeScript
* **Styling**: Vanilla CSS3 (Custom design tokens, glassmorphism card layouts, fluid micro-animations)
* **SDK Integration**: `@google/generative-ai` (Generative AI client-side requests)
* **Automation Testing**: Playwright E2E Testing Framework (TS)
* **Icons Library**: `lucide-react`

---

## 📁 Repository Structure

```text
bug-report-analyzer/
├── e2e/
│   └── analyzer.spec.ts        # Playwright Automated E2E Test Suite
├── screenshots/
│   └── dashboard_preview.png   # Dashboard Preview Screenshot
├── samples/                    # Preset QA Bug Report Markdown templates
│   ├── bug_01_terrible_login.md
│   ├── bug_02_weak_checkout.md
│   ├── bug_03_vague_api_error.md
│   ├── bug_04_good_search_filter.md
│   └── bug_05_detailed_crash.md
├── src/
│   ├── components/             # Reusable UI components
│   │   ├── Header.tsx
│   │   ├── SettingsModal.tsx
│   │   ├── BugReportForm.tsx
│   │   ├── ScoreMeter.tsx
│   │   ├── AnalysisDetails.tsx
│   │   ├── RewriteViewer.tsx
│   │   └── SampleSelector.tsx
│   ├── services/               # Core business services
│   │   ├── gemini.ts           # Gemini API Prompt Engineering
│   │   └── heuristics.ts       # Local Static Parser
│   ├── App.tsx                 # Application orchestrator
│   ├── index.css               # Premium CSS Design System
│   └── types.ts                # TypeScript interfaces
├── playwright.config.ts        # Playwright Test Config (Vite server auto-spin)
└── package.json
```

---

## 🚀 Installation & Local Execution

Ensure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

1. **Clone & Open the Directory**:
   ```bash
   cd /Users/ankitkushwaha/Desktop/bug-report-analyzer
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Install Playwright Browsers**:
   ```bash
   npx playwright install chromium
   ```

4. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Open your browser to `http://localhost:5173`.

5. **Build for Production**:
   ```bash
   npm run build
   ```

---

## 🧪 E2E Test Suite Automation (QA Showcase)

Demonstrating senior QA expertise in writing clean, reliable, and decoupled browser tests, this project includes a Playwright test suite covering application rendering, local evaluation logic, API key settings storage, and interactive tab switching.

### Run Automated Tests:
```bash
npm run test:e2e
```

**What the tests verify**:
* **Initial Render States**: Ensure appropriate headers and placeholder promo states appear.
* **State Management**: Verify that the Settings modal reads and writes keys to `localStorage` safely.
* **Component Interactivity**: Select presets, load inputs, and verify that values match the sample payloads.
* **Offline Fallback Engine**: Trigger local heuristics scoring and check that results render scores, gauges, and markdown output boxes without hitting the network.
* **Tab-Switching Layouts**: Confirm that "AI Refactored", "Raw Markdown", and "Side-by-Side Diff" views swap and layout elements correctly.

---

## 💡 Resume Integration Notes (Senior QA / Test Architect)

Integrating this project into a resume demonstrates:
* **Defect Prevention and Lifecycle Understanding**: Shows that you don't just "find" bugs, you understand how to write and enforce high-quality logs that prevent bottlenecks in engineering.
* **Front-End & JS Capabilities**: Showcases clean React functional component development, hooks usage, and custom styling systems without bloated CSS frame wrappers.
* **AI Tooling Savvy**: Showcases prompt engineering techniques and structured JSON schemas from generative models.
* **Advanced E2E Automation**: Exhibits Playwright automation competency, configuring isolated worker processes, custom test tags, and mock state configurations.

---

## ⚠️ Limitations

* **Client-Side Key Requirement**: Direct client-side API usage requires users to input their own Gemini API key. In a production system, this should be proxied through a secure backend server to hide API secrets.
* **Local Heuristic Restructuring**: The offline heuristics engine refactors reports using pre-defined layout mappings. It is structural and cannot deduce details missing in the text (like the AI can).

---

## 🔮 Future Improvements

1. **Jira Integration**: Directly export refactored bugs into Jira using Jira Cloud REST APIs.
2. **Automated Recording OCR**: Allow uploading MP4/GIF screen recordings and use OCR/multimodal LLMs to automatically write the bug report from the video content.
3. **Duplicates Detector**: Integrate semantic similarity check algorithms to flag if a similar defect has already been logged.
