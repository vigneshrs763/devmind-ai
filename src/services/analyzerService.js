import { API_ENDPOINTS, apiRequest, isLiveApiEnabled } from './apiClient';
import { runLocalCodeHeuristics } from '../utils/codeAnalyzer';

export async function analyzeCodeSnippet({ code, language, analysisType }) {
  if (isLiveApiEnabled()) {
    return apiRequest(API_ENDPOINTS.ai.analyzeCode, {
      method: 'POST',
      body: JSON.stringify({ code, language, analysisType }),
    });
  }

  return runLocalCodeHeuristics(code, language, analysisType);
}

export async function generateProjectBlueprint(form) {
  if (isLiveApiEnabled()) {
    return apiRequest(API_ENDPOINTS.ai.generateProjectPlan, {
      method: 'POST',
      body: JSON.stringify(form),
    });
  }

  const { name, description, category, language, experience } = form;
  const isAdvanced = experience === 'Senior' || experience === 'Advanced';
  const safeName = name.trim() || 'Untitled Project';

  const stacksByLanguage = {
    JavaScript: ['React + Vite', 'Node.js + Express', 'MongoDB + Mongoose', 'Tailwind CSS', 'JWT / OAuth 2.0'],
    TypeScript: ['Next.js / React TS', 'Express TS / NestJS', 'PostgreSQL + Prisma', 'Zod Validation', 'Redis Cache'],
    Python: ['FastAPI', 'React Frontend', 'PostgreSQL + SQLAlchemy', 'Celery Workers', 'Docker'],
    Go: ['Go Fiber / Chi', 'React + Vite', 'PostgreSQL + pgx', 'NATS / Redis Streams', 'OpenTelemetry'],
    Java: ['Spring Boot 3', 'React + Vite', 'PostgreSQL', 'Spring Security', 'Docker Compose'],
  };

  const stack = stacksByLanguage[language] || stacksByLanguage.JavaScript;

  return {
    source: 'blueprint-preview',
    meta: {
      name: safeName,
      category,
      language,
      experience,
      summary: description.trim() || 'Structured starter blueprint generated locally as a frontend preview.',
    },
    architecture: [
      {
        layer: 'Client Interface',
        detail: `Modular ${category} UI with role-aware routing, optimistic mutations, and responsive dark-mode components.`,
      },
      {
        layer: 'API & Auth Layer',
        detail: `RESTful ${language} service enforcing schema validation, rate limiting, and server-side secret isolation.`,
      },
      {
        layer: 'Persistence & Jobs',
        detail: isAdvanced
          ? 'Primary database with indexed audit collections, Redis caching, and background queue workers.'
          : 'Clean document/relational schema with automated backups and scheduled summary jobs.',
      },
      {
        layer: 'Observability',
        detail: 'Structured JSON logs, health check endpoints, latency histograms, and CI lint/test gates.',
      },
    ],
    techStack: stack,
    roadmap: [
      {
        phase: 'Phase 1 • Foundation',
        duration: 'Week 1',
        goal: 'Scaffold monorepo/frontend, configure auth contract, CI linting, and base design tokens.',
      },
      {
        phase: 'Phase 2 • Core Domain',
        duration: 'Weeks 2–3',
        goal: `Implement primary ${category.toLowerCase()} workflows, API persistence, and validation guards.`,
      },
      {
        phase: 'Phase 3 • Intelligence & Insights',
        duration: 'Week 4',
        goal: 'Wire server-side Gemini/analytics endpoints, caching, and interactive visualizations.',
      },
      {
        phase: 'Phase 4 • Hardening & Launch',
        duration: 'Week 5',
        goal: 'End-to-end verification, security review, performance profiling, and deployment pipeline.',
      },
    ],
    tasks: [
      { title: 'Define domain schema & API OpenAPI contract', effort: '4h', owner: 'Backend' },
      { title: 'Implement authentication & protected layout shell', effort: '6h', owner: 'Full-Stack' },
      { title: `Build core ${safeName} interactive workspace screens`, effort: '10h', owner: 'Frontend' },
      { title: 'Add error boundaries, empty states & loading skeletons', effort: '3h', owner: 'Frontend' },
      { title: 'Configure automated smoke tests & staging deploy', effort: '5h', owner: 'DevOps' },
    ],
    challenges: [
      {
        title: 'API Secret & Rate-Limit Management',
        mitigation: 'Proxy all external AI and GitHub requests through the backend with per-user token buckets.',
      },
      {
        title: 'Scope Creep During MVP',
        mitigation: 'Lock Phase 1–2 user journeys before layering secondary integrations or custom themes.',
      },
      {
        title: isAdvanced ? 'Distributed Cache Invalidation' : 'State Consistency Across Views',
        mitigation: isAdvanced
          ? 'Use versioned cache keys and short TTLs for volatile dashboard summaries.'
          : 'Centralize server state fetching and invalidate related views on mutations.',
      },
    ],
  };
}
