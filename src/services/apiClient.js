// Base API client prepared for future Node.js / Express / MongoDB backend integration.
// Never place secret API keys (Gemini, GitHub OAuth secret) in frontend code.

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const LIVE_API_ENABLED = import.meta.env.VITE_ENABLE_LIVE_API === 'true';

export function isLiveApiEnabled() {
  return LIVE_API_ENABLED;
}

export async function apiRequest(endpoint, options = {}) {
  if (!LIVE_API_ENABLED) {
    throw new Error('Live backend API is disabled in frontend preview mode.');
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    credentials: 'include',
    ...options,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `API Error (${response.status})`);
  }

  return response.json();
}

export const API_ENDPOINTS = {
  auth: {
    login: '/auth/login',
    signup: '/auth/register',
    forgotPassword: '/auth/forgot-password',
    githubOAuth: import.meta.env.VITE_GITHUB_OAUTH_START_URL || `${API_BASE_URL}/auth/github`,
  },
  github: {
    profile: '/github/profile',
    repos: '/github/repositories',
    contributions: '/github/contributions',
  },
  ai: {
    chat: '/ai/assistant/chat',
    analyzeCode: '/ai/code/analyze',
    generateProjectPlan: '/ai/project/plan',
  },
  workspace: {
    tasks: '/workspace/tasks',
    reports: '/workspace/reports',
    settings: '/workspace/settings',
  },
};
