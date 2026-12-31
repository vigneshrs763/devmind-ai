// Centralized DEMO DATA for DevMind AI frontend preview.
// Keep completely isolated from live API services in src/services/.

export const DEMO_USER = {
  name: 'Alex Morgan',
  handle: '@alexmorgan-dev',
  role: 'Senior Full-Stack Engineer',
  email: 'alex.morgan@example.dev',
  location: 'San Francisco, CA',
  company: 'DevMind Preview Workspace',
  bio: 'Building resilient distributed systems, developer tooling, and crisp web interfaces.',
  joinedAt: 'Demo Mode • Not synced to MongoDB',
};

export const DEMO_KPI_STATS = [
  {
    id: 'repos',
    label: 'Total Repositories',
    value: 42,
    suffix: '',
    delta: '+4 this month',
    trend: 'up',
    icon: 'FolderGit2',
    accent: 'purple',
  },
  {
    id: 'contributions',
    label: 'Total Contributions',
    value: 1482,
    suffix: '',
    delta: '+18.4% vs last quarter',
    trend: 'up',
    icon: 'GitCommitHorizontal',
    accent: 'cyan',
  },
  {
    id: 'streak',
    label: 'Current Coding Streak',
    value: 23,
    suffix: ' days',
    delta: 'Personal best: 38 days',
    trend: 'up',
    icon: 'Flame',
    accent: 'amber',
  },
  {
    id: 'score',
    label: 'Developer Score',
    value: 91,
    suffix: '/100',
    delta: '+6 pts this week',
    trend: 'up',
    icon: 'Sparkles',
    accent: 'emerald',
  },
];

export const WEEKLY_ACTIVITY_DATA = [
  { day: 'Mon', commits: 14, hours: 6.2, tasks: 5, prs: 2 },
  { day: 'Tue', commits: 21, hours: 7.5, tasks: 7, prs: 3 },
  { day: 'Wed', commits: 18, hours: 6.8, tasks: 6, prs: 1 },
  { day: 'Thu', commits: 26, hours: 8.4, tasks: 8, prs: 4 },
  { day: 'Fri', commits: 19, hours: 6.5, tasks: 6, prs: 2 },
  { day: 'Sat', commits: 9, hours: 3.1, tasks: 3, prs: 1 },
  { day: 'Sun', commits: 12, hours: 4.0, tasks: 4, prs: 1 },
];

export const MONTHLY_COMMIT_TREND = [
  { month: 'Jul', commits: 168, velocity: 72 },
  { month: 'Aug', commits: 194, velocity: 78 },
  { month: 'Sep', commits: 182, velocity: 76 },
  { month: 'Oct', commits: 231, velocity: 84 },
  { month: 'Nov', commits: 258, velocity: 88 },
  { month: 'Dec', commits: 274, velocity: 91 },
];

export const LANGUAGE_BREAKDOWN = [
  { name: 'TypeScript', value: 38, color: '#8B5CF6' },
  { name: 'JavaScript', value: 24, color: '#06B6D4' },
  { name: 'Python', value: 18, color: '#10B981' },
  { name: 'Go', value: 12, color: '#38BDF8' },
  { name: 'SQL / Other', value: 8, color: '#F59E0B' },
];

export const DEMO_REPOSITORIES = [
  {
    id: 'repo-1',
    name: 'devmind-core',
    description: 'Event-driven repository indexer and AST context engine for AI-assisted reviews.',
    language: 'TypeScript',
    languageColor: '#8B5CF6',
    stars: 342,
    forks: 48,
    issues: 7,
    updated: '2h ago',
    health: 95,
    visibility: 'Public',
    weeklyCommits: 34,
  },
  {
    id: 'repo-2',
    name: 'pulse-metrics-ui',
    description: 'Lightweight telemetry and developer analytics primitives built with React and Recharts.',
    language: 'JavaScript',
    languageColor: '#06B6D4',
    stars: 218,
    forks: 31,
    issues: 4,
    updated: '6h ago',
    health: 92,
    visibility: 'Public',
    weeklyCommits: 22,
  },
  {
    id: 'repo-3',
    name: 'py-ast-sentinel',
    description: 'Static pattern detector and dependency auditor designed for CI pipelines.',
    language: 'Python',
    languageColor: '#10B981',
    stars: 164,
    forks: 22,
    issues: 3,
    updated: '1d ago',
    health: 89,
    visibility: 'Public',
    weeklyCommits: 15,
  },
  {
    id: 'repo-4',
    name: 'stream-gateway',
    description: 'Low-latency Go API gateway with token-bucket rate limiting and webhook retries.',
    language: 'Go',
    languageColor: '#38BDF8',
    stars: 129,
    forks: 19,
    issues: 2,
    updated: '2d ago',
    health: 94,
    visibility: 'Public',
    weeklyCommits: 11,
  },
  {
    id: 'repo-5',
    name: 'schema-forge-cli',
    description: 'Migration diff generator and schema linting toolkit for MongoDB & PostgreSQL.',
    language: 'TypeScript',
    languageColor: '#8B5CF6',
    stars: 96,
    forks: 14,
    issues: 5,
    updated: '4d ago',
    health: 86,
    visibility: 'Private',
    weeklyCommits: 9,
  },
  {
    id: 'repo-6',
    name: 'focus-sprint-notes',
    description: 'Keyboard-first engineering journal with markdown sync and weekly retrospectives.',
    language: 'JavaScript',
    languageColor: '#06B6D4',
    stars: 74,
    forks: 9,
    issues: 1,
    updated: '5d ago',
    health: 90,
    visibility: 'Public',
    weeklyCommits: 6,
  },
];

export const AI_INSIGHTS_DEMO = [
  {
    id: 'ins-1',
    tag: 'Focus Optimization',
    title: 'Peak deep-work window detected on Thursdays (10 AM – 1 PM)',
    description: 'Demo activity suggests 34% fewer PR revisions on commits authored during uninterrupted morning blocks.',
    metric: '+34% review pass rate',
    type: 'productivity',
  },
  {
    id: 'ins-2',
    tag: 'Code Quality',
    title: 'Consider extracting shared validation hooks in devmind-core',
    description: 'Three demo feature branches touch similar payload guards. Centralizing them reduces duplication.',
    metric: '-18% boilerplate',
    type: 'quality',
  },
  {
    id: 'ins-3',
    tag: 'Weekly Summary',
    title: '119 simulated commits across 6 active repositories',
    description: 'Velocity rose +12% week-over-week with strong TypeScript & Python balance. Connect GitHub OAuth for live metrics.',
    metric: 'Demo Report Ready',
    type: 'summary',
  },
];

export const GITHUB_PROFILE_DEMO = {
  username: 'alexmorgan-dev',
  displayName: 'Alex Morgan',
  bio: 'Full-stack engineer focused on developer experience, AI tooling, and fast web apps.',
  publicRepos: 36,
  totalRepos: 42,
  followers: 618,
  following: 124,
  totalStars: 1023,
  totalForks: 143,
  pullRequestsMerged: 87,
  codeReviewsCompleted: 142,
  location: 'San Francisco, CA',
  company: 'Independent Builder',
};

// Deterministic 26-week x 7-day heatmap matrix (values 0..4)
export function generateContributionHeatmap(weeks = 26) {
  const matrix = [];
  for (let w = 0; w < weeks; w++) {
    const col = [];
    for (let d = 0; d < 7; d++) {
      const seed = (w * 13 + d * 7 + (w % 5) * 3) % 19;
      let level = 0;
      if (seed > 15) level = 4;
      else if (seed > 11) level = 3;
      else if (seed > 7) level = 2;
      else if (seed > 3) level = 1;
      const count = level === 0 ? 0 : level * 2 + ((w + d) % 3);
      col.push({ week: w, day: d, level, count });
    }
    matrix.push(col);
  }
  return matrix;
}

export const INITIAL_CHAT_SESSIONS = [
  {
    id: 'chat-1',
    title: 'Refactor API retry middleware',
    updatedAt: 'Today, 11:20 AM',
    messages: [
      {
        id: 'm-1',
        role: 'user',
        content: 'How should I structure exponential backoff in an Express proxy service?',
        timestamp: '11:18 AM',
      },
      {
        id: 'm-2',
        role: 'assistant',
        isSimulation: true,
        timestamp: '11:18 AM',
        content:
          'Frontend Simulation Preview (no live LLM connected): Here is a reference template demonstrating bounded exponential backoff with jitter before you wire up the real Gemini API endpoint.',
        codeBlock: {
          language: 'javascript',
          code: `export async function fetchWithRetry(url, options = {}, retries = 3) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const response = await fetch(url, options);
    if (response.ok || response.status < 500) return response;

    if (attempt === retries) {
      throw new Error(\`Request failed after \${retries + 1} attempts\`);
    }

    const baseDelay = 250 * 2 ** attempt;
    const jitter = Math.floor(Math.random() * 120);
    await new Promise((resolve) => setTimeout(resolve, baseDelay + jitter));
  }
}`,
        },
      },
    ],
  },
  {
    id: 'chat-2',
    title: 'Optimize React list rendering',
    updatedAt: 'Yesterday',
    messages: [
      {
        id: 'm-3',
        role: 'user',
        content: 'Optimize this function for filtering large repository lists.',
        timestamp: '4:05 PM',
      },
      {
        id: 'm-4',
        role: 'assistant',
        isSimulation: true,
        timestamp: '4:05 PM',
        content:
          'Frontend Simulation Preview (no live LLM connected): Memoize derived filters with `useMemo` and normalize the query string once outside the predicate loop.',
        codeBlock: {
          language: 'jsx',
          code: `const filteredRepos = useMemo(() => {
  const q = query.trim().toLowerCase();
  if (!q) return repos;
  return repos.filter(
    (repo) =>
      repo.name.toLowerCase().includes(q) ||
      repo.language.toLowerCase().includes(q)
  );
}, [repos, query]);`,
        },
      },
    ],
  },
];

export const SUGGESTED_PROMPTS = [
  'Explain this code',
  'Find bugs in my code',
  'Optimize this function',
  'Generate documentation',
  'Explain a GitHub repository',
];

export const INITIAL_TASKS = [
  { id: 't-1', title: 'Audit webhook signature verification', category: 'Security', priority: 'High', done: true, duration: '45m' },
  { id: 't-2', title: 'Finalize Dashboard Recharts tooltips', category: 'Frontend', priority: 'Medium', done: true, duration: '1h 10m' },
  { id: 't-3', title: 'Draft MongoDB repository schema', category: 'Backend', priority: 'High', done: false, duration: '1h 30m' },
  { id: 't-4', title: 'Document Express OAuth callback contract', category: 'Docs', priority: 'Low', done: false, duration: '35m' },
  { id: 't-5', title: 'Add integration tests for analyzer heuristics', category: 'Testing', priority: 'Medium', done: false, duration: '55m' },
];

export const DAILY_GOALS_INITIAL = [
  { id: 'g-1', label: 'Deep Coding Time', current: 4.2, target: 6, unit: 'hrs', color: 'purple' },
  { id: 'g-2', label: 'Commits Pushed', current: 9, target: 12, unit: 'commits', color: 'cyan' },
  { id: 'g-3', label: 'Code Reviews', current: 3, target: 4, unit: 'reviews', color: 'emerald' },
  { id: 'g-4', label: 'Focus Tasks Done', current: 4, target: 5, unit: 'tasks', color: 'amber' },
];

export const ACHIEVEMENT_BADGES = [
  { id: 'b-1', title: '21-Day Streak', desc: 'Committed consistently for 3 weeks straight', earned: true, icon: 'Flame', color: 'amber' },
  { id: 'b-2', title: 'Refactor Architect', desc: 'Reduced complexity across 5 demo modules', earned: true, icon: 'Layers', color: 'purple' },
  { id: 'b-3', title: 'Security Sentinel', desc: 'Resolved 10 static security advisories', earned: true, icon: 'ShieldCheck', color: 'cyan' },
  { id: 'b-4', title: 'Open Source Catalyst', desc: 'Reached 1k combined repository stars (demo)', earned: true, icon: 'Star', color: 'emerald' },
  { id: 'b-5', title: 'Zero-Bug Sprint', desc: 'Complete a 14-day sprint without hotfixes', earned: false, icon: 'Target', color: 'slate' },
  { id: 'b-6', title: 'AI Pair Master', desc: 'Run 50 code intelligence sessions', earned: false, icon: 'Sparkles', color: 'slate' },
];

export const REPORTS_DEMO = [
  {
    id: 'rep-1',
    title: 'Weekly Engineering Velocity Digest',
    period: 'Dec 24 – Dec 31, 2026',
    type: 'Productivity',
    status: 'Ready (Demo)',
    score: 91,
    highlights: '119 commits, 14 PRs merged, 23-day coding streak maintained.',
  },
  {
    id: 'rep-2',
    title: 'Repository Health & Dependency Audit',
    period: 'December 2026',
    type: 'GitHub',
    status: 'Ready (Demo)',
    score: 93,
    highlights: '6 active repos scored above 85% health; 2 minor lint warnings.',
  },
  {
    id: 'rep-3',
    title: 'Code Quality & Security Summary',
    period: 'Q4 2026',
    type: 'Code Intelligence',
    status: 'Ready (Demo)',
    score: 88,
    highlights: 'Zero critical hardcoded secrets detected in scanned demo snippets.',
  },
  {
    id: 'rep-4',
    title: 'Focus Habit & Burnout Guardrail',
    period: 'Last 30 Days',
    type: 'Wellness',
    status: 'Ready (Demo)',
    score: 84,
    highlights: 'Healthy weekday cadence with balanced weekend recovery time.',
  },
];

export const SAMPLE_CODE_SNIPPETS = {
  JavaScript: `// Example: Fetch & transform GitHub repository metrics
export async function summarizeRepos(repos, token) {
  const results = [];
  for (let i = 0; i < repos.length; i++) {
    for (let j = 0; j < repos[i].tags.length; j++) {
      if (repos[i].stars == 0) continue;
      console.log('Processing', repos[i].name);
      results.push(repos[i].name);
    }
  }
  try {
    return results;
  } catch (err) {}
}`,
  TypeScript: `interface RepoSummary {
  id: string;
  name: string;
  stars: number;
}

// TODO: add caching layer once MongoDB backend is live
export function rankRepositories(repos: RepoSummary[]): RepoSummary[] {
  return repos
    .filter((repo) => repo.stars > 10)
    .map((repo) => ({ ...repo, name: repo.name.trim() }))
    .sort((a, b) => b.stars - a.stars);
}`,
  Python: `def analyze_commit_bursts(commits):
    """Detect days with unusually high commit frequency."""
    totals = {}
    for entry in commits:
        day = entry.get("day", "unknown")
        totals[day] = totals.get(day, 0) + 1
    # FIXME: replace static threshold with rolling median
    return [d for d, count in totals.items() if count > 15]`,
  Go: `package gateway

import "errors"

func ValidateToken(raw string) error {
	if len(raw) == 0 {
		return errors.New("missing bearer token")
	}
	return nil
}`,
};

export const NOTIFICATIONS_DEMO = [
  { id: 'n-1', title: 'Weekly demo digest generated', time: '12m ago', read: false, category: 'Reports' },
  { id: 'n-2', title: 'GitHub OAuth ready for backend wiring', time: '1h ago', read: false, category: 'Integration' },
  { id: 'n-3', title: '23-day coding streak milestone reached', time: '3h ago', read: true, category: 'Productivity' },
  { id: 'n-4', title: 'Project analyzer template saved locally', time: 'Yesterday', read: true, category: 'Workspace' },
];
