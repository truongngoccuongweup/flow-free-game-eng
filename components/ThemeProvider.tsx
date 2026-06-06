'use client';
import { useEffect } from 'react';
import { resolveTheme, type ThemeMode } from '../state/theme';

export function applyTheme(mode: ThemeMode, labels: boolean): void {
  if (typeof window === 'undefined') return;
  const prefersDark = matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = resolveTheme(mode, prefersDark);
  document.documentElement.dataset.labels = labels ? 'on' : 'off';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const mode = (localStorage.getItem('flow-daily:theme') as ThemeMode) ?? 'system';
    const labels = localStorage.getItem('flow-daily:labels') !== 'off';
    applyTheme(mode, labels);
  }, []);
  return <>{children}</>;
}
