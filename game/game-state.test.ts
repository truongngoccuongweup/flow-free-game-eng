import { describe, it, expect } from 'vitest';
import { createGame, beginPath, extendPath, endPath, isSolved, stars } from './game-state';
import type { LevelData } from '../engine/board';

// 2×2: color 0 top row, color 1 bottom row. Solution = two horizontal pairs.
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

// 3×3 with non-endpoint cells, so overwrite vs endpoint-block can be tested.
// color 0 endpoints (0,0)&(2,2); color 1 endpoints (2,0)&(2,1).
const level3: LevelData = {
  id: 't3', size: 3, colors: 2, difficulty: 1,
  endpoints: [
    { color: 0, at: { r: 0, c: 0 } }, { color: 0, at: { r: 2, c: 2 } },
    { color: 1, at: { r: 2, c: 0 } }, { color: 1, at: { r: 2, c: 1 } },
  ],
  solution: [
    [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }, { r: 1, c: 2 }, { r: 2, c: 2 }],
    [{ r: 2, c: 0 }, { r: 1, c: 0 }, { r: 1, c: 1 }, { r: 2, c: 1 }],
  ],
};

function solveCleanly() {
  let s = createGame(level);
  s = beginPath(s, { r: 0, c: 0 }); s = extendPath(s, { r: 0, c: 1 }); s = endPath(s);
  s = beginPath(s, { r: 1, c: 0 }); s = extendPath(s, { r: 1, c: 1 }); s = endPath(s);
  return s;
}

describe('game-state', () => {
  it('starts unsolved with no active color', () => {
    const s = createGame(level);
    expect(isSolved(s)).toBe(false);
    expect(s.active).toBe(-1);
  });

  it('draws a full solution and detects the win', () => {
    expect(isSolved(solveCleanly())).toBe(true);
  });

  it('awards 3 stars for a clean, hint-free, no-redraw solve', () => {
    const s = solveCleanly();
    expect(s.moves).toBe(2);
    expect(stars(s)).toBe(3);
  });

  it('only begins a path on an endpoint', () => {
    const s = beginPath(createGame(level), { r: 0, c: 0 });
    expect(s.active).toBe(0);
    const noop = beginPath(createGame(level), { r: 0, c: 1 });
    expect(noop.active).toBe(0);
  });

  it('backtracking shortens the current path', () => {
    let s = createGame(level);
    s = beginPath(s, { r: 0, c: 0 });
    s = extendPath(s, { r: 0, c: 1 });
    s = extendPath(s, { r: 0, c: 0 });
    expect(s.paths[0]).toEqual([{ r: 0, c: 0 }]);
  });

  it('redrawing a color costs an extra move (drops below 2 stars)', () => {
    let s = solveCleanly();
    s = beginPath(s, { r: 0, c: 0 }); s = extendPath(s, { r: 0, c: 1 }); s = endPath(s);
    expect(s.moves).toBe(3);
    expect(stars(s)).toBe(1);
  });

  it('overwriting another color\'s pipe clears that color', () => {
    let s = createGame(level3);
    // color 1 draws a pipe through non-endpoint cells (1,0),(1,1)
    s = beginPath(s, { r: 2, c: 0 });
    s = extendPath(s, { r: 1, c: 0 });
    s = extendPath(s, { r: 1, c: 1 });
    s = endPath(s);
    // color 0 drags into (1,0) — a foreign PIPE cell — overwriting it
    s = beginPath(s, { r: 0, c: 0 });
    s = extendPath(s, { r: 1, c: 0 });
    expect(s.owner[1 * 3 + 0]).toBe(0); // (1,0) now color 0
    expect(s.paths[1]).toEqual([]);     // color 1 path cleared
  });

  it('does not begin a path on a non-endpoint cell', () => {
    const s = beginPath(createGame(level3), { r: 1, c: 1 });
    expect(s.active).toBe(-1);
    expect(s.paths.every((p) => p.length === 0)).toBe(true);
  });

  it('cannot draw through another color\'s endpoint', () => {
    let s = createGame(level3);
    s = beginPath(s, { r: 2, c: 2 });   // color 0 endpoint, adjacent to color 1 endpoint (2,1)
    s = extendPath(s, { r: 2, c: 1 });  // (2,1) is color 1's ENDPOINT — must be blocked
    expect(s.paths[0]).toEqual([{ r: 2, c: 2 }]); // unchanged
    expect(s.owner[2 * 3 + 1]).toBe(1);           // still color 1
  });
});
