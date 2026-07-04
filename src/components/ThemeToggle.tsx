'use client';

import { useEffect, useState } from 'react';

export default function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // Apply saved theme or system preference
    const saved = localStorage.getItem('theme');
    if (saved) {
      document.documentElement.setAttribute('data-theme', saved);
      setIsDark(saved === 'dark');
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
      setIsDark(prefersDark);
    }
    setMounted(true);
  }, []);

  const toggle = () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    setIsDark(next === 'dark');
  };

  // Server render & initial client render match exactly
  return (
    <button
      onClick={toggle}
      aria-label={mounted ? (isDark ? '切換至淺色模式' : '切換至深色模式') : '切換深淺色模式'}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--space-2)',
        background: mounted ? 'none' : 'var(--skeleton-base)',
        border: mounted ? '1px solid var(--border-primary)' : 'none',
        borderRadius: 'var(--radius-full)',
        padding: 'var(--space-1) var(--space-4)',
        cursor: 'pointer',
        color: mounted ? 'var(--text-secondary)' : 'transparent',
        fontSize: 'var(--text-body)',
        fontFamily: 'var(--font-family)',
        transition: 'all var(--transition-fast)',
        lineHeight: 1,
        height: 36,
        minWidth: 100,
      }}
    >
      {mounted ? (
        <>
          <span style={{ fontSize: '1.2em', lineHeight: 1 }}>{isDark ? '🌙' : '☀️'}</span>
          <span>{isDark ? 'Dark' : 'Light'}</span>
        </>
      ) : (
        <span style={{ visibility: 'hidden' }}>Placeholder</span>
      )}
    </button>
  );
}
