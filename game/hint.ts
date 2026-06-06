import type { GameState } from './game-state';
import type { Coord } from '../engine/board';

const k = (c: Coord) => `${c.r},${c.c}`;
const idx = (c: Coord, size: number) => c.r * size + c.c;
const eq = (a: Coord, b: Coord) => a.r === b.r && a.c === b.c;

function pathEquals(a: Coord[], b: Coord[]): boolean {
  if (a.length !== b.length) return false;
  const fwd = a.every((c, i) => eq(c, b[i]));
  const rev = a.every((c, i) => eq(c, b[b.length - 1 - i]));
  return fwd || rev;
}

/** Complete the first not-yet-correct color with its solution path; mark hintUsed. */
export function applyHint(state: GameState): GameState {
  const size = state.puzzle.size;
  for (let color = 0; color < state.puzzle.colors; color++) {
    const sol = state.solution[color];
    if (pathEquals(state.paths[color], sol)) continue;

    const owner = state.owner.slice();
    const paths = state.paths.map((p) => p.slice());

    const wipe = (col: number) => {
      for (const c of paths[col]) if (!state.endpointSet.has(k(c))) owner[idx(c, size)] = -1;
      paths[col] = [];
    };
    wipe(color);
    for (const c of sol) {
      const o = owner[idx(c, size)];
      if (o >= 0 && o !== color && !state.endpointSet.has(k(c))) wipe(o);
    }
    for (const c of sol) owner[idx(c, size)] = color;
    paths[color] = sol.slice();

    return { ...state, owner, paths, hintUsed: true, active: -1 };
  }
  return state;
}
