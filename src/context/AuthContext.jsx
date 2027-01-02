import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEMO_USER } from '../data/demoData';
import {
  API_ENDPOINTS,
  apiRequest,
  checkBackendHealth,
  getAuthToken,
  setAuthToken,
} from '../services/apiClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(DEMO_USER);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [backendStatus, setBackendStatus] = useState({
    reachable: false,
    dbConnected: false,
    dbState: 'checking',
    database: null,
    geminiConfigured: false,
    githubOAuthConfigured: false,
  });

  const refreshSession = useCallback(async () => {
    try {
      const data = await apiRequest(API_ENDPOINTS.auth.me);
      if (data?.user) {
        setUser(data.user);
        setIsAuthenticated(true);
        return data.user;
      }
    } catch {
      setAuthToken(null);
      setIsAuthenticated(false);
    }
    return null;
  }, []);

  const refreshBackendStatus = useCallback(async () => {
    const status = await checkBackendHealth();
    setBackendStatus(status);
    return status;
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const status = await checkBackendHealth();
      if (!active) return;
      setBackendStatus(status);

      if (status.reachable && status.dbConnected && getAuthToken()) {
        try {
          const data = await apiRequest(API_ENDPOINTS.auth.me);
          if (active && data?.user) {
            setUser(data.user);
            setIsAuthenticated(true);
          }
        } catch {
          setAuthToken(null);
          if (active) setIsAuthenticated(false);
        }
      }
      if (active) setAuthLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const login = async ({ email, password }) => {
    const data = await apiRequest(API_ENDPOINTS.auth.login, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setAuthToken(data.token);
    setUser(data.user);
    setIsAuthenticated(true);
    return data.user;
  };

  const register = async ({ name, email, password, githubUsername = '' }) => {
    const data = await apiRequest(API_ENDPOINTS.auth.register, {
      method: 'POST',
      body: JSON.stringify({ name, email, password, githubUsername }),
    });
    setAuthToken(data.token);
    setUser(data.user);
    setIsAuthenticated(true);
    return data.user;
  };

  const logout = async () => {
    try {
      if (backendStatus.reachable) {
        await apiRequest(API_ENDPOINTS.auth.logout, { method: 'POST' });
      }
    } catch {
      // ignore logout error if offline
    }
    setAuthToken(null);
    setIsAuthenticated(false);
    setUser(DEMO_USER);
  };

  const updateProfile = async (updates) => {
    if (isAuthenticated && backendStatus.dbConnected) {
      const data = await apiRequest(API_ENDPOINTS.auth.profile, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      setUser(data.user);
      return { savedToDb: true, user: data.user };
    }
    const next = { ...user, ...updates };
    setUser(next);
    return { savedToDb: false, user: next };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        authLoading,
        backendStatus,
        refreshBackendStatus,
        refreshSession,
        login,
        register,
        logout,
        updateProfile,
        enterDemoSession: (overrides = {}) => setUser((prev) => ({ ...prev, ...overrides })),
        exitDemoSession: logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
