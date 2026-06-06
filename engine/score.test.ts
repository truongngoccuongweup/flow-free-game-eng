import { describe, it, expect } from 'vitest';
import { scoreDifficulty } from './score';
import type { Puzzle, Solution } from './board';

const smallEasy: Puzzle = {
  size: 5, colors: 3,
  endpoints: [
    { color: 0, at: { r: 0, c: 0 } }, { color: 0, at: { r: 0, c: 4 } },
    { color: 1, at: { r: 4, c: 0 } }, { color: 1, at: { r: 4, c: 4 } },
    { color: 2, at: { r: 2, c: 0 } }, { color: 2, at: { r: 2, c: 4 } },
  ],
};
const straightSolution: Solution = [
  [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }, { r: 0, c: 3 }, { r: 0, c: 4 }],
  [{ r: 4, c: 0 }, { r: 4, c: 1 }, { r: 4, c: 2 }, { r: 4, c: 3 }, { r: 4, c: 4 }],
  [{ r: 2, c: 0 }, { r: 2, c: 1 }, { r: 2, c: 2 }, { r: 2, c: 3 }, { r: 2, c: 4 }],
];

describe('scoreDifficulty', () => {
  it('returns a value in [1,10]', () => {
    const d = scoreDifficulty(smallEasy, straightSolution);
    expect(d).toBeGreaterThanOrEqual(1);
    expect(d).toBeLessThanOrEqual(10);
  });

  it('scores a bigger, more colorful, twistier puzzle higher', () => {
    const bigHard: Puzzle = { size: 9, colors: 8, endpoints: smallEasy.endpoints };
    const twisty: Solution = [
      [{ r: 0, c: 0 }, { r: 1, c: 0 }, { r: 1, c: 1 }, { r: 0, c: 1 }, { r: 0, c: 2 }],
    ];
    expect(scoreDifficulty(bigHard, twisty)).toBeGreaterThan(
      scoreDifficulty(smallEasy, straightSolution),
    );
  });
});
