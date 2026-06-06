import { neighbors, type Puzzle, type Solution, type Coord } from './board';

/**
 * Enumerate full-cover solutions by growing each color's path from its first
 * endpoint to its second, in fixed color order, with pruning so it terminates
 * fast even when proving uniqueness. Stops after `maxSolutions`.
 *
 * Pruning after each placement:
 *  - goal-reachability: the active color's goal must be reachable from the
 *    current head via a path of empty cells (necessary because the path itself
 *    must traverse empty cells).
 *  - dead-cell: every empty cell must have an empty neighbor OR a neighbor that
 *    is a "connection point" (active head/goal, or an endpoint of a not-yet-
 *    placed color); otherwise that cell can never be incorporated into any path.
 *  - connectivity: all open cells (empty ∪ connection points) must be connected;
 *    a disconnected empty region that has no connection-point entry can never
 *    be filled.
 *
 * All three checks are necessary conditions, so pruning never discards a real
 * solution. Together they constitute the standard dead-cell + reachability
 * technique that makes Flow solvers fast on ≤ 8×8 boards.
 */
export function solve(puzzle: Puzzle, maxSolutions = 1): Solution[] {
  const N = puzzle.size;
  const total = N * N;
  const grid = new Int16Array(total).fill(-1); // -1 = empty

  const starts: Coord[] = [];
  const goals: Coord[] = [];
  for (let color = 0; color < puzzle.colors; color++) {
    const eps = puzzle.endpoints.filter((e) => e.color === color);
    starts[color] = eps[0].at;
    goals[color] = eps[1].at;
  }
  for (const e of puzzle.endpoints) grid[e.at.r * N + e.at.c] = e.color;

  // Precompute neighbor index arrays for each cell (avoids Coord allocation)
  const nbIdx: Int16Array[] = new Array(total);
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const i = r * N + c;
      const nbs: number[] = [];
      if (r > 0) nbs.push((r - 1) * N + c);
      if (r < N - 1) nbs.push((r + 1) * N + c);
      if (c > 0) nbs.push(r * N + (c - 1));
      if (c < N - 1) nbs.push(r * N + (c + 1));
      nbIdx[i] = new Int16Array(nbs);
    }
  }

  const at = (co: Coord) => co.r * N + co.c;
  const goalIdx: number[] = goals.map(at);
  const startIdx: number[] = starts.map(at);

  // Precompute for each activeColor: which cells are future endpoints (color > activeColor).
  // futureEp[ac][i] = 1 means cell i is start/goal of some color c > ac.
  const futureEp: Uint8Array[] = [];
  for (let ac = 0; ac < puzzle.colors; ac++) {
    const arr = new Uint8Array(total);
    for (let c = ac + 1; c < puzzle.colors; c++) {
      arr[startIdx[c]] = 1;
      arr[goalIdx[c]] = 1;
    }
    futureEp.push(arr);
  }

  const solutions: Solution[] = [];
  const paths: Coord[][] = [];

  const allFilled = (): boolean => {
    for (let i = 0; i < total; i++) if (grid[i] === -1) return false;
    return true;
  };

  // Generational BFS: use an incrementing counter instead of fill(0).
  const genMark = new Int32Array(total);
  let curGen = 0;
  const bfsQ = new Int32Array(total);

  /**
   * Goal-reachability: BFS from curI over EMPTY cells only, checking if the goal
   * (pre-filled, not empty) is adjacent to any reachable empty cell.
   * Returns true if the goal is reachable.
   */
  const goalReachable = (curI: number, gI: number): boolean => {
    // Direct adjacency shortcut (also handles gI adjacent to curI with no empty path needed)
    for (const nb of nbIdx[curI]) if (nb === gI) return true;

    const myGen = ++curGen;
    genMark[curI] = myGen;
    let head = 0, tail = 0;
    bfsQ[tail++] = curI;

    while (head < tail) {
      const cur = bfsQ[head++];
      for (const nb of nbIdx[cur]) {
        if (nb === gI) return true;
        if (grid[nb] !== -1 || genMark[nb] === myGen) continue;
        genMark[nb] = myGen;
        bfsQ[tail++] = nb;
      }
    }
    return false;
  };

  /**
   * Open-cell connectivity: all open cells must form one connected component.
   * open[i] = empty OR connection point (curI, gI, future-color endpoint).
   * Uses a pre-built open[] bitmap.
   */
  const open = new Uint8Array(total);

  const buildOpen = (activeColor: number, curI: number, gI: number): void => {
    const fut = futureEp[activeColor];
    for (let i = 0; i < total; i++) {
      open[i] = (grid[i] === -1 || i === curI || i === gI || fut[i] === 1) ? 1 : 0;
    }
  };

  const openConnected = (gI: number): boolean => {
    let openCount = 0;
    let seed = -1;
    for (let i = 0; i < total; i++) {
      if (open[i]) { openCount++; if (seed < 0) seed = i; }
    }
    if (openCount === 0) return true;

    const myGen = ++curGen;
    genMark[seed] = myGen;
    let head = 0, tail = 0, reached = 1;
    bfsQ[tail++] = seed;
    while (head < tail) {
      const cur = bfsQ[head++];
      for (const nb of nbIdx[cur]) {
        if (genMark[nb] === myGen || !open[nb]) continue;
        genMark[nb] = myGen;
        reached++;
        bfsQ[tail++] = nb;
      }
    }
    return reached === openCount;
  };

  /**
   * Dead-cell check: every empty cell must have an empty OR connection-point neighbor.
   * Uses the pre-built open[] bitmap (connection-points are open, empty cells are open).
   */
  const hasDeadCell = (): boolean => {
    for (let i = 0; i < total; i++) {
      if (grid[i] !== -1) continue; // only check empty cells
      let ok = false;
      for (const nb of nbIdx[i]) { if (open[nb]) { ok = true; break; } }
      if (!ok) return true;
    }
    return false;
  };

  /**
   * Combined pruning gate.
   */
  const shouldPrune = (activeColor: number, curI: number): boolean => {
    const gI = goalIdx[activeColor];

    // 1. Goal-reachability (empty-cells-only BFS — cheap, catches most cases early)
    if (!goalReachable(curI, gI)) return true;

    // 2. Build open bitmap once for checks 3 and 4
    buildOpen(activeColor, curI, gI);

    // 3. Dead-cell: every empty cell needs ≥1 open neighbor
    //    (also caught by connectivity below, but cheap and cuts tree sooner)
    if (hasDeadCell()) return true;

    // 4. Open-cell connectivity: all open cells in one component
    //    (disconnected empty regions can never be filled)
    if (!openConnected(gI)) return true;

    return false;
  };

  const extend = (color: number, cur: Coord, path: Coord[]): void => {
    if (solutions.length >= maxSolutions) return;

    const cI = at(cur);
    const gI = goalIdx[color];

    if (cI === gI) {
      paths[color] = path.slice();
      if (color === puzzle.colors - 1) {
        if (allFilled()) solutions.push(paths.map((p) => p.slice()));
        return;
      }
      const next = color + 1;
      if (!shouldPrune(next, startIdx[next])) extend(next, starts[next], [starts[next]]);
      return;
    }

    for (const nb of nbIdx[cI]) {
      if (solutions.length >= maxSolutions) return;
      const isGoal = nb === gI;
      const nbR = (nb / N) | 0;
      const nbC = nb % N;
      if (grid[nb] === -1) {
        grid[nb] = color;
        path.push({ r: nbR, c: nbC });
        if (!shouldPrune(color, nb)) extend(color, { r: nbR, c: nbC }, path);
        path.pop();
        grid[nb] = -1;
      } else if (isGoal && grid[nb] === color) {
        path.push({ r: nbR, c: nbC });
        extend(color, { r: nbR, c: nbC }, path);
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
