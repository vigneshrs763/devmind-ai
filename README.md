# DevMind AI — Intelligent Developer Workspace

Full-stack developer SaaS platform built with **React + Vite + Tailwind CSS + Framer Motion + Recharts** on the frontend and **Node.js + Express + MongoDB Atlas (Mongoose)** on the backend.

## 1. Connect MongoDB Atlas (3 steps)

1. Copy the backend env template:
   ```bash
   cp server/.env.example server/.env
   ```
2. Open `server/.env` and set:
   - `MONGODB_URI` — your MongoDB Atlas connection string
   - `JWT_SECRET` — a long random secret string (32+ characters)
   - *(Optional)* `GEMINI_API_KEY` — enables live Gemini replies in AI Assistant
   - *(Optional)* `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` — enables GitHub OAuth
3. Start the backend and frontend in two terminals:
   ```bash
   # Terminal 1: Backend API + MongoDB (port 5000)
   npm run server:dev

   # Terminal 2: React Frontend (port 5173, proxies /api -> localhost:5000)
   npm run dev
   ```

Verify live status anytime at: `http://localhost:5000/api/health`.

## 2. Real MongoDB Collections (`server/src/models/`)

- `User` — Accounts (bcrypt password hashing, JWT httpOnly cookies, profile & theme preferences)
- `Task` — Productivity task manager CRUD
- `Goal` — Daily coding goals
- `ChatSession` — AI Assistant conversations & code blocks
- `CodeAnalysis` — Saved code analyzer scans
- `ProjectPlan` — Saved project blueprints
- `Report` — Saved engineering reports & snapshots

## 3. Production Build

```bash
npm run build
npm run server:start
```

## 4. Security Notes

- Never commit `server/.env` or expose `MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, or GitHub OAuth secrets to frontend code.
- Frontend calls relative `/api/*` endpoints (proxied by Vite during development).
