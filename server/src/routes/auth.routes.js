import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import {
  clearAuthCookie,
  requireAuth,
  requireDatabase,
  setAuthCookie,
  signToken,
} from '../middleware/auth.js';
import { seedUserWorkspace } from '../utils/seedUserWorkspace.js';

const router = Router();

router.post('/register', requireDatabase, async (req, res, next) => {
  try {
    const { name, email, password, githubUsername = '' } = req.body || {};

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    }

    const cleanGithub = String(githubUsername || '').trim().replace(/^@/, '');
    if (cleanGithub && !/^[a-zA-Z0-9-]+$/.test(cleanGithub)) {
      return res.status(400).json({ error: 'GitHub username can only contain letters, numbers, and hyphens.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(String(password), 12);
    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      githubUsername: cleanGithub,
    });

    await seedUserWorkspace(user._id);

    const token = signToken(user._id.toString());
    setAuthCookie(res, token);

    return res.status(201).json({ user: user.toSafeJSON(), token });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', requireDatabase, async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email?.trim() || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken(user._id.toString());
    setAuthCookie(res, token);

    return res.json({ user: user.toSafeJSON(), token });
  } catch (err) {
    return next(err);
  }
});

router.post('/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

router.get('/me', requireDatabase, requireAuth, (req, res) => {
  res.json({ user: req.user.toSafeJSON() });
});

router.patch('/profile', requireDatabase, requireAuth, async (req, res, next) => {
  try {
    const allowed = ['name', 'role', 'location', 'company', 'bio', 'githubUsername'];
    const updates = {};
    for (const key of allowed) {
      if (typeof req.body?.[key] === 'string') {
        updates[key] = req.body[key].trim();
      }
    }

    if (req.body?.preferences && typeof req.body.preferences === 'object') {
      const pref = req.body.preferences;
      if (['purple', 'cyan', 'emerald'].includes(pref.accent)) {
        updates['preferences.accent'] = pref.accent;
      }
      if (typeof pref.ambientGlow === 'boolean') {
        updates['preferences.ambientGlow'] = pref.ambientGlow;
      }
      if (typeof pref.twoFactorPreview === 'boolean') {
        updates['preferences.twoFactorPreview'] = pref.twoFactorPreview;
      }
      if (pref.notifications && typeof pref.notifications === 'object') {
        for (const nKey of ['weeklyDigest', 'codeAlerts', 'streakReminders', 'releaseNotes']) {
          if (typeof pref.notifications[nKey] === 'boolean') {
            updates[`preferences.notifications.${nKey}`] = pref.notifications[nKey];
          }
        }
      }
    }

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    return res.json({ user: updated.toSafeJSON() });
  } catch (err) {
    return next(err);
  }
});

router.get('/github', (req, res) => {
  if (!process.env.GITHUB_CLIENT_ID || !process.env.GITHUB_CLIENT_SECRET) {
    return res.status(501).json({
      error: 'GitHub OAuth is not configured yet. Add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in server/.env.',
    });
  }
  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID,
    redirect_uri: process.env.GITHUB_CALLBACK_URL || 'http://localhost:5000/api/auth/github/callback',
    scope: 'read:user user:email repo',
  });
  return res.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
});

export default router;
