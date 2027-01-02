import {
  DEMO_REPOSITORIES,
  GITHUB_PROFILE_DEMO,
  LANGUAGE_BREAKDOWN,
  MONTHLY_COMMIT_TREND,
  WEEKLY_ACTIVITY_DATA,
  generateContributionHeatmap,
} from '../data/demoData';
import { API_ENDPOINTS, apiRequest, getAuthToken } from './apiClient';

// Redirects browser to real GitHub OAuth on Express backend.
// Works for both sign-in/sign-up and linking an existing authenticated session.
export function startGitHubOAuth({ link = false } = {}) {
  const params = new URLSearchParams({ origin: window.location.origin });
  if (link) {
    const token = getAuthToken();
    if (token) params.set('linkToken', token);
  }
  window.location.href = `${API_ENDPOINTS.auth.githubOAuth}?${params.toString()}`;
}

export async function disconnectGitHubAccount() {
  return apiRequest('/auth/github/disconnect', { method: 'POST' });
}

// Fetches ONLY the signed-in user's verified public + private GitHub repos via their OAuth token.
export async function fetchVerifiedGitHub({ refresh = false } = {}) {
  try {
    const query = refresh ? '?refresh=true' : '';
    return await apiRequest(`/github/me${query}`);
  } catch (err) {
    return {
      source: 'error',
      error: err.message,
      profile: null,
      repositories: [],
      languages: [],
      weeklyActivity: [],
      monthlyCommits: [],
      heatmap: [],
      recentEvents: [],
    };
  }
}

// Public username lookup (never falls back to another person's real GitHub account).
export async function fetchGitHubIntelligence(username, { refresh = false, allowDemo = false } = {}) {
  const clean = String(username || '').trim().replace(/^@/, '');

  if (!clean) {
    if (allowDemo) {
      return {
        source: 'demo-data',
        profile: GITHUB_PROFILE_DEMO,
        repositories: DEMO_REPOSITORIES,
        languages: LANGUAGE_BREAKDOWN,
        weeklyActivity: WEEKLY_ACTIVITY_DATA,
        monthlyCommits: MONTHLY_COMMIT_TREND,
        heatmap: generateContributionHeatmap(26),
        recentEvents: [],
      };
    }
    return {
      source: 'not-connected',
      profile: null,
      repositories: [],
      languages: [],
      weeklyActivity: [],
      monthlyCommits: [],
      heatmap: [],
      recentEvents: [],
    };
  }

  try {
    const query = new URLSearchParams({ username: clean });
    if (refresh) query.set('refresh', 'true');
    return await apiRequest(`/github/intelligence?${query.toString()}`);
  } catch (err) {
    return {
      source: 'error',
      error: err.message,
      profile: null,
      repositories: [],
      languages: [],
      weeklyActivity: [],
      monthlyCommits: [],
      heatmap: [],
      recentEvents: [],
    };
  }
}

export function getGitHubOAuthUrl() {
  return API_ENDPOINTS.auth.githubOAuth;
}
