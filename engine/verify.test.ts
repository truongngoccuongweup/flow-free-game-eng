import { describe, it, expect } from 'vitest';
import { isUnique } from './verify';
import type { Puzzle } from './board';

const unique: Puzzle = {
  size: 2, colors: 2,
  endpoints: [
    { color: 0, at: { r: 0, c: 0 } }, { color: 0, at: { r: 0, c: 1 } },
    { color: 1, at: { r: 1, c: 0 } }, { color: 1, at: { r: 1, c: 1 } },
  ],
};
const ambiguous: Puzzle = {
  size: 3, colors: 1,
  endpoints: [
    { color: 0, at: { r: 0, c: 0 } }, { color: 0, at: { r: 2, c: 0 } },
  ],
};

describe('isUnique', () => {
  it('returns true for a single-solution puzzle', () => {
    expect(isUnique(unique)).toBe(true);
  });
  it('returns false for a multi-solution puzzle', () => {
    expect(isUnique(ambiguous)).toBe(false);
  });
});
