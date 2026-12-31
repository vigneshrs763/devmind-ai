import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

export const ACCENT_THEMES = [
  { id: 'purple', name: 'Electric Violet', primary: '#8B5CF6', secondary: '#06B6D4' },
  { id: 'cyan', name: 'Cyber Cyan', primary: '#06B6D4', secondary: '#6366F1' },
  { id: 'emerald', name: 'Emerald Ops', primary: '#10B981', secondary: '#06B6D4' },
];

export function ThemeProvider({ children }) {
  const [accent, setAccent] = useState(() => localStorage.getItem('devmind_accent') || 'purple');
  const [ambientGlow, setAmbientGlow] = useState(() => {
    const saved = localStorage.getItem('devmind_glow');
    return saved === null ? true : saved === 'true';
  });
  const [compactSidebar, setCompactSidebar] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', accent);
    localStorage.setItem('devmind_accent', accent);
  }, [accent]);

  useEffect(() => {
    document.documentElement.setAttribute('data-glow', String(ambientGlow));
    localStorage.setItem('devmind_glow', String(ambientGlow));
  }, [ambientGlow]);

  return (
    <ThemeContext.Provider
      value={{ accent, setAccent, ambientGlow, setAmbientGlow, compactSidebar, setCompactSidebar }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
}
