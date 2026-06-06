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
