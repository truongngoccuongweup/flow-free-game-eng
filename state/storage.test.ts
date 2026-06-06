import { describe, it, expect, beforeEach, vi } from 'vitest';
import { loadProgress, saveProgress } from './storage';
import { emptyProgress, recordLevel } from './progress';

beforeEach(() => {
  const store: Record<string, string> = {};
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => { store[k] = v; },
    removeItem: (k: string) => { delete store[k]; },
  });
});

describe('storage', () => {
  it('returns empty progress when nothing is stored', () => {
    expect(loadProgress()).toEqual(emptyProgress());
  });
  it('round-trips progress', () => {
    const p = recordLevel(emptyProgress(), 'c1-l1', 3);
    saveProgress(p);
    expect(loadProgress()).toEqual(p);
  });
  it('recovers from corrupt data', () => {
    localStorage.setItem('flow-daily:v1', '{not json');
    expect(loadProgress()).toEqual(emptyProgress());
  });
});
