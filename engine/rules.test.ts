import { describe, it, expect } from 'vitest';
import { validateSolution } from './rules';
import type { Puzzle, Solution } from './board';

// 2x2, 2 colors: top row = color 0, bottom row = color 1
const puzzle: Puzzle = {
  size: 2, colors: 2,
  endpoints: [
    { color: 0, at: { r: 0, c: 0 } }, { color: 0, at: { r: 0, c: 1 } },
    { color: 1, at: { r: 1, c: 0 } }, { color: 1, at: { r: 1, c: 1 } },
  ],
};

describe('validateSolution', () => {
  it('accepts a correct full-cover solution', () => {
    const sol: Solution = [
      [{ r: 0, c: 0 }, { r: 0, c: 1 }],
      [{ r: 1, c: 0 }, { r: 1, c: 1 }],
    ];
    expect(validateSolution(puzzle, sol)).toBe(true);
  });

  it('rejects when a cell is left uncovered', () => {
    const sol: Solution = [
      [{ r: 0, c: 0 }, { r: 0, c: 1 }],
      [{ r: 1, c: 0 }],
    ];
    expect(validateSolution(puzzle, sol)).toBe(false);
  });

  it('rejects a path whose ends are not the color endpoints', () => {
    const sol: Solution = [
      [{ r: 0, c: 0 }, { r: 1, c: 0 }],
      [{ r: 0, c: 1 }, { r: 1, c: 1 }],
    ];
    expect(validateSolution(puzzle, sol)).toBe(false);
  });

  it('rejects non-adjacent steps', () => {
    const sol: Solution = [
      [{ r: 0, c: 0 }, { r: 0, c: 1 }],
      [{ r: 1, c: 0 }, { r: 0, c: 1 }],
    ];
    expect(validateSolution(puzzle, sol)).toBe(false);
  });
});
