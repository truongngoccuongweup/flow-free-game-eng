import type { ChapterMeta } from '../game/chapters';
import type { LevelData } from '../engine/board';

export function solvedCountInChapter(levelStars: Record<string, number>, chapterId: number): number {
  const prefix = `c${chapterId}-`;
  return Object.keys(levelStars).filter((k) => k.startsWith(prefix) && levelStars[k] > 0).length;
}

export function isChapterUnlocked(levelStars: Record<string, number>, chapterId: number, chapters: ChapterMeta[]): boolean {
  if (chapterId <= 1) return true;
  const prev = chapters.find((c) => c.id === chapterId - 1);
  if (!prev) return true;
  return solvedCountInChapter(levelStars, prev.id) >= prev.count;
}

export function isLevelUnlocked(
  levelStars: Record<string, number>,
  chapterLevels: LevelData[],
  index: number,
  chapterId: number,
  chapters: ChapterMeta[],
): boolean {
  if (index <= 0) return isChapterUnlocked(levelStars, chapterId, chapters);
  const prev = chapterLevels[index - 1];
  return !!prev && (levelStars[prev.id] ?? 0) > 0;
}
