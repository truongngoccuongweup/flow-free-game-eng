import { adjacent, inBounds, key, type Puzzle, type Solution, type Coord } from './board';

function sameCell(a: Coord, b: Coord): boolean { return a.r === b.r && a.c === b.c; }

/** True iff `solution` is a valid full-cover, non-crossing solution to `puzzle`. */
export function validateSolution(puzzle: Puzzle, solution: Solution): boolean {
  const { size, colors } = puzzle;
  if (solution.length !== colors) return false;

  const used = new Set<string>();
  for (let color = 0; color < colors; color++) {
    const path = solution[color];
    if (path.length < 2) return false;

    // Guard malformed puzzles: each color must have exactly 2 endpoints.
    const eps = puzzle.endpoints.filter((e) => e.color === color);
    if (eps.length !== 2) return false;
    const [e0, e1] = [eps[0].at, eps[1].at];

    const head = path[0];
    const tail = path[path.length - 1];
    const matches =
      (sameCell(e0, head) && sameCell(e1, tail)) ||
      (sameCell(e0, tail) && sameCell(e1, head));
    if (!matches) return false;

    for (let i = 0; i < path.length; i++) {
      // Reject out-of-bounds cells.
      if (!inBounds(path[i].r, path[i].c, size)) return false;
      const k = key(path[i]);
      if (used.has(k)) return false; // cell reused → crossing/overlap
      used.add(k);
      if (i > 0 && !adjacent(path[i - 1], path[i])) return false;
    }
  }
  return used.size === size * size; // 100% fill
}
