import { neighbors, type Puzzle, type Solution, type Coord } from './board';

/**
 * Enumerate full-cover solutions by growing each color's path from its first
 * endpoint to its second, in fixed color order. Stops after `maxSolutions`.
 * Sufficient for ≤ ~8×8 boards (offline use).
 */
export function solve(puzzle: Puzzle, maxSolutions = 1): Solution[] {
  const N = puzzle.size;
  const total = N * N;
  const grid = new Int16Array(total).fill(-1); // -1 empty, else color
  const starts: Coord[] = [];
  const goals: Coord[] = [];

  for (let color = 0; color < puzzle.colors; color++) {
    const eps = puzzle.endpoints.filter((e) => e.color === color);
    starts[color] = eps[0].at;
    goals[color] = eps[1].at;
  }
  for (const e of puzzle.endpoints) grid[e.at.r * N + e.at.c] = e.color;

  const solutions: Solution[] = [];
  const paths: Coord[][] = [];

  const allFilled = (): boolean => {
    for (let i = 0; i < total; i++) if (grid[i] === -1) return false;
    return true;
  };

  const extend = (color: number, cur: Coord, path: Coord[]): void => {
    if (solutions.length >= maxSolutions) return;

    if (cur.r === goals[color].r && cur.c === goals[color].c) {
      paths[color] = path.slice();
      if (color === puzzle.colors - 1) {
        if (allFilled()) solutions.push(paths.map((p) => p.slice()));
        return;
      }
      const next = color + 1;
      extend(next, starts[next], [starts[next]]);
      return;
    }

    for (const nb of neighbors(cur, N)) {
      if (solutions.length >= maxSolutions) return;
      const gi = nb.r * N + nb.c;
      const isGoal = nb.r === goals[color].r && nb.c === goals[color].c;
      if (grid[gi] === -1) {
        grid[gi] = color; path.push(nb);
        extend(color, nb, path);
        path.pop(); grid[gi] = -1;
      } else if (isGoal && grid[gi] === color) {
        path.push(nb);
        extend(color, nb, path);
        path.pop();
      }
    }
  };

  extend(0, starts[0], [starts[0]]);
  return solutions;
}

/** Number of solutions, capped at `cap` (use cap=2 for uniqueness checks). */
export function countSolutions(puzzle: Puzzle, cap = 2): number {
  return solve(puzzle, cap).length;
}
