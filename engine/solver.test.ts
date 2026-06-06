import { describe, it, expect } from 'vitest';
import { solve, countSolutions } from './solver';
import { validateSolution } from './rules';
import { generatePuzzle } from './generate';
import { mulberry32 } from './rng';
import type { Puzzle } from './board';

// 2x2, top row color 0, bottom row color 1 → unique solution
const unique: Puzzle = {
  size: 2, colors: 2,
  endpoints: [
    { color: 0, at: { r: 0, c: 0 } }, { color: 0, at: { r: 0, c: 1 } },
    { color: 1, at: { r: 1, c: 0 } }, { color: 1, at: { r: 1, c: 1 } },
  ],
};

// 3x3, single color from (0,0) to (2,0) → multiple Hamiltonian-path solutions
const ambiguous: Puzzle = {
  size: 3, colors: 1,
  endpoints: [
    { color: 0, at: { r: 0, c: 0 } }, { color: 0, at: { r: 2, c: 0 } },
  ],
};

describe('solver', () => {
  it('finds a valid solution to a unique puzzle', () => {
    const sols = solve(unique, 1);
    expect(sols).toHaveLength(1);
    expect(validateSolution(unique, sols[0])).toBe(true);
  });

  it('counts exactly one solution for the unique puzzle', () => {
    expect(countSolutions(unique, 2)).toBe(1);
  });

  it('finds at least two solutions for an ambiguous puzzle', () => {
    expect(countSolutions(ambiguous, 2)).toBe(2);
  });

  it('can solve a generated puzzle (its solution validates)', () => {
    const { puzzle } = generatePuzzle(5, 4, mulberry32(321))!;
    const sols = solve(puzzle, 1);
    expect(sols.length).toBeGreaterThanOrEqual(1);
    expect(validateSolution(puzzle, sols[0])).toBe(true);
  });

  it('solves a generated 8x8 puzzle and terminates quickly', () => {
    const { puzzle } = generatePuzzle(8, 6, mulberry32(1))!;
    const sols = solve(puzzle, 1);
    expect(sols.length).toBeGreaterThanOrEqual(1);
    expect(validateSolution(puzzle, sols[0])).toBe(true);
  });
});
