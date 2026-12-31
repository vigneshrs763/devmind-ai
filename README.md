# DevMind AI — Intelligent Developer Workspace

Frontend SaaS application built with React, Vite, Tailwind CSS, Framer Motion, Lucide React, Recharts, and React Router.

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Implemented Pages

- `/` — Landing page (hero, animated dashboard preview, 6 feature cards, workflow, readiness, CTA, footer)
- `/login`, `/signup`, `/forgot-password` — Validated UI authentication flows (clearly labeled as preview mode; no fake backend auth)
- `/dashboard` — Developer overview (KPIs, GitHub activity + heatmap, languages donut, repositories, productivity chart, AI insights)
- `/assistant` — Interactive AI chat simulation (history sidebar, new chat, suggested prompts, copyable code blocks, explicit simulation notice)
- `/github` — GitHub Intelligence (profile overview, metrics, commit trend, heatmap, language breakdown, filterable repos, Connect GitHub CTA)
- `/code-analyzer` — Editor-style code analyzer with file upload and honest browser-side static heuristics
- `/project-analyzer` — Project blueprint generator (architecture, tech stack, roadmap, tasks, challenges, JSON export)
- `/productivity` — Interactive daily goals, task manager, live productivity score, weekly chart, and achievement badges
- `/reports` — Engineering velocity digests, trend chart, and JSON report export
- `/settings` — Profile, account, GitHub OAuth contract, notifications, theme accent & glow controls, and security preview

## Architecture for Future Backend Integration

- Demo data is isolated in `src/data/demoData.js`.
- Future REST/OAuth/Gemini service wrappers live in `src/services/`.
- Copy `.env.example` to `.env` once the Node.js + Express + MongoDB backend is deployed (`VITE_ENABLE_LIVE_API=true`).
- Never place Gemini API keys or GitHub OAuth client secrets in frontend code.
