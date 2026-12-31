import {
  DEMO_REPOSITORIES,
  GITHUB_PROFILE_DEMO,
  LANGUAGE_BREAKDOWN,
  MONTHLY_COMMIT_TREND,
  WEEKLY_ACTIVITY_DATA,
  generateContributionHeatmap,
} from '../data/demoData';
import { API_ENDPOINTS, apiRequest } from './apiClient';

export const DEFAULT_GITHUB_USERNAME = 'vigneshrs763';

// Fetches real GitHub REST API data via our Express proxy (/api/github/intelligence).
export async function fetchGitHubIntelligence(username = DEFAULT_GITHUB_USERNAME, { refresh = false } = {}) {
  const clean = (username || DEFAULT_GITHUB_USERNAME).trim();
  try {
    const query = new URLSearchParams({ username: clean });
    if (refresh) query.set('refresh', 'true');
    const data = await apiRequest(`/github/intelligence?${query.toString()}`);
    return data;
  } catch (err) {
    return {
      source: 'demo-fallback',
      error: err.message,
      profile: GITHUB_PROFILE_DEMO,
      repositories: DEMO_REPOSITORIES,
      languages: LANGUAGE_BREAKDOWN,
      weeklyActivity: WEEKLY_ACTIVITY_DATA,
      monthlyCommits: MONTHLY_COMMIT_TREND,
      heatmap: generateContributionHeatmap(26),
      recentEvents: [],
    };
  }
}

export function getGitHubOAuthUrl() {
  return API_ENDPOINTS.auth.githubOAuth;
}
