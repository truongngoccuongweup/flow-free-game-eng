# Phase 0 — Engine & Generator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a pure-TypeScript engine that generates Flow puzzles with *guaranteed unique solutions*, scores their difficulty, and exports curated level packs as static JSON for the game to consume.

**Architecture:** Generate a random Hamiltonian path over the grid, cut it into N contiguous segments to get a full-board cover with exactly N flows (endpoints = segment ends). A DFS solver then verifies the puzzle has exactly one solution; non-unique puzzles are discarded. Difficulty is scored from board size, color count, and path tortuosity. A build script orchestrates generation → verify → score → bucket → write JSON. All offline; the app never generates at runtime.

**Tech Stack:** TypeScript (strict), Vitest, Node, Next.js (scaffold only this phase), pnpm.

---

### Task 1: Project scaffold + test runner

**Files:**
- Create: project scaffold (Next.js), `vitest.config.ts`, `engine/.gitkeep`, `scripts/.gitkeep`

- [ ] **Step 1: Scaffold Next.js in the current directory**

The directory already contains `docs/`, `mockup/`, `plans/` (no `package.json`), so create-next-app will proceed.

Run:
```bash
pnpm dlx create-next-app@latest . --ts --tailwind --app --eslint --no-src-dir --import-alias "@/*" --use-pnpm
```
Expected: Next.js files created (`package.json`, `app/`, `tsconfig.json`, etc.). If prompted about a non-empty directory, choose to continue.

- [ ] **Step 2: Add Vitest and create config**

Run:
```bash
pnpm add -D vitest @vitest/coverage-v8
```

Create `vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['engine/**/*.test.ts', 'scripts/**/*.test.ts'],
    environment: 'node',
    coverage: { provider: 'v8' },
  },
});
```

- [ ] **Step 3: Add test script and engine folders**

Edit `package.json` `"scripts"` to add:
```json
"test": "vitest run",
"test:watch": "vitest",
"build:levels": "tsx scripts/build-levels.ts"
```
Run:
```bash
pnpm add -D tsx
mkdir -p engine scripts public/levels
touch engine/.gitkeep scripts/.gitkeep
```

- [ ] **Step 4: Verify the toolchain runs**

Create `engine/smoke.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
describe('toolchain', () => {
  it('runs vitest', () => { expect(1 + 1).toBe(2); });
});
```
Run: `pnpm test`
Expected: PASS (1 test passed).

- [ ] **Step 5: Commit**

```bash
git init && git add -A
git commit -m "chore: scaffold next.js app with vitest"
```
(Repo is not yet initialized; `git init` is part of this step.)

---

### Task 2: Board model & grid helpers

**Files:**
- Create: `engine/board.ts`
- Test: `engine/board.test.ts`

- [ ] **Step 1: Write the failing test**

`engine/board.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { inBounds, neighbors, key, type Coord } from './board';

describe('board helpers', () => {
  it('inBounds respects size', () => {
    expect(inBounds(0, 0, 3)).toBe(true);
    expect(inBounds(2, 2, 3)).toBe(true);
    expect(inBounds(3, 0, 3)).toBe(false);
    expect(inBounds(-1, 0, 3)).toBe(false);
  });

  it('neighbors returns 4 in the middle, 2 in a corner', () => {
    const mid = neighbors({ r: 1, c: 1 }, 3);
    expect(mid).toHaveLength(4);
    const corner = neighbors({ r: 0, c: 0 }, 3);
    expect(corner).toHaveLength(2);
  });

  it('key is stable and unique per cell', () => {
    const a: Coord = { r: 1, c: 2 };
    expect(key(a)).toBe('1,2');
    expect(key({ r: 2, c: 1 })).not.toBe(key(a));
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm vitest run engine/board.test.ts`
Expected: FAIL — cannot find module `./board`.

- [ ] **Step 3: Write minimal implementation**

`engine/board.ts`:
```ts
export interface Coord { r: number; c: number; }
export type Color = number; // 0-based flow index

export interface Endpoint { color: Color; at: Coord; }

/** A puzzle definition (square board). Exactly 2 endpoints per color. */
export interface Puzzle { size: number; colors: number; endpoints: Endpoint[]; }

/** A solution: one ordered path per color, endpoint → endpoint. */
export type Solution = Coord[][];

export interface LevelData {
  id: string;
  size: number;
  colors: number;
  endpoints: Endpoint[];
  difficulty: number; // 1–10
}

export function inBounds(r: number, c: number, size: number): boolean {
  return r >= 0 && c >= 0 && r < size && c < size;
}

export function neighbors(cell: Coord, size: number): Coord[] {
  const { r, c } = cell;
  const out: Coord[] = [];
  if (r > 0) out.push({ r: r - 1, c });
  if (r < size - 1) out.push({ r: r + 1, c });
  if (c > 0) out.push({ r, c: c - 1 });
  if (c < size - 1) out.push({ r, c: c + 1 });
  return out;
}

export function key(cell: Coord): string { return `${cell.r},${cell.c}`; }

export function adjacent(a: Coord, b: Coord): boolean {
  return Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm vitest run engine/board.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add engine/board.ts engine/board.test.ts
git commit -m "feat(engine): board model and grid helpers"
```

---

### Task 3: Solution validation rules

**Files:**
- Create: `engine/rules.ts`
- Test: `engine/rules.test.ts`

- [ ] **Step 1: Write the failing test**

`engine/rules.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { validateSolution } from './rules';
import type { Puzzle, Solution } from './board';

// 2x2, 2 colors: top row = color 0, bottom row = color 1
const puzzle: Puzzle = {
  size: 2, colors: 2,
  endpoints: [
    { color: 0, at: { r: 0, c: 0 } }, { color: 0, at: { r: 0, c: 1 } },
    { color: 1, at: { r: 1, c: 0 } }, { color: 1, at: { r: 1, c: 1 } },
  ],
};

describe('validateSolution', () => {
  it('accepts a correct full-cover solution', () => {
    const sol: Solution = [
      [{ r: 0, c: 0 }, { r: 0, c: 1 }],
      [{ r: 1, c: 0 }, { r: 1, c: 1 }],
    ];
    expect(validateSolution(puzzle, sol)).toBe(true);
  });

  it('rejects when a cell is left uncovered', () => {
    const sol: Solution = [
      [{ r: 0, c: 0 }, { r: 0, c: 1 }],
      [{ r: 1, c: 0 }], // only one cell, (1,1) uncovered AND wrong endpoint
    ];
    expect(validateSolution(puzzle, sol)).toBe(false);
  });

  it('rejects a path whose ends are not the color endpoints', () => {
    const sol: Solution = [
      [{ r: 0, c: 0 }, { r: 1, c: 0 }], // ends at (1,0), not (0,1)
      [{ r: 0, c: 1 }, { r: 1, c: 1 }],
    ];
    expect(validateSolution(puzzle, sol)).toBe(false);
  });

  it('rejects non-adjacent steps', () => {
    const sol: Solution = [
      [{ r: 0, c: 0 }, { r: 0, c: 1 }],
      [{ r: 1, c: 0 }, { r: 0, c: 1 }], // (1,0)->(0,1) not adjacent + reuse
    ];
    expect(validateSolution(puzzle, sol)).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm vitest run engine/rules.test.ts`
Expected: FAIL — cannot find module `./rules`.

- [ ] **Step 3: Write minimal implementation**

`engine/rules.ts`:
```ts
import { adjacent, key, type Puzzle, type Solution, type Coord } from './board';

function endpointsOf(puzzle: Puzzle, color: number): [Coord, Coord] {
  const eps = puzzle.endpoints.filter((e) => e.color === color);
  return [eps[0].at, eps[1].at];
}

function sameCell(a: Coord, b: Coord): boolean { return a.r === b.r && a.c === b.c; }

/** True iff `solution` is a valid full-cover, non-crossing solution to `puzzle`. */
export function validateSolution(puzzle: Puzzle, solution: Solution): boolean {
  const { size, colors } = puzzle;
  if (solution.length !== colors) return false;

  const used = new Set<string>();
  for (let color = 0; color < colors; color++) {
    const path = solution[color];
    if (path.length < 2) return false;

    const [e0, e1] = endpointsOf(puzzle, color);
    const head = path[0];
    const tail = path[path.length - 1];
    const matches =
      (sameCell(e0, head) && sameCell(e1, tail)) ||
      (sameCell(e0, tail) && sameCell(e1, head));
    if (!matches) return false;

    for (let i = 0; i < path.length; i++) {
      const k = key(path[i]);
      if (used.has(k)) return false; // cell reused → crossing/overlap
      used.add(k);
      if (i > 0 && !adjacent(path[i - 1], path[i])) return false;
    }
  }
  return used.size === size * size; // 100% fill
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm vitest run engine/rules.test.ts`
Expected: PASS (4 tests).

- [ ] **Step 5: Commit**

```bash
git add engine/rules.ts engine/rules.test.ts
git commit -m "feat(engine): solution validation (connect + fill + no-cross)"
```

---

### Task 4: Seeded PRNG

**Files:**
- Create: `engine/rng.ts`
- Test: `engine/rng.test.ts`

- [ ] **Step 1: Write the failing test**

`engine/rng.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { mulberry32, shuffle } from './rng';

describe('mulberry32', () => {
  it('is deterministic for a given seed', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('produces values in [0,1)', () => {
    const r = mulberry32(7);
    for (let i = 0; i < 100; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('shuffle is deterministic and preserves elements', () => {
    const r1 = mulberry32(99);
    const r2 = mulberry32(99);
    const s1 = shuffle([1, 2, 3, 4, 5], r1);
    const s2 = shuffle([1, 2, 3, 4, 5], r2);
    expect(s1).toEqual(s2);
    expect([...s1].sort()).toEqual([1, 2, 3, 4, 5]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm vitest run engine/rng.test.ts`
Expected: FAIL — cannot find module `./rng`.

- [ ] **Step 3: Write minimal implementation**

`engine/rng.ts`:
```ts
export type Rng = () => number;

/** Deterministic PRNG. Same seed → same sequence. */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Returns a new shuffled array (Fisher–Yates) using the provided rng. */
export function shuffle<T>(arr: readonly T[], rng: Rng): T[] {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm vitest run engine/rng.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add engine/rng.ts engine/rng.test.ts
git commit -m "feat(engine): seeded prng and deterministic shuffle"
```

---

### Task 5: Random Hamiltonian path

**Files:**
- Create: `engine/hamiltonian.ts`
- Test: `engine/hamiltonian.test.ts`

- [ ] **Step 1: Write the failing test**

`engine/hamiltonian.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { randomHamiltonianPath } from './hamiltonian';
import { adjacent, key } from './board';
import { mulberry32 } from './rng';

describe('randomHamiltonianPath', () => {
  it('visits every cell exactly once with adjacent steps (5x5)', () => {
    const path = randomHamiltonianPath(5, mulberry32(123));
    expect(path).not.toBeNull();
    const p = path!;
    expect(p).toHaveLength(25);
    const seen = new Set(p.map(key));
    expect(seen.size).toBe(25); // all unique
    for (let i = 1; i < p.length; i++) expect(adjacent(p[i - 1], p[i])).toBe(true);
  });

  it('is deterministic for a fixed seed', () => {
    const a = randomHamiltonianPath(4, mulberry32(5));
    const b = randomHamiltonianPath(4, mulberry32(5));
    expect(a).toEqual(b);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm vitest run engine/hamiltonian.test.ts`
Expected: FAIL — cannot find module `./hamiltonian`.

- [ ] **Step 3: Write minimal implementation**

`engine/hamiltonian.ts`:
```ts
import { neighbors, type Coord } from './board';
import { shuffle, type Rng } from './rng';

/**
 * Randomized backtracking search for a Hamiltonian path over a size×size grid.
 * Returns a path visiting every cell once, or null if none found within budget.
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

    const dfs = (cell: Coord): boolean => {
      if (bailed) return false;
      if (++nodes > nodeBudget) { bailed = true; return false; }
      visited[cell.r * size + cell.c] = 1;
      path.push(cell);
      if (path.length === total) return true;
      for (const nb of shuffle(neighbors(cell, size), rng)) {
        if (!visited[nb.r * size + nb.c] && dfs(nb)) return true;
      }
      visited[cell.r * size + cell.c] = 0;
      path.pop();
      return false;
    };

    if (dfs(start)) return path;
  }
  return null;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm vitest run engine/hamiltonian.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add engine/hamiltonian.ts engine/hamiltonian.test.ts
git commit -m "feat(engine): randomized hamiltonian path generator"
```

---

### Task 6: Solution-first puzzle generation

**Files:**
- Create: `engine/generate.ts`
- Test: `engine/generate.test.ts`

- [ ] **Step 1: Write the failing test**

`engine/generate.test.ts`:
```ts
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
    expect(puzzle.endpoints).toHaveLength(8); // 2 per color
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm vitest run engine/generate.test.ts`
Expected: FAIL — cannot find module `./generate`.

- [ ] **Step 3: Write minimal implementation**

`engine/generate.ts`:
```ts
import { randomHamiltonianPath } from './hamiltonian';
import type { Endpoint, Puzzle, Solution, Coord } from './board';
import type { Rng } from './rng';

/** Choose `colors` contiguous segment-end indices (each segment length ≥ 2). */
function chooseCuts(total: number, colors: number, rng: Rng): number[] {
  // total must allow each of `colors` segments to have ≥2 cells
  for (let tries = 0; tries < 1000; tries++) {
    const points = new Set<number>();
    while (points.size < colors - 1) {
      points.add(2 + Math.floor(rng() * (total - 3)));
    }
    const sorted = [...points].sort((a, b) => a - b);
    sorted.push(total);
    let prev = 0;
    let ok = true;
    for (const end of sorted) {
      if (end - prev < 2) { ok = false; break; }
      prev = end;
    }
    if (ok) return sorted;
  }
  throw new Error(`cannot cut ${total} cells into ${colors} segments of length >= 2`);
}

/**
 * Generate a full-cover puzzle with exactly `colors` flows by cutting a random
 * Hamiltonian path into contiguous segments. Returns the puzzle and its (one
 * known) solution. Uniqueness is NOT guaranteed here — verify separately.
 */
export function generatePuzzle(
  size: number,
  colors: number,
  rng: Rng,
): { puzzle: Puzzle; solution: Solution } | null {
  const total = size * size;
  if (total < colors * 2) return null;

  const ham = randomHamiltonianPath(size, rng);
  if (!ham) return null;

  const cuts = chooseCuts(total, colors, rng);
  const solution: Solution = [];
  let start = 0;
  for (const end of cuts) {
    solution.push(ham.slice(start, end));
    start = end;
  }

  const endpoints: Endpoint[] = [];
  solution.forEach((path: Coord[], color: number) => {
    endpoints.push({ color, at: path[0] });
    endpoints.push({ color, at: path[path.length - 1] });
  });

  return { puzzle: { size, colors, endpoints }, solution };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm vitest run engine/generate.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add engine/generate.ts engine/generate.test.ts
git commit -m "feat(engine): solution-first puzzle generation"
```

---

### Task 7: DFS solver & solution counting

**Files:**
- Create: `engine/solver.ts`
- Test: `engine/solver.test.ts`

- [ ] **Step 1: Write the failing test**

`engine/solver.test.ts`:
```ts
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
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm vitest run engine/solver.test.ts`
Expected: FAIL — cannot find module `./solver`.

- [ ] **Step 3: Write minimal implementation**

`engine/solver.ts`:
```ts
import { neighbors, type Puzzle, type Solution, type Coord } from './board';

/**
 * Enumerate full-cover solutions by growing each color's path from its first
 * endpoint to its second, in fixed color order. Stops after `maxSolutions`.
 * Sufficient for ≤ ~7×7 boards (offline use).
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm vitest run engine/solver.test.ts`
Expected: PASS (4 tests).

- [ ] **Step 5: Commit**

```bash
git add engine/solver.ts engine/solver.test.ts
git commit -m "feat(engine): dfs solver with solution counting"
```

---

### Task 8: Uniqueness verification

**Files:**
- Create: `engine/verify.ts`
- Test: `engine/verify.test.ts`

- [ ] **Step 1: Write the failing test**

`engine/verify.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { isUnique } from './verify';
import type { Puzzle } from './board';

const unique: Puzzle = {
  size: 2, colors: 2,
  endpoints: [
    { color: 0, at: { r: 0, c: 0 } }, { color: 0, at: { r: 0, c: 1 } },
    { color: 1, at: { r: 1, c: 0 } }, { color: 1, at: { r: 1, c: 1 } },
  ],
};
const ambiguous: Puzzle = {
  size: 3, colors: 1,
  endpoints: [
    { color: 0, at: { r: 0, c: 0 } }, { color: 0, at: { r: 2, c: 0 } },
  ],
};

describe('isUnique', () => {
  it('returns true for a single-solution puzzle', () => {
    expect(isUnique(unique)).toBe(true);
  });
  it('returns false for a multi-solution puzzle', () => {
    expect(isUnique(ambiguous)).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm vitest run engine/verify.test.ts`
Expected: FAIL — cannot find module `./verify`.

- [ ] **Step 3: Write minimal implementation**

`engine/verify.ts`:
```ts
import { countSolutions } from './solver';
import type { Puzzle } from './board';

/** A puzzle is acceptable only if it has exactly one solution. */
export function isUnique(puzzle: Puzzle): boolean {
  return countSolutions(puzzle, 2) === 1;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm vitest run engine/verify.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add engine/verify.ts engine/verify.test.ts
git commit -m "feat(engine): uniqueness verification"
```

---

### Task 9: Difficulty scoring

**Files:**
- Create: `engine/score.ts`
- Test: `engine/score.test.ts`

- [ ] **Step 1: Write the failing test**

`engine/score.test.ts`:
```ts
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
// straight horizontal lines → minimal tortuosity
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm vitest run engine/score.test.ts`
Expected: FAIL — cannot find module `./score`.

- [ ] **Step 3: Write minimal implementation**

`engine/score.ts`:
```ts
import type { Puzzle, Solution } from './board';

/** Count direction changes (bends) across all paths. */
function countBends(solution: Solution): number {
  let bends = 0;
  for (const p of solution) {
    for (let i = 1; i < p.length - 1; i++) {
      const d1 = `${p[i].r - p[i - 1].r},${p[i].c - p[i - 1].c}`;
      const d2 = `${p[i + 1].r - p[i].r},${p[i + 1].c - p[i].c}`;
      if (d1 !== d2) bends++;
    }
  }
  return bends;
}

/**
 * Difficulty 1–10 from board size, color count, and path tortuosity (bends/cell).
 * Tunable weights — calibrate against playtests later.
 */
export function scoreDifficulty(puzzle: Puzzle, solution: Solution): number {
  const { size, colors } = puzzle;
  const sizeScore = Math.min(1, Math.max(0, (size - 5) / (9 - 5)));
  const colorScore = Math.min(1, Math.max(0, (colors - 2) / 8));
  const tortuosity = Math.min(1, countBends(solution) / (size * size));

  const raw = 0.45 * sizeScore + 0.3 * colorScore + 0.25 * tortuosity;
  return Math.max(1, Math.min(10, Math.round(1 + raw * 9)));
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm vitest run engine/score.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add engine/score.ts engine/score.test.ts
git commit -m "feat(engine): difficulty scoring"
```

---

### Task 10: Daily index helper

**Files:**
- Create: `engine/daily.ts`
- Test: `engine/daily.test.ts`

- [ ] **Step 1: Write the failing test**

`engine/daily.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { dailyIndex } from './daily';

describe('dailyIndex', () => {
  it('maps the epoch date to index 0', () => {
    expect(dailyIndex(new Date(Date.UTC(2026, 0, 1)), 365)).toBe(0);
  });
  it('advances by one per day', () => {
    expect(dailyIndex(new Date(Date.UTC(2026, 0, 2)), 365)).toBe(1);
  });
  it('wraps modulo pool size', () => {
    expect(dailyIndex(new Date(Date.UTC(2026, 0, 1 + 365)), 365)).toBe(0);
  });
  it('is stable across times within the same UTC day', () => {
    const a = dailyIndex(new Date(Date.UTC(2026, 0, 5, 1, 0, 0)), 365);
    const b = dailyIndex(new Date(Date.UTC(2026, 0, 5, 23, 0, 0)), 365);
    expect(a).toBe(b);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm vitest run engine/daily.test.ts`
Expected: FAIL — cannot find module `./daily`.

- [ ] **Step 3: Write minimal implementation**

`engine/daily.ts`:
```ts
const EPOCH_UTC = Date.UTC(2026, 0, 1); // day 0 of the Daily calendar
const MS_PER_DAY = 86_400_000;

/** Deterministic index into the daily pool for a given calendar date (UTC). */
export function dailyIndex(date: Date, poolSize: number): number {
  const dayStart = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const day = Math.floor((dayStart - EPOCH_UTC) / MS_PER_DAY);
  return ((day % poolSize) + poolSize) % poolSize;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm vitest run engine/daily.test.ts`
Expected: PASS (4 tests).

- [ ] **Step 5: Commit**

```bash
git add engine/daily.ts engine/daily.test.ts
git commit -m "feat(engine): deterministic daily pool indexing"
```

---

### Task 11: Build script — generate, verify, score, bucket, export JSON

**Files:**
- Create: `scripts/build-levels.ts`, `scripts/bucket-config.ts`
- Test: `scripts/bucket-config.test.ts`

- [ ] **Step 1: Write the failing test (bucket config is pure logic)**

`scripts/bucket-config.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { CHAPTERS, bucketFor } from './bucket-config';

describe('bucket-config', () => {
  it('defines the MVP chapters 1–5', () => {
    expect(CHAPTERS).toHaveLength(5);
    expect(CHAPTERS[0]).toMatchObject({ id: 1, size: 5 });
  });
  it('assigns a difficulty to the matching chapter band', () => {
    // a small/easy puzzle lands in an early chapter
    expect(bucketFor(5, 3)).toBe(1);
    expect(bucketFor(8, 6)).toBe(5);
  });
  it('returns null when no chapter matches', () => {
    expect(bucketFor(12, 12)).toBeNull();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm vitest run scripts/bucket-config.test.ts`
Expected: FAIL — cannot find module `./bucket-config`.

- [ ] **Step 3: Write minimal implementation of bucket config**

`scripts/bucket-config.ts`:
```ts
export interface ChapterSpec {
  id: number;
  name: string;
  size: number;
  colors: number;
  count: number; // target curated levels for this chapter
}

// MVP chapters 1–5 (no modifiers yet; see spec §6 deferral note).
export const CHAPTERS: ChapterSpec[] = [
  { id: 1, name: 'Basics', size: 5, colors: 3, count: 30 },
  { id: 2, name: 'Warmup', size: 6, colors: 4, count: 30 },
  { id: 3, name: 'Bridges', size: 7, colors: 5, count: 30 },
  { id: 4, name: 'Walls', size: 8, colors: 6, count: 30 },
  { id: 5, name: 'Portals', size: 8, colors: 6, count: 30 },
];

/** Map a (size, colors) pair to the chapter id whose spec it matches, or null. */
export function bucketFor(size: number, colors: number): number | null {
  const match = CHAPTERS.find((ch) => ch.size === size && ch.colors === colors);
  return match ? match.id : null;
}
```

> Note: chapters 3–5 are named for their eventual modifiers, but Phase 0 generates the *base* mechanic only (no bridge/wall/portal logic). Modifier-aware generation is a dedicated follow-on task before those chapters ship with their toys. This keeps Phase 0 focused and fully testable.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm vitest run scripts/bucket-config.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Write the build script (runner, not unit-tested)**

`scripts/build-levels.ts`:
```ts
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { mulberry32 } from '../engine/rng';
import { generatePuzzle } from '../engine/generate';
import { isUnique } from '../engine/verify';
import { scoreDifficulty } from '../engine/score';
import type { LevelData } from '../engine/board';
import { CHAPTERS } from './bucket-config';

const OUT_DIR = join(process.cwd(), 'public', 'levels');

function buildChapter(spec: (typeof CHAPTERS)[number]): LevelData[] {
  const levels: LevelData[] = [];
  let seed = spec.id * 100_000;
  let attempts = 0;
  const maxAttempts = spec.count * 400; // surplus budget

  while (levels.length < spec.count && attempts < maxAttempts) {
    attempts++;
    const rng = mulberry32(seed++);
    const gen = generatePuzzle(spec.size, spec.colors, rng);
    if (!gen) continue;
    const { puzzle, solution } = gen;
    if (!isUnique(puzzle)) continue; // mandatory quality gate

    levels.push({
      id: `c${spec.id}-l${levels.length + 1}`,
      size: puzzle.size,
      colors: puzzle.colors,
      endpoints: puzzle.endpoints,
      difficulty: scoreDifficulty(puzzle, solution),
    });
  }

  levels.sort((a, b) => a.difficulty - b.difficulty); // smooth curve
  console.log(`Chapter ${spec.id} (${spec.name}): ${levels.length}/${spec.count} after ${attempts} attempts`);
  return levels;
}

function main(): void {
  mkdirSync(OUT_DIR, { recursive: true });
  const dailyPool: LevelData[] = [];

  for (const spec of CHAPTERS) {
    const levels = buildChapter(spec);
    writeFileSync(join(OUT_DIR, `chapter-${spec.id}.json`), JSON.stringify(levels));
    // seed the daily pool from mid-difficulty levels across chapters
    dailyPool.push(...levels.filter((l) => l.difficulty >= 4 && l.difficulty <= 7));
  }

  writeFileSync(join(OUT_DIR, 'daily.json'), JSON.stringify(dailyPool.slice(0, 365)));
  console.log(`Daily pool: ${Math.min(dailyPool.length, 365)} puzzles`);
}

main();
```

- [ ] **Step 6: Run the build script and verify output**

Run: `pnpm build:levels`
Expected: console logs like `Chapter 1 (Basics): 30/30 after N attempts` for all 5 chapters, plus `Daily pool: ... puzzles`. Files appear in `public/levels/`.

Then sanity-check one file:
```bash
node -e "const l=require('./public/levels/chapter-1.json');console.log('levels:',l.length,'sample:',JSON.stringify(l[0]).slice(0,120))"
```
Expected: `levels: 30 sample: {"id":"c1-l1",...}`

> If a higher chapter (7×7/8×8) is slow or under-fills within the attempt budget, that's expected at the DFS solver's limits — reduce that chapter's `count`, or note it for the solver-optimization follow-up. Do not lower the uniqueness gate.

- [ ] **Step 7: Run the full test suite**

Run: `pnpm test`
Expected: PASS — all engine + bucket-config tests green.

- [ ] **Step 8: Commit**

```bash
git add scripts/build-levels.ts scripts/bucket-config.ts scripts/bucket-config.test.ts public/levels
git commit -m "feat(generator): build script exporting verified level packs"
```

---

## Self-Review (completed against spec §6, §9)

- **Spec §6 PLG pipeline** (generate → verify → score → bucket → curate/export): Tasks 5–11 cover every stage; solution-first generation (Task 6) and mandatory uniqueness gate (Tasks 8, 11) implemented.
- **Spec §6 daily determinism:** Task 10 (`dailyIndex`) + Task 11 daily pool export.
- **Spec §9 module structure:** board/rules/rng/hamiltonian/generate/solver/verify/score/daily all created; each ≤ ~80 lines, single responsibility.
- **Engine reused 3 ways** (spec §9): `solver.ts` powers verification now; the same module will power in-game hints and ⭐⭐ optimal checks in Phase 1 (no duplicate solver).
- **Deferred honestly:** board *modifiers* (bridges/walls/portals/one-way) are NOT in Phase 0 — flagged in Task 11 and to be a dedicated modifier-generation task before chapters 3–5 ship their toys. Chapters 1–2 + Daily are fully shippable on this base engine.
- **Type consistency:** `Coord`, `Puzzle`, `Solution`, `Endpoint`, `LevelData`, `Rng` defined once in `board.ts`/`rng.ts` and imported everywhere; `solve()`/`countSolutions()`/`isUnique()`/`scoreDifficulty()`/`generatePuzzle()`/`dailyIndex()` signatures are consistent across tasks and tests.
- **No placeholders:** every code/test/command step contains real content.

## Definition of Done (Phase 0)

- `pnpm test` green (board, rules, rng, hamiltonian, generate, solver, verify, score, daily, bucket-config).
- `pnpm build:levels` produces `public/levels/chapter-1..5.json` + `daily.json`, every level passing the uniqueness gate.
- Levels sorted by difficulty within each chapter; daily pool populated.
- Ready for Phase 1 (Canvas rendering + input consume this JSON; `solver.ts` reused for hints).
