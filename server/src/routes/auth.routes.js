import { Router } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import {
  clearAuthCookie,
  getJwtSecret,
  requireAuth,
  requireDatabase,
  setAuthCookie,
  signToken,
} from '../middleware/auth.js';
import { seedUserWorkspace } from '../utils/seedUserWorkspace.js';
import { encryptToken } from '../utils/tokenCrypto.js';

const router = Router();

function getPrimaryClientOrigin() {
  const raw = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
  return raw.split(',')[0].trim().replace(/\/$/, '');
}

function getSafeRedirectOrigin(candidate) {
  if (!candidate) return getPrimaryClientOrigin();
  try {
    const parsed = new URL(candidate);
    const allowed = [
      ...(process.env.CLIENT_ORIGIN || 'http://localhost:5173')
        .split(',')
        .map((s) => s.trim().replace(/\/$/, '')),
      'http://localhost:5173',
      'http://127.0.0.1:5173',
    ];
    if (allowed.includes(parsed.origin) || /\.vercel\.app$/.test(parsed.hostname)) {
      return parsed.origin;
    }
  } catch {
    // fallback below
  }
  return getPrimaryClientOrigin();
}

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
      githubVerified: false,
      authProvider: 'local',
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
    const allowed = ['name', 'role', 'location', 'company', 'bio'];
    const updates = {};
    for (const key of allowed) {
      if (typeof req.body?.[key] === 'string') {
        updates[key] = req.body[key].trim();
      }
    }

    if (typeof req.body?.githubUsername === 'string') {
      const clean = req.body.githubUsername.trim().replace(/^@/, '');
      if (clean && !/^[a-zA-Z0-9-]+$/.test(clean)) {
        return res.status(400).json({ error: 'Invalid GitHub username format.' });
      }
      if (clean !== req.user.githubUsername) {
        updates.githubUsername = clean;
        // Manual username edit clears verified OAuth flag so ownership claims stay honest
        updates.githubVerified = false;
        updates.githubAccessToken = '';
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

// Disconnect verified GitHub OAuth link cleanly
router.post('/github/disconnect', requireDatabase, requireAuth, async (req, res, next) => {
  try {
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          githubUsername: '',
          githubAvatar: '',
          githubVerified: false,
          githubAccessToken: '',
        },
        $unset: { githubId: 1 },
      },
      { new: true }
    );
    return res.json({ user: updated.toSafeJSON() });
  } catch (err) {
    return next(err);
  }
});

// Start real GitHub OAuth flow (works for both Login/Signup AND linking an existing session)
router.get('/github', (req, res) => {
  const clientId = (process.env.GITHUB_CLIENT_ID || '').trim();
  const clientSecret = (process.env.GITHUB_CLIENT_SECRET || '').trim();
  const redirectOrigin = getSafeRedirectOrigin(req.query.origin || req.headers.referer);

  if (!clientId || !clientSecret) {
    return res.redirect(
      `${redirectOrigin}/auth/github/success?error=${encodeURIComponent(
        'GitHub OAuth is not configured on the server yet. Add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in Render Environment Variables.'
      )}`
    );
  }

  // Optional: link to an already logged-in user via short-lived token query param
  let linkUserId = null;
  if (req.query.linkToken) {
    try {
      const decoded = jwt.verify(String(req.query.linkToken), getJwtSecret());
      linkUserId = decoded.sub;
    } catch {
      // ignore invalid linkToken and treat as fresh sign-in
    }
  }

  const state = jwt.sign(
    {
      nonce: crypto.randomBytes(12).toString('hex'),
      redirectOrigin,
      linkUserId,
    },
    getJwtSecret(),
    { expiresIn: '10m' }
  );

  const callbackUrl =
    process.env.GITHUB_CALLBACK_URL ||
    `${req.protocol}://${req.get('host')}/api/auth/github/callback`;

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: callbackUrl,
    scope: 'read:user user:email repo',
    state,
  });

  return res.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
});

// GitHub OAuth callback: verifies ownership, encrypts token, links/creates user
router.get('/github/callback', requireDatabase, async (req, res) => {
  const fallbackOrigin = getPrimaryClientOrigin();
  const { code, state, error: oauthError } = req.query;

  let statePayload;
  try {
    statePayload = jwt.verify(String(state || ''), getJwtSecret());
  } catch {
    return res.redirect(
      `${fallbackOrigin}/auth/github/success?error=${encodeURIComponent('OAuth session expired or invalid. Please try again.')}`
    );
  }

  const redirectOrigin = getSafeRedirectOrigin(statePayload.redirectOrigin);

  if (oauthError || !code) {
    return res.redirect(
      `${redirectOrigin}/auth/github/success?error=${encodeURIComponent('GitHub sign-in was cancelled.')}`
    );
  }

  try {
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID.trim(),
        client_secret: process.env.GITHUB_CLIENT_SECRET.trim(),
        code: String(code),
      }),
    });

    const tokenData = await tokenRes.json();
    const accessToken = tokenData?.access_token;
    if (!accessToken) {
      throw new Error(tokenData?.error_description || 'Could not obtain GitHub access token.');
    }

    const ghHeaders = {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${accessToken}`,
      'User-Agent': 'DevMind-AI-Workspace',
      'X-GitHub-Api-Version': '2022-11-28',
    };

    const [profileRes, emailsRes] = await Promise.all([
      fetch('https://api.github.com/user', { headers: ghHeaders }),
      fetch('https://api.github.com/user/emails', { headers: ghHeaders }),
    ]);

    if (!profileRes.ok) {
      throw new Error('Failed to load GitHub profile.');
    }

    const ghProfile = await profileRes.json();
    const ghEmails = emailsRes.ok ? await emailsRes.json() : [];
    const primaryVerified =
      ghEmails.find((e) => e.primary && e.verified)?.email ||
      ghEmails.find((e) => e.verified)?.email ||
      ghProfile.email ||
      `${ghProfile.id}+${ghProfile.login}@users.noreply.github.com`;

    const githubId = String(ghProfile.id);
    const encrypted = encryptToken(accessToken);

    let user = null;

    if (statePayload.linkUserId) {
      // Linking to an existing logged-in DevMind account
      const conflict = await User.findOne({ githubId, _id: { $ne: statePayload.linkUserId } });
      if (conflict) {
        return res.redirect(
          `${redirectOrigin}/auth/github/success?error=${encodeURIComponent(
            `GitHub account @${ghProfile.login} is already linked to another DevMind account.`
          )}`
        );
      }

      user = await User.findByIdAndUpdate(
        statePayload.linkUserId,
        {
          $set: {
            githubId,
            githubUsername: ghProfile.login,
            githubAvatar: ghProfile.avatar_url || '',
            githubVerified: true,
            githubAccessToken: encrypted,
          },
        },
        { new: true }
      );
    }

    if (!user) {
      // Sign in / link by githubId or verified email
      user = await User.findOne({
        $or: [{ githubId }, { email: primaryVerified.toLowerCase() }],
      });

      if (user) {
        user.githubId = githubId;
        user.githubUsername = ghProfile.login;
        user.githubAvatar = ghProfile.avatar_url || '';
        user.githubVerified = true;
        user.githubAccessToken = encrypted;
        if (!user.location && ghProfile.location) user.location = ghProfile.location;
        if (!user.company && ghProfile.company) user.company = ghProfile.company;
        if (!user.bio && ghProfile.bio) user.bio = ghProfile.bio;
        await user.save();
      } else {
        const randomPasswordHash = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 12);
        user = await User.create({
          name: ghProfile.name || ghProfile.login,
          email: primaryVerified.toLowerCase(),
          passwordHash: randomPasswordHash,
          githubId,
          githubUsername: ghProfile.login,
          githubAvatar: ghProfile.avatar_url || '',
          githubVerified: true,
          githubAccessToken: encrypted,
          location: ghProfile.location || '',
          company: ghProfile.company || '',
          bio: ghProfile.bio || '',
          authProvider: 'github',
        });
        await seedUserWorkspace(user._id);
      }
    }

    const sessionToken = signToken(user._id.toString());
    setAuthCookie(res, sessionToken);

    console.log(`[GitHub OAuth] Authenticated @${ghProfile.login} -> redirecting to ${redirectOrigin}`);
    // Pass token in query + cookie so redirects never drop it; frontend strips URL immediately
    return res.redirect(
      `${redirectOrigin}/auth/github/success?token=${encodeURIComponent(sessionToken)}`
    );
  } catch (err) {
    console.error('[GitHub OAuth Error]', err.message);
    return res.redirect(
      `${redirectOrigin}/auth/github/success?error=${encodeURIComponent(err.message || 'GitHub authentication failed.')}`
    );
  }
});

export default router;
