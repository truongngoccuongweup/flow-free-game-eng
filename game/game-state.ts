import { validateSolution } from '../engine/rules';
import { adjacent, type Coord, type Color, type Puzzle, type Solution, type LevelData } from '../engine/board';

export interface GameState {
  puzzle: Puzzle;
  solution: Solution;
  paths: Coord[][];          // by color
  owner: Int16Array;         // color or -1
  endpointSet: Set<string>;  // keys of endpoint cells
  active: Color;             // -1 if none
  moves: number;             // completed strokes (par == colors)
  hintUsed: boolean;
}

const k = (c: Coord) => `${c.r},${c.c}`;
const idx = (c: Coord, size: number) => c.r * size + c.c;
const eq = (a: Coord, b: Coord) => a.r === b.r && a.c === b.c;

export function createGame(level: LevelData): GameState {
  const owner = new Int16Array(level.size * level.size).fill(-1);
  const endpointSet = new Set<string>();
  for (const e of level.endpoints) {
    owner[idx(e.at, level.size)] = e.color;
    endpointSet.add(k(e.at));
  }
  return {
    puzzle: { size: level.size, colors: level.colors, endpoints: level.endpoints },
    solution: level.solution,
    paths: Array.from({ length: level.colors }, () => []),
    owner, endpointSet, active: -1, moves: 0, hintUsed: false,
  };
}

function clone(s: GameState): GameState {
  return { ...s, paths: s.paths.map((p) => p.slice()), owner: s.owner.slice() };
}

/** Reset a color's non-endpoint cells to empty and clear its path. */
function clearColor(s: GameState, color: Color): void {
  for (const c of s.paths[color]) {
    if (!s.endpointSet.has(k(c))) s.owner[idx(c, s.puzzle.size)] = -1;
  }
  s.paths[color] = [];
}

export function beginPath(state: GameState, cell: Coord): GameState {
  if (!state.endpointSet.has(k(cell))) return state;
  const color = state.owner[idx(cell, state.puzzle.size)];
  const s = clone(state);
  clearColor(s, color);
  // Restore the endpoint cell ownership (clearColor may have zeroed non-endpoint cells,
  // but the endpoint itself stays owned by color)
  s.owner[idx(cell, s.puzzle.size)] = color;
  s.active = color;
  s.paths[color] = [cell];
  return s;
}

export function extendPath(state: GameState, cell: Coord): GameState {
  if (state.active < 0) return state;
  const color = state.active;
  const path = state.paths[color];
  const cur = path[path.length - 1];
  if (eq(cur, cell)) return state;

  // Backtrack: if cell is already in path, truncate back to it
  const existing = path.findIndex((p) => eq(p, cell));
  if (existing >= 0) {
    const s = clone(state);
    // Free non-endpoint cells after the backtrack point
    for (const c of s.paths[color].slice(existing + 1)) {
      if (!s.endpointSet.has(k(c))) s.owner[idx(c, s.puzzle.size)] = -1;
    }
    s.paths[color] = s.paths[color].slice(0, existing + 1);
    return s;
  }

  if (!adjacent(cur, cell)) return state;

  const size = state.puzzle.size;
  const cellOwner = state.owner[idx(cell, size)];
  const isEndpoint = state.endpointSet.has(k(cell));
  if (isEndpoint && cellOwner !== color) return state; // can't route through another color's endpoint

  const s = clone(state);
  if (cellOwner >= 0 && cellOwner !== color) clearColor(s, cellOwner); // overwrite a foreign PIPE
  s.owner[idx(cell, size)] = color;
  s.paths[color].push(cell);
  return s;
}

export function endPath(state: GameState): GameState {
  if (state.active < 0) return state;
  const s = clone(state);
  const drew = s.paths[s.active].length > 1;
  s.active = -1;
  if (drew) s.moves += 1;
  return s;
}

export function isSolved(state: GameState): boolean {
  return validateSolution(state.puzzle, state.paths);
}

export function stars(state: GameState): number {
  if (!isSolved(state)) return 0;
  let n = 1;
  if (state.moves === state.puzzle.colors) n += 1;
  if (n === 2 && !state.hintUsed) n += 1;
  return n;
}
