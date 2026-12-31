import {
  DEMO_REPOSITORIES,
  GITHUB_PROFILE_DEMO,
  LANGUAGE_BREAKDOWN,
  MONTHLY_COMMIT_TREND,
  generateContributionHeatmap,
} from '../data/demoData';
import { API_ENDPOINTS, apiRequest, isLiveApiEnabled } from './apiClient';

// Keeps GitHub REST API integration cleanly decoupled from demo preview data.
export async function fetchGitHubIntelligence() {
  if (isLiveApiEnabled()) {
    const [profile, repositories, contributions] = await Promise.all([
      apiRequest(API_ENDPOINTS.github.profile),
      apiRequest(API_ENDPOINTS.github.repos),
      apiRequest(API_ENDPOINTS.github.contributions),
    ]);
    return { source: 'live-api', profile, repositories, contributions };
  }

  return {
    source: 'demo-data',
    profile: GITHUB_PROFILE_DEMO,
    repositories: DEMO_REPOSITORIES,
    languages: LANGUAGE_BREAKDOWN,
    monthlyCommits: MONTHLY_COMMIT_TREND,
    heatmap: generateContributionHeatmap(26),
  };
}

export function getGitHubOAuthUrl() {
  return API_ENDPOINTS.auth.githubOAuth;
}
