import { neighbors, type Coord } from './board';
import { shuffle, type Rng } from './rng';

/**
 * Randomized backtracking search for a Hamiltonian path over a size×size grid,
 * guided by the Warnsdorff heuristic (visit the most-constrained neighbor first).
 * Deterministic for a fixed seed. Returns a path visiting every cell once, or
 * null if none found within budget.
 */
export function randomHamiltonianPath(
  size: number,
  rng: Rng,
  attempts = 200,
  nodeBudget = 200_000,
): Coord[] | null {
  const total = size * size;

  for (let attempt = 0; attempt < attempts; attempt++) {
    const start: Coord = { r: Math.floor(rng() * size), c: Math.floor(rng() * size) };
    const visited = new Uint8Array(total);
    const path: Coord[] = [];
    let nodes = 0;
    let bailed = false;

    const unvisitedDegree = (cell: Coord): number => {
      let n = 0;
      for (const nb of neighbors(cell, size)) if (!visited[nb.r * size + nb.c]) n++;
      return n;
    };

    const dfs = (cell: Coord): boolean => {
      if (bailed) return false;
      if (++nodes > nodeBudget) { bailed = true; return false; }
      visited[cell.r * size + cell.c] = 1;
      path.push(cell);
      if (path.length === total) return true;

      // Warnsdorff: fewest onward options first; rng shuffle breaks ties.
      const candidates = shuffle(neighbors(cell, size), rng)
        .filter((nb) => !visited[nb.r * size + nb.c])
        .map((nb) => ({ nb, deg: unvisitedDegree(nb) }))
        .sort((a, b) => a.deg - b.deg);

      for (const { nb } of candidates) {
        if (dfs(nb)) return true;
      }

      visited[cell.r * size + cell.c] = 0;
      path.pop();
      return false;
    };

    if (dfs(start)) return path;
  }
  return null;
}
