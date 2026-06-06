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
