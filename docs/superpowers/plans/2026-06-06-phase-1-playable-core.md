# Phase 1 — Playable Core Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
> **Depends on:** Phase 0 (`docs/superpowers/plans/2026-06-06-phase-0-engine-and-generator.md`) complete — engine + verified level JSON exist.

**Goal:** Turn the verified level data into a polished, playable line-drawing board in the browser: render on Canvas, draw pipes by dragging, detect the win, give hints, undo/restart, with haptics/sound/animation "juice".

**Architecture:** A pure, framework-free `GameState` reducer (testable) holds all puzzle logic. A Canvas renderer draws state; a React hook wires pointer input → reducer → re-render. Hints read the *stored solution* (added to level data in Task 0) so the app bundle never runs the solver. Win uses Phase 0's `validateSolution` (DRY).

**Tech Stack:** TypeScript, React (Next.js App Router), Canvas 2D, Vitest, Web Vibration/Audio APIs.

---

### Task 0: Amend Phase 0 — persist the solution in level data

Hints and the win-feedback need the canonical solution at runtime without running the solver in-browser. Add it to `LevelData`.

**Files:**
- Modify: `engine/board.ts` (LevelData), `scripts/build-levels.ts`
- Test: `engine/board.test.ts` (extend)

- [ ] **Step 1: Add a failing assertion for the new field**

Append to `engine/board.test.ts`:
```ts
import type { LevelData } from './board';
it('LevelData carries a solution', () => {
  const lvl: LevelData = {
    id: 'x', size: 2, colors: 1,
    endpoints: [{ color: 0, at: { r: 0, c: 0 } }, { color: 0, at: { r: 1, c: 1 } }],
    difficulty: 1,
    solution: [[{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 1, c: 1 }]],
  };
  expect(lvl.solution[0]).toHaveLength(3);
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `pnpm vitest run engine/board.test.ts`
Expected: FAIL — `solution` not a known property of `LevelData` (type error at compile/test).

- [ ] **Step 3: Add `solution` to LevelData and to the build output**

In `engine/board.ts`, update the interface:
```ts
export interface LevelData {
  id: string;
  size: number;
  colors: number;
  endpoints: Endpoint[];
  difficulty: number; // 1–10
  solution: Solution; // canonical solved paths (for hints + par)
}
```
In `scripts/build-levels.ts`, include the solution when pushing a level (inside `buildChapter`):
```ts
    levels.push({
      id: `c${spec.id}-l${levels.length + 1}`,
      size: puzzle.size,
      colors: puzzle.colors,
      endpoints: puzzle.endpoints,
      difficulty: scoreDifficulty(puzzle, solution),
      solution,
    });
```

- [ ] **Step 4: Run tests + rebuild levels**

Run: `pnpm vitest run engine/board.test.ts` → Expected: PASS.
Run: `pnpm build:levels` → Expected: regenerates `public/levels/*.json`, now each level includes a `solution` array.

- [ ] **Step 5: Commit**

```bash
git add engine/board.ts engine/board.test.ts scripts/build-levels.ts public/levels
git commit -m "feat(engine): persist canonical solution in level data"
```

---

### Task 1: Board coordinate math

**Files:**
- Create: `game/coords.ts`
- Test: `game/coords.test.ts`

- [ ] **Step 1: Write the failing test**

`game/coords.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { cellAt, cellCenter, type BoardLayout } from './coords';

const layout: BoardLayout = { size: 5, cell: 40, pad: 10 }; // 5×5, 40px cells, 10px pad

describe('coords', () => {
  it('maps a pixel inside a cell to that cell', () => {
    expect(cellAt(15, 15, layout)).toEqual({ r: 0, c: 0 });
    expect(cellAt(55, 95, layout)).toEqual({ r: 2, c: 1 });
  });
  it('returns null outside the board', () => {
    expect(cellAt(5, 5, layout)).toBeNull();   // in the padding
    expect(cellAt(999, 5, layout)).toBeNull(); // far right
  });
  it('cellCenter is the pixel midpoint of a cell', () => {
    expect(cellCenter({ r: 0, c: 0 }, layout)).toEqual({ x: 30, y: 30 });
    expect(cellCenter({ r: 1, c: 2 }, layout)).toEqual({ x: 110, y: 70 });
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `pnpm vitest run game/coords.test.ts`
Expected: FAIL — cannot find module `./coords`.

- [ ] **Step 3: Write minimal implementation**

`game/coords.ts`:
```ts
import type { Coord } from '../engine/board';

export interface BoardLayout { size: number; cell: number; pad: number; }

/** Pixel → cell, or null if the point is in the padding / off-board. */
export function cellAt(x: number, y: number, l: BoardLayout): Coord | null {
  const c = Math.floor((x - l.pad) / l.cell);
  const r = Math.floor((y - l.pad) / l.cell);
  if (r < 0 || c < 0 || r >= l.size || c >= l.size) return null;
  return { r, c };
}

/** Cell → pixel center. */
export function cellCenter(cell: Coord, l: BoardLayout): { x: number; y: number } {
  return { x: l.pad + cell.c * l.cell + l.cell / 2, y: l.pad + cell.r * l.cell + l.cell / 2 };
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `pnpm vitest run game/coords.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add game/coords.ts game/coords.test.ts
git commit -m "feat(game): board coordinate math"
```

---

### Task 2: GameState reducer (core puzzle logic)

**Files:**
- Create: `game/game-state.ts`
- Test: `game/game-state.test.ts`

- [ ] **Step 1: Write the failing test**

`game/game-state.test.ts`:
```ts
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
    expect(s.moves).toBe(2);       // par == colors
    expect(stars(s)).toBe(3);
  });

  it('only begins a path on an endpoint', () => {
    const s = beginPath(createGame(level), { r: 0, c: 0 });
    expect(s.active).toBe(0);
    const noop = beginPath(createGame(level), { r: 0, c: 1 }); // (0,1) is also an endpoint of color 0
    expect(noop.active).toBe(0);
  });

  it('backtracking shortens the current path', () => {
    let s = createGame(level);
    s = beginPath(s, { r: 0, c: 0 });
    s = extendPath(s, { r: 0, c: 1 });
    s = extendPath(s, { r: 0, c: 0 }); // drag back onto start
    expect(s.paths[0]).toEqual([{ r: 0, c: 0 }]);
  });

  it('overwriting another color clears its path', () => {
    let s = createGame(level);
    s = beginPath(s, { r: 1, c: 0 }); s = extendPath(s, { r: 1, c: 1 }); s = endPath(s); // color 1 done
    // color 0 from (0,1) down into (1,1) overwrites color 1's tail
    s = beginPath(s, { r: 0, c: 1 }); s = extendPath(s, { r: 1, c: 1 });
    expect(s.owner[1 * 2 + 1]).toBe(0);        // (1,1) now owned by color 0
    expect(s.paths[1]).toEqual([]);            // color 1 path cleared
  });

  it('redrawing a color costs an extra move (drops below 2 stars)', () => {
    let s = solveCleanly();
    s = beginPath(s, { r: 0, c: 0 }); s = extendPath(s, { r: 0, c: 1 }); s = endPath(s);
    expect(s.moves).toBe(3);
    expect(stars(s)).toBe(1);
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `pnpm vitest run game/game-state.test.ts`
Expected: FAIL — cannot find module `./game-state`.

- [ ] **Step 3: Write minimal implementation**

`game/game-state.ts`:
```ts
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
  for (const c of s.paths[color]) if (!s.endpointSet.has(k(c))) s.owner[idx(c, s.puzzle.size)] = -1;
  s.paths[color] = [];
}

export function beginPath(state: GameState, cell: Coord): GameState {
  if (!state.endpointSet.has(k(cell))) return state;
  const color = state.owner[idx(cell, state.puzzle.size)];
  const s = clone(state);
  clearColor(s, color);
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

  const existing = path.findIndex((p) => eq(p, cell));
  if (existing >= 0) { // backtrack
    const s = clone(state);
    for (const c of s.paths[color].slice(existing + 1)) if (!s.endpointSet.has(k(c))) s.owner[idx(c, s.puzzle.size)] = -1;
    s.paths[color] = s.paths[color].slice(0, existing + 1);
    return s;
  }

  if (!adjacent(cur, cell)) return state;

  const size = state.puzzle.size;
  const cellOwner = state.owner[idx(cell, size)];
  const isEndpoint = state.endpointSet.has(k(cell));
  if (isEndpoint && cellOwner !== color) return state; // can't cross another color's endpoint

  const s = clone(state);
  if (cellOwner >= 0 && cellOwner !== color) clearColor(s, cellOwner); // overwrite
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
```

> **Spec correction:** the spec's ⭐⭐ "optimal pipe count" is degenerate under the strict 100%-fill win (every solve uses exactly `size²` cells, so there are no wasted detours). We reinterpret ⭐⭐ as **no redraws** (`moves === colors`, i.e. each flow drawn in one stroke) — the standard Flow "par". ⭐⭐⭐ adds **no hints**.

- [ ] **Step 4: Run to verify it passes**

Run: `pnpm vitest run game/game-state.test.ts`
Expected: PASS (7 tests).

- [ ] **Step 5: Commit**

```bash
git add game/game-state.ts game/game-state.test.ts
git commit -m "feat(game): pure game-state reducer with win + stars"
```

---

### Task 3: Hint (uses stored solution, no runtime solver)

**Files:**
- Create: `game/hint.ts`
- Test: `game/hint.test.ts`

- [ ] **Step 1: Write the failing test**

`game/hint.test.ts`:
```ts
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
    expect(s.paths[0]).toEqual(level.solution[0]); // first color completed
    expect(isSolved(s)).toBe(false);               // second color still empty
  });

  it('repeated hints eventually solve the board', () => {
    let s = createGame(level);
    s = applyHint(s);
    s = applyHint(s);
    expect(isSolved(s)).toBe(true);
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `pnpm vitest run game/hint.test.ts`
Expected: FAIL — cannot find module `./hint`.

- [ ] **Step 3: Write minimal implementation**

`game/hint.ts`:
```ts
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
```

- [ ] **Step 4: Run to verify it passes**

Run: `pnpm vitest run game/hint.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add game/hint.ts game/hint.test.ts
git commit -m "feat(game): hint via stored solution"
```

---

### Task 4: Level loader

**Files:**
- Create: `game/level-loader.ts`
- Test: `game/level-loader.test.ts`

- [ ] **Step 1: Write the failing test**

`game/level-loader.test.ts`:
```ts
import { describe, it, expect, vi } from 'vitest';
import { loadChapter, dailyLevel } from './level-loader';
import type { LevelData } from '../engine/board';

const sample: LevelData[] = [
  { id: 'c1-l1', size: 2, colors: 1, difficulty: 2, endpoints: [], solution: [] },
  { id: 'c1-l2', size: 2, colors: 1, difficulty: 3, endpoints: [], solution: [] },
];

describe('level-loader', () => {
  it('fetches and returns a chapter array', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => sample }));
    const levels = await loadChapter(1);
    expect(levels).toHaveLength(2);
    expect(levels[0].id).toBe('c1-l1');
  });

  it('dailyLevel indexes the pool by date deterministically', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => sample }));
    const a = await dailyLevel(new Date(Date.UTC(2026, 0, 1)));
    const b = await dailyLevel(new Date(Date.UTC(2026, 0, 1)));
    expect(a.id).toBe(b.id);
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `pnpm vitest run game/level-loader.test.ts`
Expected: FAIL — cannot find module `./level-loader`.

- [ ] **Step 3: Write minimal implementation**

`game/level-loader.ts`:
```ts
import type { LevelData } from '../engine/board';
import { dailyIndex } from '../engine/daily';

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`failed to load ${url}`);
  return res.json() as Promise<T>;
}

export function loadChapter(id: number): Promise<LevelData[]> {
  return fetchJson<LevelData[]>(`/levels/chapter-${id}.json`);
}

export async function dailyLevel(date: Date): Promise<LevelData> {
  const pool = await fetchJson<LevelData[]>(`/levels/daily.json`);
  return pool[dailyIndex(date, pool.length)];
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `pnpm vitest run game/level-loader.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add game/level-loader.ts game/level-loader.test.ts
git commit -m "feat(game): chapter and daily level loaders"
```

---

### Task 5: Canvas renderer

**Files:**
- Create: `game/renderer.ts`
- Test: `game/renderer.test.ts`

- [ ] **Step 1: Write the failing test (stubbed 2D context)**

`game/renderer.test.ts`:
```ts
import { describe, it, expect, vi } from 'vitest';
import { drawBoard, FLOW_COLORS } from './renderer';
import { createGame } from './game-state';
import type { LevelData } from '../engine/board';

const level: LevelData = {
  id: 't', size: 2, colors: 1, difficulty: 1,
  endpoints: [{ color: 0, at: { r: 0, c: 0 } }, { color: 0, at: { r: 1, c: 1 } }],
  solution: [[{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 1, c: 1 }]],
};

function stubCtx() {
  return {
    canvas: { width: 200, height: 200 },
    clearRect: vi.fn(), beginPath: vi.fn(), moveTo: vi.fn(), lineTo: vi.fn(),
    stroke: vi.fn(), fill: vi.fn(), arc: vi.fn(), fillText: vi.fn(),
    save: vi.fn(), restore: vi.fn(),
    set lineWidth(_v: number) {}, set strokeStyle(_v: string) {},
    set fillStyle(_v: string) {}, set lineCap(_v: string) {}, set lineJoin(_v: string) {},
    set font(_v: string) {}, set textAlign(_v: string) {}, set textBaseline(_v: string) {},
  } as unknown as CanvasRenderingContext2D;
}

describe('renderer', () => {
  it('exposes the 8 colorblind-safe flow colors', () => {
    expect(FLOW_COLORS).toHaveLength(8);
    expect(FLOW_COLORS[0]).toBe('#E69F00');
  });
  it('draws endpoints and grid without throwing', () => {
    const ctx = stubCtx();
    const s = createGame(level);
    drawBoard(ctx, s, { size: 2, cell: 40, pad: 10 }, { labels: true, dark: false });
    expect(ctx.clearRect).toHaveBeenCalled();
    expect(ctx.arc).toHaveBeenCalled();     // endpoints drawn
    expect(ctx.fillText).toHaveBeenCalled(); // labels drawn
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `pnpm vitest run game/renderer.test.ts`
Expected: FAIL — cannot find module `./renderer`.

- [ ] **Step 3: Write minimal implementation**

`game/renderer.ts`:
```ts
import type { GameState } from './game-state';
import { cellCenter, type BoardLayout } from './coords';
import type { Coord } from '../engine/board';

// Okabe–Ito, colorblind-safe (spec §10).
export const FLOW_COLORS = [
  '#E69F00', '#56B4E9', '#009E73', '#F0E442',
  '#0072B2', '#D55E00', '#CC79A7', '#111111',
] as const;

const LETTERS = 'ABCDEFGH';

export interface RenderOpts { labels: boolean; dark: boolean; }

export function drawBoard(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  layout: BoardLayout,
  opts: RenderOpts,
): void {
  const { size, cell, pad } = layout;
  const span = size * cell;
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  // grid
  ctx.strokeStyle = opts.dark ? '#2A2F3A' : '#E5E7EB';
  ctx.lineWidth = 1;
  for (let i = 0; i <= size; i++) {
    ctx.beginPath(); ctx.moveTo(pad + i * cell, pad); ctx.lineTo(pad + i * cell, pad + span); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(pad, pad + i * cell); ctx.lineTo(pad + span, pad + i * cell); ctx.stroke();
  }

  // pipes
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = cell * 0.46;
  state.paths.forEach((path, color) => {
    if (path.length < 2) return;
    ctx.strokeStyle = FLOW_COLORS[color % FLOW_COLORS.length];
    ctx.beginPath();
    path.forEach((c: Coord, i) => {
      const { x, y } = cellCenter(c, layout);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  });

  // endpoints
  const r = cell * 0.34;
  for (const e of state.puzzle.endpoints) {
    const { x, y } = cellCenter(e.at, layout);
    ctx.fillStyle = FLOW_COLORS[e.color % FLOW_COLORS.length];
    ctx.strokeStyle = opts.dark ? '#12151B' : '#FFFFFF';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (opts.labels) {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 ${Math.round(cell * 0.32)}px Outfit, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(LETTERS[e.color % LETTERS.length], x, y + 1);
    }
  }
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `pnpm vitest run game/renderer.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add game/renderer.ts game/renderer.test.ts
git commit -m "feat(game): canvas board renderer"
```

---

### Task 6: useGame hook (input, undo, restart, juice hooks)

**Files:**
- Create: `game/juice.ts`, `game/use-game.ts`
- Test: `game/juice.test.ts`

- [ ] **Step 1: Write the failing test for the juice helpers (pure-ish)**

`game/juice.test.ts`:
```ts
import { describe, it, expect, vi } from 'vitest';
import { vibrate } from './juice';

describe('vibrate', () => {
  it('calls navigator.vibrate when available and not reduced-motion', () => {
    const spy = vi.fn();
    vi.stubGlobal('navigator', { vibrate: spy });
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    vibrate('connect');
    expect(spy).toHaveBeenCalled();
  });

  it('is a no-op when reduced motion is requested', () => {
    const spy = vi.fn();
    vi.stubGlobal('navigator', { vibrate: spy });
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    vibrate('connect');
    expect(spy).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `pnpm vitest run game/juice.test.ts`
Expected: FAIL — cannot find module `./juice`.

- [ ] **Step 3: Write the juice helpers**

`game/juice.ts`:
```ts
export type Haptic = 'tap' | 'connect' | 'win' | 'invalid';

const PATTERNS: Record<Haptic, number | number[]> = {
  tap: 8, connect: 15, invalid: [10, 40, 10], win: [12, 30, 12, 30, 40],
};

function reducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function vibrate(kind: Haptic): void {
  if (reducedMotion()) return;
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(PATTERNS[kind]);
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `pnpm vitest run game/juice.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 5: Write the hook (manual-verify, not unit-tested)**

`game/use-game.ts`:
```ts
'use client';
import { useCallback, useRef, useState } from 'react';
import type { LevelData, Coord } from '../engine/board';
import { createGame, beginPath, extendPath, endPath, isSolved, stars, type GameState } from './game-state';
import { applyHint } from './hint';
import { cellAt, type BoardLayout } from './coords';
import { vibrate } from './juice';

export function useGame(level: LevelData, layout: BoardLayout) {
  const initial = useRef<GameState>(createGame(level));
  const [state, setState] = useState<GameState>(initial.current);
  const history = useRef<GameState[]>([]);
  const drawing = useRef(false);

  const commit = useCallback((next: GameState) => {
    setState(next);
    if (isSolved(next)) vibrate('win');
  }, []);

  const onPointerDown = useCallback((x: number, y: number) => {
    const cell = cellAt(x, y, layout); if (!cell) return;
    history.current.push(state);
    drawing.current = true;
    const next = beginPath(state, cell);
    if (next.active >= 0) vibrate('tap');
    setState(next);
  }, [state, layout]);

  const onPointerMove = useCallback((x: number, y: number) => {
    if (!drawing.current) return;
    const cell = cellAt(x, y, layout); if (!cell) return;
    setState((s) => {
      const next = extendPath(s, cell);
      if (next.paths[next.active]?.length !== s.paths[s.active]?.length) vibrate('connect');
      return next;
    });
  }, [layout]);

  const onPointerUp = useCallback(() => {
    if (!drawing.current) return;
    drawing.current = false;
    setState((s) => { const next = endPath(s); if (isSolved(next)) vibrate('win'); return next; });
  }, []);

  const undo = useCallback(() => {
    const prev = history.current.pop();
    if (prev) setState(prev);
  }, []);

  const restart = useCallback(() => {
    history.current = [];
    setState(createGame(level));
  }, [level]);

  const hint = useCallback(() => {
    history.current.push(state);
    commit(applyHint(state));
  }, [state, commit]);

  return { state, solved: isSolved(state), stars: stars(state),
    onPointerDown, onPointerMove, onPointerUp, undo, restart, hint };
}
```

- [ ] **Step 6: Commit**

```bash
git add game/juice.ts game/juice.test.ts game/use-game.ts
git commit -m "feat(game): input hook with undo/restart/hint and haptics"
```

---

### Task 7: GameBoard component + play route

**Files:**
- Create: `components/GameBoard.tsx`, `app/play/[levelId]/page.tsx`, `components/ActionBar.tsx`
- Modify: `app/globals.css` (CSS tokens + fonts)

- [ ] **Step 1: Add design tokens + fonts to globals**

In `app/globals.css`, after the Tailwind directives, add:
```css
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap');
:root{
  --brand:#6366F1; --brand-press:#4F46E5; --reward:#F59E0B; --success:#22C55E; --danger:#EF4444;
  --bg:#F7F8FA; --card:#FFFFFF; --text:#0F172A; --muted:#64748B; --border:#E8ECF2;
  --font-display:"Outfit",system-ui,sans-serif; --font-ui:"Inter",system-ui,sans-serif;
}
:root[data-theme="dark"]{
  --bg:#0F1115; --card:#181B22; --text:#F1F3F7; --muted:#9AA3B2; --border:#262B36;
}
html,body{background:var(--bg);color:var(--text);font-family:var(--font-ui);}
```

- [ ] **Step 2: Write the ActionBar**

`components/ActionBar.tsx`:
```tsx
'use client';
export function ActionBar({ onUndo, onRestart, onHint }: {
  onUndo: () => void; onRestart: () => void; onHint: () => void;
}) {
  const base = 'flex-1 flex flex-col items-center gap-1 py-3 rounded-2xl text-xs font-semibold active:scale-95 transition';
  return (
    <div className="flex gap-2 p-4" style={{ borderTop: '1px solid var(--border)', background: 'var(--card)' }}>
      <button className={base} style={{ background: 'var(--bg)' }} onClick={onUndo} aria-label="Undo">↶ Undo</button>
      <button className={base} style={{ background: 'var(--bg)' }} onClick={onRestart} aria-label="Restart">⟳ Restart</button>
      <button className={base} style={{ background: 'color-mix(in srgb, var(--reward) 16%, transparent)', color: 'var(--reward)' }} onClick={onHint} aria-label="Hint">💡 Hint</button>
    </div>
  );
}
```
> Replace the emoji glyphs with Lucide SVG icons before launch (spec/a11y rule `no-emoji-icons`); kept inline here only to keep the task self-contained.

- [ ] **Step 3: Write the GameBoard**

`components/GameBoard.tsx`:
```tsx
'use client';
import { useEffect, useRef } from 'react';
import type { LevelData } from '../engine/board';
import { useGame } from '../game/use-game';
import { drawBoard } from '../game/renderer';
import type { BoardLayout } from '../game/coords';
import { ActionBar } from './ActionBar';

export function GameBoard({ level, onSolved }: { level: LevelData; onSolved: (s: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cell = Math.min(56, Math.floor((Math.min(360, typeof window !== 'undefined' ? window.innerWidth - 32 : 320)) / level.size));
  const pad = 12;
  const layout: BoardLayout = { size: level.size, cell, pad };
  const px = level.size * cell + pad * 2;

  const g = useGame(level, layout);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const dark = document.documentElement.dataset.theme === 'dark';
    const labels = document.documentElement.dataset.labels !== 'off';
    drawBoard(ctx, g.state, layout, { labels, dark });
  }, [g.state, layout]);

  useEffect(() => { if (g.solved) onSolved(g.stars); }, [g.solved, g.stars, onSolved]);

  const pt = (e: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 flex items-center justify-center" style={{ touchAction: 'none' }}>
        <canvas
          ref={canvasRef} width={px} height={px}
          style={{ background: 'var(--card)', borderRadius: 18, border: '1px solid var(--border)' }}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); const p = pt(e); g.onPointerDown(p.x, p.y); }}
          onPointerMove={(e) => { const p = pt(e); g.onPointerMove(p.x, p.y); }}
          onPointerUp={g.onPointerUp}
        />
      </div>
      <ActionBar onUndo={g.undo} onRestart={g.restart} onHint={g.hint} />
    </div>
  );
}
```

- [ ] **Step 4: Write the play route**

`app/play/[levelId]/page.tsx`:
```tsx
'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import type { LevelData } from '../../../engine/board';
import { loadChapter } from '../../../game/level-loader';
import { GameBoard } from '../../../components/GameBoard';

export default function PlayPage() {
  const { levelId } = useParams<{ levelId: string }>();
  const [level, setLevel] = useState<LevelData | null>(null);

  useEffect(() => {
    const chapter = Number(levelId.split('-')[0].replace('c', '')) || 1;
    loadChapter(chapter).then((levels) => setLevel(levels.find((l) => l.id === levelId) ?? levels[0]));
  }, [levelId]);

  if (!level) return <div className="p-8 text-center" style={{ color: 'var(--muted)' }}>Loading…</div>;
  return (
    <main className="h-dvh max-w-md mx-auto">
      <GameBoard level={level} onSolved={(s) => alert(`Solved! ${s}★ (win modal in Phase 2)`)} />
    </main>
  );
}
```

- [ ] **Step 5: Manual verification in the browser**

Run: `pnpm dev`
Open: `http://localhost:3000/play/c1-l1` on a phone or with DevTools device emulation.
Verify:
- The board renders with the colorblind-safe colors + A/B letters.
- Dragging from an endpoint draws a pipe; dragging back erases; crossing another pipe overwrites it.
- Completing all flows + filling the board fires the "Solved!" alert with a star count.
- Undo reverts the last stroke; Restart clears; Hint completes one flow.
- On a phone, haptics fire on connect/win (if the device supports vibration).

- [ ] **Step 6: Run full suite + commit**

Run: `pnpm test` → Expected: all Phase 0 + Phase 1 unit tests PASS.
```bash
git add app/globals.css components/GameBoard.tsx components/ActionBar.tsx "app/play/[levelId]/page.tsx"
git commit -m "feat(game): playable board screen with action bar"
```

---

## Self-Review (against spec §4, §9, §10)

- **Spec §4 controls** (drag to draw, back to erase, overwrite, infinite retry): Task 2 reducer + Task 6/7 input.
- **Spec §4 hint** (reveal correct move, forfeits ⭐⭐⭐): Task 3 `applyHint` sets `hintUsed`; Task 2 `stars` enforces forfeit.
- **Spec §4 win condition** (connect + 100% fill): Task 2 `isSolved` delegates to Phase 0 `validateSolution` (DRY — no second win definition).
- **Spec §10 visuals** (Okabe-Ito + labels + dark): Task 5 renderer + Task 7 tokens; labels honor the `data-labels` flag.
- **Spec §10 motion/a11y** (reduced-motion): Task 6 `juice` no-ops under reduced motion.
- **Runtime solver removed:** hints read the stored solution (Task 0); solver stays build-time only — smaller bundle, instant hints.
- **Spec wording corrected:** ⭐⭐ redefined from "optimal pipe count" (degenerate under 100% fill) to "no redraws" — documented inline in Task 2.
- **No placeholders:** every step has real code/commands. (Emoji action-bar glyphs flagged for SVG-icon replacement before launch.)

## Definition of Done (Phase 1)

- `pnpm test` green including `coords`, `game-state`, `hint`, `level-loader`, `renderer`, `juice`.
- `/play/c1-l1` is fully playable on a phone browser: draw, erase, overwrite, win detection, undo, restart, hint, haptics.
- Ready for Phase 2 (the win callback feeds the Win+Share modal; the board embeds in the Daily + campaign flows).
