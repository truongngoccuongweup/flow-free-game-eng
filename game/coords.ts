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
