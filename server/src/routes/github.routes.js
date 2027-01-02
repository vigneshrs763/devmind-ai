import { Router } from 'express';
import { User } from '../models/User.js';
import { requireAuth, requireDatabase } from '../middleware/auth.js';
import { decryptToken } from '../utils/tokenCrypto.js';

const router = Router();

const CACHE_TTL_MS = 5 * 60 * 1000;
const cache = new Map();

const LANGUAGE_COLORS = {
  TypeScript: '#8B5CF6',
  JavaScript: '#06B6D4',
  Python: '#10B981',
  Java: '#F59E0B',
  'C++': '#EC4899',
  C: '#64748B',
  Go: '#38BDF8',
  Rust: '#F97316',
  HTML: '#EF4444',
  CSS: '#6366F1',
  Shell: '#22C55E',
  PHP: '#A855F7',
  Jupyter: '#FB923C',
  'Jupyter Notebook': '#FB923C',
};

function getHeaders(userToken = '') {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'DevMind-AI-Workspace',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  const token = userToken || process.env.GITHUB_TOKEN;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function formatRelativeTime(isoDate) {
  if (!isoDate) return 'recently';
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

function buildEventAnalytics(events = []) {
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayCounts = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
  const dayPrs = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
  const dateCounts = new Map();
  let pullRequests = 0;
  let reviews = 0;
  let totalPushCommits = 0;

  for (const evt of events) {
    const dt = new Date(evt.created_at);
    const dayKey = dayNames[dt.getUTCDay()];
    const dateStr = dt.toISOString().slice(0, 10);

    if (evt.type === 'PushEvent') {
      const count = evt.payload?.size || evt.payload?.commits?.length || 1;
      totalPushCommits += count;
      dayCounts[dayKey] = (dayCounts[dayKey] || 0) + count;
      dateCounts.set(dateStr, (dateCounts.get(dateStr) || 0) + count);
    } else if (evt.type === 'PullRequestEvent') {
      pullRequests += 1;
      dayPrs[dayKey] = (dayPrs[dayKey] || 0) + 1;
      dateCounts.set(dateStr, (dateCounts.get(dateStr) || 0) + 1);
    } else if (evt.type === 'PullRequestReviewEvent') {
      reviews += 1;
      dateCounts.set(dateStr, (dateCounts.get(dateStr) || 0) + 1);
    } else {
      dateCounts.set(dateStr, (dateCounts.get(dateStr) || 0) + 1);
    }
  }

  const orderedDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const weeklyActivity = orderedDays.map((day) => ({
    day,
    commits: dayCounts[day] || 0,
    prs: dayPrs[day] || 0,
    tasks: (dayCounts[day] || 0) > 0 ? Math.min(8, Math.ceil(dayCounts[day] / 2)) : 0,
    hours: Number((((dayCounts[day] || 0) * 0.45) + (dayPrs[day] || 0) * 0.8).toFixed(1)),
  }));

  const weeks = 26;
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const start = new Date(today);
  start.setUTCDate(start.getUTCDate() - (weeks * 7 - 1));

  const heatmap = [];
  for (let w = 0; w < weeks; w++) {
    const col = [];
    for (let d = 0; d < 7; d++) {
      const cur = new Date(start);
      cur.setUTCDate(start.getUTCDate() + w * 7 + d);
      const dateStr = cur.toISOString().slice(0, 10);
      const count = dateCounts.get(dateStr) || 0;
      let level = 0;
      if (count >= 8) level = 4;
      else if (count >= 5) level = 3;
      else if (count >= 2) level = 2;
      else if (count >= 1) level = 1;
      col.push({ week: w, day: d, date: dateStr, level, count });
    }
    heatmap.push(col);
  }

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyMap = new Map();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - i, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    monthlyMap.set(key, { month: monthNames[d.getUTCMonth()], commits: 0 });
  }
  for (const [dateStr, count] of dateCounts.entries()) {
    const key = dateStr.slice(0, 7);
    if (monthlyMap.has(key)) {
      monthlyMap.get(key).commits += count;
    }
  }

  let streak = 0;
  for (let i = 0; i < 60; i++) {
    const cur = new Date(today);
    cur.setUTCDate(today.getUTCDate() - i);
    const key = cur.toISOString().slice(0, 10);
    if ((dateCounts.get(key) || 0) > 0) {
      streak += 1;
    } else if (i > 0) {
      break;
    }
  }

  const recentEvents = events.slice(0, 8).map((evt) => ({
    id: evt.id,
    type: evt.type.replace('Event', ''),
    repo: evt.repo?.name || '',
    time: formatRelativeTime(evt.created_at),
    message:
      evt.type === 'PushEvent'
        ? `Pushed ${evt.payload?.size || evt.payload?.commits?.length || 1} commit(s)`
        : evt.type === 'CreateEvent'
        ? `Created ${evt.payload?.ref_type || 'resource'} ${evt.payload?.ref || ''}`.trim()
        : evt.type === 'PullRequestEvent'
        ? `${evt.payload?.action || 'Updated'} pull request`
        : evt.type === 'WatchEvent'
        ? 'Starred repository'
        : evt.type.replace('Event', ''),
  }));

  return {
    weeklyActivity,
    heatmap,
    monthlyCommits: Array.from(monthlyMap.values()),
    pullRequests,
    reviews,
    totalPushCommits,
    streak,
    recentEvents,
  };
}

function buildPayload({ ghUser, ghRepos, ghEvents, source, verified }) {
  const langCounts = {};
  let totalStars = 0;
  let totalForks = 0;

  const repositories = ghRepos.map((repo) => {
    totalStars += repo.stargazers_count || 0;
    totalForks += repo.forks_count || 0;
    const lang = repo.language || 'Other';
    if (repo.language) {
      langCounts[lang] = (langCounts[lang] || 0) + 1;
    }
    const health = Math.min(
      98,
      70 +
        (repo.description ? 8 : 0) +
        (repo.license ? 6 : 0) +
        (repo.stargazers_count > 0 ? 6 : 0) +
        (repo.open_issues_count === 0 ? 5 : 2)
    );
    return {
      id: String(repo.id),
      name: repo.name,
      fullName: repo.full_name,
      description: repo.description || 'No description provided on GitHub.',
      language: lang,
      languageColor: LANGUAGE_COLORS[lang] || '#94A3B8',
      stars: repo.stargazers_count || 0,
      forks: repo.forks_count || 0,
      issues: repo.open_issues_count || 0,
      updated: formatRelativeTime(repo.pushed_at || repo.updated_at),
      pushedAt: repo.pushed_at || repo.updated_at,
      health,
      visibility: repo.private ? 'Private' : 'Public',
      htmlUrl: repo.html_url,
      defaultBranch: repo.default_branch,
    };
  });

  const totalLangRepos = Object.values(langCounts).reduce((a, b) => a + b, 0) || 1;
  const languages = Object.entries(langCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({
      name,
      repos: count,
      value: Math.round((count / totalLangRepos) * 100),
      color: LANGUAGE_COLORS[name] || '#94A3B8',
    }));

  const eventStats = buildEventAnalytics(ghEvents);

  const nonZeroMonths = eventStats.monthlyCommits.filter((m) => m.commits > 0).length;
  if (nonZeroMonths <= 1) {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const repoActivityMap = new Map();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
      const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
      repoActivityMap.set(key, { month: monthNames[d.getUTCMonth()], commits: 0 });
    }
    for (const r of ghRepos) {
      const key = (r.pushed_at || r.updated_at || '').slice(0, 7);
      if (repoActivityMap.has(key)) {
        repoActivityMap.get(key).commits += 1;
      }
    }
    eventStats.monthlyReposUpdated = Array.from(repoActivityMap.values());
  }

  return {
    source,
    verified: Boolean(verified),
    syncedAt: new Date().toISOString(),
    profile: {
      username: ghUser.login,
      displayName: ghUser.name || ghUser.login,
      avatarUrl: ghUser.avatar_url,
      htmlUrl: ghUser.html_url,
      bio: ghUser.bio || 'GitHub Developer Profile connected to DevMind AI.',
      publicRepos: ghUser.public_repos ?? repositories.filter((r) => r.visibility === 'Public').length,
      totalRepos: repositories.length,
      followers: ghUser.followers || 0,
      following: ghUser.following || 0,
      totalStars,
      totalForks,
      pullRequestsMerged: eventStats.pullRequests,
      codeReviewsCompleted: eventStats.reviews,
      recentCommits: eventStats.totalPushCommits,
      currentStreak: eventStats.streak,
      location: ghUser.location || 'Not listed',
      company: ghUser.company || 'Independent',
    },
    repositories,
    languages: languages.length ? languages : [{ name: 'Other', value: 100, color: '#94A3B8' }],
    weeklyActivity: eventStats.weeklyActivity,
    monthlyCommits: eventStats.monthlyCommits,
    monthlyReposUpdated: eventStats.monthlyReposUpdated || null,
    heatmap: eventStats.heatmap,
    recentEvents: eventStats.recentEvents,
  };
}

// Verified OAuth endpoint: loads ONLY the signed-in user's own public + private repos!
router.get('/me', requireDatabase, requireAuth, async (req, res, next) => {
  try {
    const userWithToken = await User.findById(req.user._id).select('+githubAccessToken');
    const accessToken = decryptToken(userWithToken?.githubAccessToken || '');

    if (!userWithToken?.githubVerified || !accessToken) {
      return res.status(404).json({
        error: 'GitHub OAuth is not linked for this account yet.',
      });
    }

    const forceRefresh = req.query.refresh === 'true';
    const cacheKey = `oauth:${req.user._id}`;
    const cached = cache.get(cacheKey);
    if (!forceRefresh && cached && Date.now() - cached.at < CACHE_TTL_MS) {
      return res.json({ ...cached.data, cached: true });
    }

    const headers = getHeaders(accessToken);
    const [userRes, reposRes] = await Promise.all([
      fetch('https://api.github.com/user', { headers }),
      fetch('https://api.github.com/user/repos?sort=updated&per_page=100&affiliation=owner,collaborator', { headers }),
    ]);

    if (!userRes.ok) {
      return res.status(502).json({ error: 'GitHub token expired or revoked. Please reconnect with GitHub.' });
    }

    const ghUser = await userRes.json();
    const ghRepos = reposRes.ok ? await reposRes.json() : [];
    const eventsRes = await fetch(`https://api.github.com/users/${encodeURIComponent(ghUser.login)}/events?per_page=100`, { headers });
    const ghEvents = eventsRes.ok ? await eventsRes.json() : [];

    const payload = buildPayload({
      ghUser,
      ghRepos,
      ghEvents,
      source: 'github-oauth-verified',
      verified: true,
    });

    cache.set(cacheKey, { at: Date.now(), data: payload });
    return res.json(payload);
  } catch (err) {
    return next(err);
  }
});

// Public username lookup (no hardcoded default username)
router.get('/intelligence', async (req, res, next) => {
  try {
    const rawUser = String(req.query.username || '').trim().replace(/^@/, '');
    const forceRefresh = req.query.refresh === 'true';

    if (!rawUser) {
      return res.status(400).json({ error: 'GitHub username is required.' });
    }
    if (!/^[a-zA-Z0-9-]+$/.test(rawUser)) {
      return res.status(400).json({ error: 'Invalid GitHub username format.' });
    }

    const cacheKey = `pub:${rawUser.toLowerCase()}`;
    const cached = cache.get(cacheKey);
    if (!forceRefresh && cached && Date.now() - cached.at < CACHE_TTL_MS) {
      return res.json({ ...cached.data, cached: true });
    }

    const headers = getHeaders();
    const [userRes, reposRes, eventsRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(rawUser)}`, { headers }),
      fetch(`https://api.github.com/users/${encodeURIComponent(rawUser)}/repos?sort=updated&per_page=100`, { headers }),
      fetch(`https://api.github.com/users/${encodeURIComponent(rawUser)}/events/public?per_page=100`, { headers }),
    ]);

    if (userRes.status === 404) {
      return res.status(404).json({ error: `GitHub user "${rawUser}" was not found.` });
    }
    if (userRes.status === 403) {
      return res.status(429).json({
        error: 'GitHub API rate limit reached. Connect with GitHub OAuth for your own dedicated quota.',
      });
    }
    if (!userRes.ok) {
      return res.status(502).json({ error: `GitHub API returned HTTP ${userRes.status}.` });
    }

    const ghUser = await userRes.json();
    const ghRepos = reposRes.ok ? await reposRes.json() : [];
    const ghEvents = eventsRes.ok ? await eventsRes.json() : [];

    const payload = buildPayload({
      ghUser,
      ghRepos,
      ghEvents,
      source: 'github-live-api',
      verified: false,
    });

    cache.set(cacheKey, { at: Date.now(), data: payload });
    return res.json(payload);
  } catch (err) {
    return next(err);
  }
});

export default router;
