import { describe, it, expect } from 'vitest';
import { CHAPTERS, bucketFor } from './bucket-config';

describe('bucket-config', () => {
  it('defines 5 MVP chapters with increasing difficulty', () => {
    expect(CHAPTERS).toHaveLength(5);
    for (let i = 1; i < CHAPTERS.length; i++) {
      const prev = CHAPTERS[i - 1], cur = CHAPTERS[i];
      // non-decreasing board size, and strictly harder by (size, colors)
      expect(cur.size).toBeGreaterThanOrEqual(prev.size);
      expect(cur.size * 100 + cur.colors).toBeGreaterThan(prev.size * 100 + prev.colors);
    }
  });
  it('maps a (size,colors) pair to its chapter id, or null', () => {
    const c0 = CHAPTERS[0];
    expect(bucketFor(c0.size, c0.colors)).toBe(c0.id);
    expect(bucketFor(99, 99)).toBeNull();
  });
});
