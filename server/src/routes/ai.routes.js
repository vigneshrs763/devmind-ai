import { Router } from 'express';
import { ChatSession } from '../models/ChatSession.js';
import { CodeAnalysis } from '../models/CodeAnalysis.js';
import { ProjectPlan } from '../models/ProjectPlan.js';
import { requireAuth, requireDatabase } from '../middleware/auth.js';

const router = Router();
router.use(requireDatabase, requireAuth);

function buildSimulationReply(prompt) {
  const lower = prompt.toLowerCase();
  if (lower.includes('bug') || lower.includes('fix')) {
    return {
      isSimulation: true,
      content: '[Simulation Mode — add GEMINI_API_KEY in server/.env for live Gemini responses]\n\nCommon defensive fix pattern:',
      codeBlock: {
        language: 'javascript',
        code: `async function safeFetch(url) {\n  const res = await fetch(url);\n  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);\n  return res.json();\n}`,
      },
    };
  }
  if (lower.includes('optimi') || lower.includes('perf')) {
    return {
      isSimulation: true,
      content: '[Simulation Mode — add GEMINI_API_KEY in server/.env for live Gemini responses]\n\nIndex lookups with a Map to drop from O(n²) to O(n):',
      codeBlock: {
        language: 'javascript',
        code: `const byId = new Map(items.map((item) => [item.id, item]));\nconst enriched = refs.map((r) => byId.get(r.id) ?? null);`,
      },
    };
  }
  return {
    isSimulation: true,
    content: `[Simulation Mode — saved to MongoDB, add GEMINI_API_KEY in server/.env for live responses]\n\nStructured checklist for: "${prompt}"`,
    codeBlock: {
      language: 'markdown',
      code: `1. Clarify inputs, outputs, and edge cases.\n2. Keep side effects isolated in service modules.\n3. Add error boundaries and unit checks.`,
    },
  };
}

// --- Chat Sessions ---
router.get('/assistant/sessions', async (req, res, next) => {
  try {
    const sessions = await ChatSession.find({ userId: req.user._id }).sort({ updatedAt: -1 });
    res.json({ sessions });
  } catch (err) {
    next(err);
  }
});

router.post('/assistant/sessions', async (req, res, next) => {
  try {
    const session = await ChatSession.create({
      userId: req.user._id,
      title: req.body?.title?.trim() || 'New Conversation',
      messages: [],
    });
    res.status(201).json({ session });
  } catch (err) {
    next(err);
  }
});

router.delete('/assistant/sessions/:id', async (req, res, next) => {
  try {
    const deleted = await ChatSession.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!deleted) return res.status(404).json({ error: 'Chat session not found.' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post('/assistant/chat', async (req, res, next) => {
  try {
    const { sessionId, prompt } = req.body || {};
    if (!prompt?.trim()) {
      return res.status(400).json({ error: 'Prompt text is required.' });
    }

    let session = sessionId
      ? await ChatSession.findOne({ _id: sessionId, userId: req.user._id })
      : null;

    if (!session) {
      session = await ChatSession.create({
        userId: req.user._id,
        title: String(prompt).trim().slice(0, 40),
        messages: [],
      });
    } else if (session.messages.length === 0) {
      session.title = String(prompt).trim().slice(0, 40);
    }

    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    session.messages.push({ role: 'user', content: String(prompt).trim(), timestamp: nowLabel });

    let reply;
    if (process.env.GEMINI_API_KEY) {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `You are DevMind AI, a concise senior software engineer. ${prompt}` }] }],
          }),
        }
      );
      if (geminiRes.ok) {
        const data = await geminiRes.json();
        const text =
          data?.candidates?.[0]?.content?.parts?.[0]?.text ||
          'No response returned from Gemini API.';
        reply = { isSimulation: false, content: text };
      } else {
        reply = buildSimulationReply(prompt);
      }
    } else {
      reply = buildSimulationReply(prompt);
    }

    const assistantMsg = {
      role: 'assistant',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ...reply,
    };
    session.messages.push(assistantMsg);
    await session.save();

    res.json({ session, reply: assistantMsg });
  } catch (err) {
    next(err);
  }
});

// --- Saved Code Analyses ---
router.get('/code/history', async (req, res, next) => {
  try {
    const analyses = await CodeAnalysis.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ analyses });
  } catch (err) {
    next(err);
  }
});

router.post('/code/save', async (req, res, next) => {
  try {
    const { fileName, language, analysisType, source, score, summary, metrics, findings } = req.body || {};
    if (!language || !analysisType || !summary) {
      return res.status(400).json({ error: 'Incomplete analysis payload.' });
    }
    const analysis = await CodeAnalysis.create({
      userId: req.user._id,
      fileName: fileName || 'snippet.js',
      language,
      analysisType,
      source: source || 'local-heuristic',
      score: Number(score) || 0,
      summary,
      metrics: metrics || {},
      findings: Array.isArray(findings) ? findings : [],
    });
    res.status(201).json({ analysis });
  } catch (err) {
    next(err);
  }
});

// --- Saved Project Plans ---
router.get('/project/plans', async (req, res, next) => {
  try {
    const plans = await ProjectPlan.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ plans });
  } catch (err) {
    next(err);
  }
});

router.post('/project/plans', async (req, res, next) => {
  try {
    const payload = req.body || {};
    if (!payload.name?.trim()) {
      return res.status(400).json({ error: 'Project name is required.' });
    }
    const plan = await ProjectPlan.create({
      userId: req.user._id,
      name: String(payload.name).trim(),
      description: payload.description || '',
      category: payload.category || 'Full-Stack SaaS',
      language: payload.language || 'TypeScript',
      experience: payload.experience || 'Intermediate',
      source: payload.source || 'blueprint-generator',
      architecture: payload.architecture || [],
      techStack: payload.techStack || [],
      roadmap: payload.roadmap || [],
      tasks: payload.tasks || [],
      challenges: payload.challenges || [],
    });
    res.status(201).json({ plan });
  } catch (err) {
    next(err);
  }
});

router.delete('/project/plans/:id', async (req, res, next) => {
  try {
    const deleted = await ProjectPlan.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!deleted) return res.status(404).json({ error: 'Project plan not found.' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
