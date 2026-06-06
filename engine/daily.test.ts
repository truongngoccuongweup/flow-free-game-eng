import { describe, it, expect } from 'vitest';
import { dailyIndex } from './daily';

describe('dailyIndex', () => {
  it('maps the epoch date to index 0', () => {
    expect(dailyIndex(new Date(Date.UTC(2026, 0, 1)), 365)).toBe(0);
  });
  it('advances by one per day', () => {
    expect(dailyIndex(new Date(Date.UTC(2026, 0, 2)), 365)).toBe(1);
  });
  it('wraps modulo pool size', () => {
    expect(dailyIndex(new Date(Date.UTC(2026, 0, 1 + 365)), 365)).toBe(0);
  });
  it('is stable across times within the same UTC day', () => {
    const a = dailyIndex(new Date(Date.UTC(2026, 0, 5, 1, 0, 0)), 365);
    const b = dailyIndex(new Date(Date.UTC(2026, 0, 5, 23, 0, 0)), 365);
    expect(a).toBe(b);
  });
});
