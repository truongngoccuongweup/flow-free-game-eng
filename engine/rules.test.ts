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

// 3x3, 2 colors — lets us isolate the fill and adjacency branches
const puzzle3: Puzzle = {
  size: 3, colors: 2,
  endpoints: [
    { color: 0, at: { r: 0, c: 0 } }, { color: 0, at: { r: 0, c: 2 } },
    { color: 1, at: { r: 2, c: 0 } }, { color: 1, at: { r: 2, c: 2 } },
  ],
};

describe('validateSolution — 3x3 branch isolation', () => {
  it('rejects a solution that leaves cells uncovered (fill branch)', () => {
    // valid endpoints + contiguous + length>=2, but middle row uncovered
    const sol: Solution = [
      [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }],
      [{ r: 2, c: 0 }, { r: 2, c: 1 }, { r: 2, c: 2 }],
    ];
    expect(validateSolution(puzzle3, sol)).toBe(false);
  });

  it('rejects a non-adjacent interior step even when endpoints match (adjacency branch)', () => {
    // color 0 head/tail are its endpoints, but the single step jumps 2 cells
    const sol: Solution = [
      [{ r: 0, c: 0 }, { r: 0, c: 2 }],
      [{ r: 2, c: 0 }, { r: 2, c: 1 }, { r: 2, c: 2 }],
    ];
    expect(validateSolution(puzzle3, sol)).toBe(false);
  });
});
