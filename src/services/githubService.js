import {
  DEMO_REPOSITORIES,
  GITHUB_PROFILE_DEMO,
  LANGUAGE_BREAKDOWN,
  MONTHLY_COMMIT_TREND,
  WEEKLY_ACTIVITY_DATA,
  generateContributionHeatmap,
} from '../data/demoData';
import { API_ENDPOINTS, apiRequest } from './apiClient';

// Fetches real GitHub REST API data for the signed-in user's own GitHub username.
// Never falls back to another person's real GitHub account.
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
    const data = await apiRequest(`/github/intelligence?${query.toString()}`);
    return data;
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
