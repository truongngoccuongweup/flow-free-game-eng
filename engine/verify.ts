import { countSolutions } from './solver';
import type { Puzzle } from './board';

/** A puzzle is acceptable only if it has exactly one solution. */
export function isUnique(puzzle: Puzzle): boolean {
  return countSolutions(puzzle, 2) === 1;
}
