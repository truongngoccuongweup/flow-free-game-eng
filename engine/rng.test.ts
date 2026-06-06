import { describe, it, expect } from 'vitest';
import { mulberry32, shuffle } from './rng';

describe('mulberry32', () => {
  it('is deterministic for a given seed', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('produces values in [0,1)', () => {
    const r = mulberry32(7);
    for (let i = 0; i < 100; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('shuffle is deterministic and preserves elements', () => {
    const r1 = mulberry32(99);
    const r2 = mulberry32(99);
    const s1 = shuffle([1, 2, 3, 4, 5], r1);
    const s2 = shuffle([1, 2, 3, 4, 5], r2);
    expect(s1).toEqual(s2);
    expect([...s1].sort()).toEqual([1, 2, 3, 4, 5]);
  });
});
