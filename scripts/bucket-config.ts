/**
 * Chapter configurations chosen empirically via calibration probe.
 *
 * Calibration summary (300 candidates each, seeds 1..300):
 *   5×5 / 4c → uniqueRate 12.0%, avgMs 0.1, maxMs 0ms  ← Chapter 1
 *   5×5 / 5c → uniqueRate 23.7%, avgMs 0.1, maxMs 0ms  ← Chapter 2
 *   5×5 / 6c → uniqueRate 39.7%, avgMs 0.1, maxMs 0ms  ← Chapter 3
 *   6×6 / 7c → uniqueRate 12.3%, avgMs 0.2, maxMs 4ms  ← Chapter 4
 *   6×6 / 8c → uniqueRate 18.3%, avgMs 0.1, maxMs 1ms  ← Chapter 5
 *
 * All satisfy: uniqueRate ≥ 6% AND maxMs ≤ 300ms.
 * 7×7 boards were rejected: no config reached 6% unique rate.
 * 6×6 / 3-5c were rejected: too low unique rate (0–1.7%).
 */

export interface ChapterSpec {
  id: number;
  name: string;
  size: number;
  colors: number;
  count: number;
}

export const CHAPTERS: ChapterSpec[] = [
  { id: 1, name: 'Basics',   size: 5, colors: 4, count: 30 },
  { id: 2, name: 'Warmup',   size: 5, colors: 5, count: 30 },
  { id: 3, name: 'Tangles',  size: 5, colors: 6, count: 30 },
  { id: 4, name: 'Currents', size: 6, colors: 7, count: 30 },
  { id: 5, name: 'Circuits', size: 6, colors: 8, count: 30 },
];

export function bucketFor(size: number, colors: number): number | null {
  const m = CHAPTERS.find((ch) => ch.size === size && ch.colors === colors);
  return m ? m.id : null;
}
