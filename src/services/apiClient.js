// Shared API client for the Node.js + Express + MongoDB backend.
// Never place secret API keys (Gemini, GitHub OAuth secret, MongoDB URI) in frontend code.

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export function isLiveApiEnabled() {
  return import.meta.env.VITE_ENABLE_LIVE_API === 'true';
}

export function getAuthToken() {
  return localStorage.getItem('devmind_auth_token');
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem('devmind_auth_token', token);
  } else {
    localStorage.removeItem('devmind_auth_token');
  }
}

export async function apiRequest(endpoint, options = {}) {
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const error = new Error(data?.error || `Request failed (${response.status})`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export async function checkBackendHealth() {
  try {
    const data = await apiRequest('/health');
    return {
      reachable: true,
      dbConnected: Boolean(data?.database?.connected),
      dbState: data?.database?.state || 'disconnected',
      database: data?.database?.database || null,
      geminiConfigured: Boolean(data?.geminiConfigured),
      aiProvider: data?.aiProvider || 'simulation',
      aiModel: data?.aiModel || null,
      githubOAuthConfigured: Boolean(data?.githubOAuthConfigured),
    };
  } catch {
    return {
      reachable: false,
      dbConnected: false,
      dbState: 'offline',
      database: null,
      geminiConfigured: false,
      aiProvider: 'simulation',
      aiModel: null,
      githubOAuthConfigured: false,
    };
  }
}

export const API_ENDPOINTS = {
  health: '/health',
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    logout: '/auth/logout',
    me: '/auth/me',
    profile: '/auth/profile',
    githubOAuth: `${API_BASE_URL}/auth/github`,
  },
  github: {
    profile: '/github/profile',
    repos: '/github/repositories',
    contributions: '/github/contributions',
  },
  workspace: {
    summary: '/workspace/summary',
    tasks: '/workspace/tasks',
    goals: '/workspace/goals',
    reports: '/workspace/reports',
  },
  ai: {
    sessions: '/ai/assistant/sessions',
    chat: '/ai/assistant/chat',
    codeHistory: '/ai/code/history',
    codeSave: '/ai/code/save',
    projectPlans: '/ai/project/plans',
  },
};
