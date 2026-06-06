import { describe, it, expect } from 'vitest';
import { generatePuzzle } from './generate';
import { validateSolution } from './rules';
import { mulberry32 } from './rng';

describe('generatePuzzle', () => {
  it('produces a puzzle whose own solution validates (5x5, 4 colors)', () => {
    const res = generatePuzzle(5, 4, mulberry32(2024));
    expect(res).not.toBeNull();
    const { puzzle, solution } = res!;
    expect(puzzle.colors).toBe(4);
    expect(puzzle.endpoints).toHaveLength(8);
    expect(validateSolution(puzzle, solution)).toBe(true);
  });

  it('covers every cell across all paths', () => {
    const { solution } = generatePuzzle(6, 5, mulberry32(77))!;
    const cells = solution.flat().length;
    expect(cells).toBe(36);
  });

  it('is deterministic for a fixed seed', () => {
    const a = generatePuzzle(5, 4, mulberry32(11));
    const b = generatePuzzle(5, 4, mulberry32(11));
    expect(a).toEqual(b);
  });
});
