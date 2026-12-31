import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { connectDatabase, getDatabaseStatus } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import workspaceRoutes from './routes/workspace.routes.js';
import aiRoutes from './routes/ai.routes.js';
import githubRoutes from './routes/github.routes.js';
import { getAiProviderStatus } from './services/geminiService.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const ALLOWED_ORIGINS = [
  ...CLIENT_ORIGIN.split(',').map((s) => s.trim()).filter(Boolean),
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
];

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || ALLOWED_ORIGINS.includes(origin) || /\.vercel\.app$/.test(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// Health endpoint showing live MongoDB connection status
app.get('/api/health', (req, res) => {
  const db = getDatabaseStatus();
  const ai = getAiProviderStatus();
  res.json({
    ok: true,
    service: 'devmind-ai-api',
    database: db,
    geminiConfigured: ai.configured,
    aiProvider: ai.provider,
    aiModel: ai.model,
    githubOAuthConfigured: Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/workspace', workspaceRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/github', githubRoutes);

// 404 handler
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
});

// Central error handler
app.use((err, req, res, _next) => {
  console.error('[API Error]', err);
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid resource ID format.' });
  }
  return res.status(500).json({ error: 'Internal server error.' });
});

async function start() {
  await connectDatabase();
  app.listen(PORT, () => {
    console.log(`[API] DevMind AI backend running on http://localhost:${PORT}`);
  });
}

start();
