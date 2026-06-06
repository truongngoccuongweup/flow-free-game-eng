import { describe, it, expect } from 'vitest';
import { dailyIndex, dayNumber } from './daily';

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

describe('dayNumber', () => {
  it('starts at 1 on the epoch', () => {
    expect(dayNumber(new Date(Date.UTC(2026, 0, 1)))).toBe(1);
  });
  it('increments by one per day and does not wrap', () => {
    expect(dayNumber(new Date(Date.UTC(2026, 0, 2)))).toBe(2);
    expect(dayNumber(new Date(Date.UTC(2027, 0, 1)))).toBe(366);
  });
});
