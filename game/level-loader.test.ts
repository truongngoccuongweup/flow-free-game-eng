import { describe, it, expect, vi } from 'vitest';
import { loadChapter, dailyLevel } from './level-loader';
import type { LevelData } from '../engine/board';

const sample: LevelData[] = [
  { id: 'c1-l1', size: 2, colors: 1, difficulty: 2, endpoints: [], solution: [] },
  { id: 'c1-l2', size: 2, colors: 1, difficulty: 3, endpoints: [], solution: [] },
];

describe('level-loader', () => {
  it('fetches and returns a chapter array', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => sample }));
    const levels = await loadChapter(1);
    expect(levels).toHaveLength(2);
    expect(levels[0].id).toBe('c1-l1');
  });

  it('dailyLevel indexes the pool by date deterministically', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => sample }));
    const a = await dailyLevel(new Date(Date.UTC(2026, 0, 1)));
    const b = await dailyLevel(new Date(Date.UTC(2026, 0, 1)));
    expect(a.id).toBe(b.id);
  });
});
