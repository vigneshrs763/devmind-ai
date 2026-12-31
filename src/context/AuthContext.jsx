import React, { createContext, useContext, useState } from 'react';
import { DEMO_USER } from '../data/demoData';

// Frontend-only workspace session state.
// Explicitly does NOT pretend to authenticate against a real backend database.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('devmind_demo_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return DEMO_USER;
      }
    }
    return DEMO_USER;
  });

  const [isDemoSession, setIsDemoSession] = useState(() => {
    return localStorage.getItem('devmind_demo_session') === 'true';
  });

  const enterDemoSession = (overrides = {}) => {
    const nextProfile = { ...profile, ...overrides };
    setProfile(nextProfile);
    setIsDemoSession(true);
    localStorage.setItem('devmind_demo_profile', JSON.stringify(nextProfile));
    localStorage.setItem('devmind_demo_session', 'true');
  };

  const exitDemoSession = () => {
    setIsDemoSession(false);
    localStorage.removeItem('devmind_demo_session');
  };

  const updateProfile = (updates) => {
    const nextProfile = { ...profile, ...updates };
    setProfile(nextProfile);
    localStorage.setItem('devmind_demo_profile', JSON.stringify(nextProfile));
  };

  return (
    <AuthContext.Provider
      value={{
        user: profile,
        isDemoSession,
        enterDemoSession,
        exitDemoSession,
        updateProfile,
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
