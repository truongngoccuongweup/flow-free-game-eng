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
  solution: Solution; // canonical solved paths (for hints + par)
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
