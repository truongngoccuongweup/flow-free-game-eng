import { describe, it, expect } from 'vitest';
import { createGame, isSolved } from './game-state';
import { applyHint } from './hint';
import type { LevelData } from '../engine/board';

const level: LevelData = {
  id: 't', size: 2, colors: 2, difficulty: 1,
  endpoints: [
    { color: 0, at: { r: 0, c: 0 } }, { color: 0, at: { r: 0, c: 1 } },
    { color: 1, at: { r: 1, c: 0 } }, { color: 1, at: { r: 1, c: 1 } },
  ],
  solution: [
    [{ r: 0, c: 0 }, { r: 0, c: 1 }],
    [{ r: 1, c: 0 }, { r: 1, c: 1 }],
  ],
};

describe('applyHint', () => {
  it('fills one unsolved color and marks hintUsed', () => {
    let s = createGame(level);
    s = applyHint(s);
    expect(s.hintUsed).toBe(true);
    expect(s.paths[0]).toEqual(level.solution[0]);
    expect(isSolved(s)).toBe(false);
  });

  it('repeated hints eventually solve the board', () => {
    let s = createGame(level);
    s = applyHint(s);
    s = applyHint(s);
    expect(isSolved(s)).toBe(true);
  });
});
