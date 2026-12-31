import { Router } from 'express';
import { Task } from '../models/Task.js';
import { Goal } from '../models/Goal.js';
import { Report } from '../models/Report.js';
import { ChatSession } from '../models/ChatSession.js';
import { CodeAnalysis } from '../models/CodeAnalysis.js';
import { ProjectPlan } from '../models/ProjectPlan.js';
import { requireAuth, requireDatabase } from '../middleware/auth.js';

const router = Router();
router.use(requireDatabase, requireAuth);

// --- Dashboard Summary (real MongoDB counts) ---
router.get('/summary', async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [tasks, goals, chatCount, analysisCount, planCount, reportCount] = await Promise.all([
      Task.find({ userId }),
      Goal.find({ userId }),
      ChatSession.countDocuments({ userId }),
      CodeAnalysis.countDocuments({ userId }),
      ProjectPlan.countDocuments({ userId }),
      Report.countDocuments({ userId }),
    ]);

    const completedTasks = tasks.filter((t) => t.done).length;
    const taskRatio = tasks.length ? completedTasks / tasks.length : 0;
    const goalRatio = goals.length
      ? goals.reduce((acc, g) => acc + Math.min(g.current / g.target, 1), 0) / goals.length
      : 0;
    const liveScore = Math.round(52 + taskRatio * 24 + goalRatio * 24);

    res.json({
      counts: {
        tasksTotal: tasks.length,
        tasksCompleted: completedTasks,
        goalsTotal: goals.length,
        chatSessions: chatCount,
        codeAnalyses: analysisCount,
        projectPlans: planCount,
        reports: reportCount,
      },
      productivityScore: liveScore,
    });
  } catch (err) {
    next(err);
  }
});

// --- Tasks CRUD ---
router.get('/tasks', async (req, res, next) => {
  try {
    const tasks = await Task.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ tasks });
  } catch (err) {
    next(err);
  }
});

router.post('/tasks', async (req, res, next) => {
  try {
    const { title, category = 'Sprint', priority = 'Medium', duration = '40m' } = req.body || {};
    if (!title?.trim()) {
      return res.status(400).json({ error: 'Task title is required.' });
    }
    const task = await Task.create({
      userId: req.user._id,
      title: String(title).trim(),
      category,
      priority,
      duration,
      done: false,
    });
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
});

router.patch('/tasks/:id', async (req, res, next) => {
  try {
    const updates = {};
    if (typeof req.body?.done === 'boolean') updates.done = req.body.done;
    if (typeof req.body?.title === 'string' && req.body.title.trim()) updates.title = req.body.title.trim();
    if (['High', 'Medium', 'Low'].includes(req.body?.priority)) updates.priority = req.body.priority;

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: updates },
      { new: true }
    );
    if (!task) return res.status(404).json({ error: 'Task not found.' });
    res.json({ task });
  } catch (err) {
    next(err);
  }
});

router.delete('/tasks/:id', async (req, res, next) => {
  try {
    const deleted = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!deleted) return res.status(404).json({ error: 'Task not found.' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// --- Goals CRUD ---
router.get('/goals', async (req, res, next) => {
  try {
    const goals = await Goal.find({ userId: req.user._id }).sort({ createdAt: 1 });
    res.json({ goals });
  } catch (err) {
    next(err);
  }
});

router.patch('/goals/:id', async (req, res, next) => {
  try {
    const current = Number(req.body?.current);
    if (Number.isNaN(current) || current < 0) {
      return res.status(400).json({ error: 'Valid non-negative current value is required.' });
    }
    const goal = await Goal.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: { current } },
      { new: true }
    );
    if (!goal) return res.status(404).json({ error: 'Goal not found.' });
    res.json({ goal });
  } catch (err) {
    next(err);
  }
});

// --- Reports CRUD ---
router.get('/reports', async (req, res, next) => {
  try {
    const reports = await Report.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ reports });
  } catch (err) {
    next(err);
  }
});

router.post('/reports', async (req, res, next) => {
  try {
    const { title, period, type = 'Productivity', score = 88, highlights = '' } = req.body || {};
    if (!title?.trim()) {
      return res.status(400).json({ error: 'Report title is required.' });
    }
    const report = await Report.create({
      userId: req.user._id,
      title: String(title).trim(),
      period: period || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      type,
      score: Math.min(100, Math.max(0, Number(score) || 88)),
      highlights,
      status: 'Saved in MongoDB',
    });
    res.status(201).json({ report });
  } catch (err) {
    next(err);
  }
});

router.delete('/reports/:id', async (req, res, next) => {
  try {
    const deleted = await Report.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!deleted) return res.status(404).json({ error: 'Report not found.' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
