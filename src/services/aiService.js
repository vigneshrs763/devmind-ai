import { API_ENDPOINTS, apiRequest, isLiveApiEnabled } from './apiClient';

// Frontend interaction simulation for AI Assistant.
// Explicitly labels simulated output so it is never misrepresented as a real LLM response.

const SIMULATION_TEMPLATES = {
  explain: (prompt) => ({
    content:
      `[Simulation Mode — no live AI model connected]\n\nFor "${prompt}", a real Gemini backend would inspect the AST, summarize input/output contracts, highlight side effects, and walk through branching logic step by step. Below is a structured template showing how DevMind AI formats explanations:`,
    codeBlock: {
      language: 'markdown',
      code: `## Code Walkthrough Template
1. **Purpose**: Summarize the primary responsibility in one sentence.
2. **Inputs & State**: Identify parameters, external deps, and mutations.
3. **Control Flow**: Map guards, async calls, and error boundaries.
4. **Edge Cases**: Flag null inputs, timeouts, and empty collections.`,
    },
  }),
  bugs: () => ({
    content:
      '[Simulation Mode — no live AI model connected]\n\nHere is a sample checklist of common bugs DevMind AI flags once connected to your backend Gemini API:',
    codeBlock: {
      language: 'javascript',
      code: `// Safer pattern: guard async responses & strict equality
async function loadUser(id) {
  if (typeof id !== 'string' || id.trim() === '') {
    throw new Error('Invalid user ID');
  }
  const res = await fetch(\`/api/users/\${encodeURIComponent(id)}\`);
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  return res.json();
}`,
    },
  }),
  optimize: () => ({
    content:
      '[Simulation Mode — no live AI model connected]\n\nTo reduce lookup time from O(n²) to O(n), replace repeated `.find()` calls inside loops with a `Map` index. Once live, this assistant will benchmark your exact snippet:',
    codeBlock: {
      language: 'javascript',
      code: `// O(n) lookup instead of nested O(n * m) array scans
const byId = new Map(repositories.map((repo) => [repo.id, repo]));
const enriched = metrics.map((item) => ({
  ...item,
  repo: byId.get(item.repoId) ?? null,
}));`,
    },
  }),
  docs: () => ({
    content:
      '[Simulation Mode — no live AI model connected]\n\nGenerated JSDoc template preview ready to drop above your exported functions:',
    codeBlock: {
      language: 'javascript',
      code: `/**
 * Analyzes repository commit cadence for the active time window.
 * @param {Array<{date: string, count: number}>} commits - Normalized commit logs.
 * @param {number} [windowDays=7] - Rolling interval length in days.
 * @returns {{total: number, averagePerDay: number}} Aggregated cadence metrics.
 */`,
    },
  }),
  repo: () => ({
    content:
      '[Simulation Mode — no live AI model connected]\n\nWhen GitHub OAuth + Gemini API are connected on Express, repository analysis returns an architectural map similar to this example:',
    codeBlock: {
      language: 'text',
      code: `Repository Blueprint Preview
├── src/routes/       → REST endpoints & auth middleware
├── src/services/     → GitHub API & Gemini orchestration
├── src/models/       → MongoDB schemas (User, Repo, Report)
└── src/workers/      → Async insight & digest aggregation`,
    },
  }),
};

export async function sendAssistantMessage(prompt) {
  if (isLiveApiEnabled()) {
    return apiRequest(API_ENDPOINTS.ai.chat, {
      method: 'POST',
      body: JSON.stringify({ prompt }),
    });
  }

  const lower = prompt.toLowerCase();
  let template;
  if (lower.includes('bug') || lower.includes('fix') || lower.includes('error')) {
    template = SIMULATION_TEMPLATES.bugs();
  } else if (lower.includes('optimi') || lower.includes('perf') || lower.includes('fast')) {
    template = SIMULATION_TEMPLATES.optimize();
  } else if (lower.includes('doc') || lower.includes('comment') || lower.includes('jsdoc')) {
    template = SIMULATION_TEMPLATES.docs();
  } else if (lower.includes('repo') || lower.includes('github') || lower.includes('architecture')) {
    template = SIMULATION_TEMPLATES.repo();
  } else {
    template = SIMULATION_TEMPLATES.explain(prompt);
  }

  return {
    isSimulation: true,
    ...template,
  };
}
