const EPOCH_UTC = Date.UTC(2026, 0, 1); // day 0 of the Daily calendar
const MS_PER_DAY = 86_400_000;

/** Deterministic index into the daily pool for a given calendar date (UTC). */
export function dailyIndex(date: Date, poolSize: number): number {
  const dayStart = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const day = Math.floor((dayStart - EPOCH_UTC) / MS_PER_DAY);
  return ((day % poolSize) + poolSize) % poolSize;
}

/** Absolute Wordle-style puzzle number: days since the epoch + 1 (never wraps). */
export function dayNumber(date: Date): number {
  const dayStart = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  return Math.floor((dayStart - EPOCH_UTC) / MS_PER_DAY) + 1;
}
