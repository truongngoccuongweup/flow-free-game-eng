import { randomHamiltonianPath } from './hamiltonian';
import type { Endpoint, Puzzle, Solution, Coord } from './board';
import type { Rng } from './rng';

/** Choose `colors` contiguous segment-end indices (each segment length ≥ 2). */
function chooseCuts(total: number, colors: number, rng: Rng): number[] {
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
