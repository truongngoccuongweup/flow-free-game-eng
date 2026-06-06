import { describe, it, expect } from 'vitest';
import { solvedCountInChapter, isChapterUnlocked, isLevelUnlocked } from './progression';
import type { ChapterMeta } from '../game/chapters';
import type { LevelData } from '../engine/board';

const chapters: ChapterMeta[] = [
  { id: 1, name: 'A', size: 5, colors: 4, count: 2 },
  { id: 2, name: 'B', size: 5, colors: 5, count: 2 },
];
const ch1: LevelData[] = [
  { id: 'c1-l1', size: 5, colors: 4, difficulty: 1, endpoints: [], solution: [] },
  { id: 'c1-l2', size: 5, colors: 4, difficulty: 2, endpoints: [], solution: [] },
];

describe('progression', () => {
  it('counts solved levels in a chapter', () => {
    expect(solvedCountInChapter({ 'c1-l1': 3 }, 1)).toBe(1);
    expect(solvedCountInChapter({ 'c1-l1': 3, 'c2-l1': 1 }, 1)).toBe(1);
  });
  it('chapter 1 is always unlocked; chapter 2 needs chapter 1 complete', () => {
    expect(isChapterUnlocked({}, 1, chapters)).toBe(true);
    expect(isChapterUnlocked({ 'c1-l1': 3 }, 2, chapters)).toBe(false); // only 1/2 done
    expect(isChapterUnlocked({ 'c1-l1': 3, 'c1-l2': 2 }, 2, chapters)).toBe(true);
  });
  it('first level unlocked iff its chapter is unlocked', () => {
    expect(isLevelUnlocked({}, ch1, 0, 1, chapters)).toBe(true);
    expect(isLevelUnlocked({}, ch1, 0, 2, chapters)).toBe(false); // chapter 2 locked
  });
  it('later level unlocked iff the previous level is solved', () => {
    expect(isLevelUnlocked({}, ch1, 1, 1, chapters)).toBe(false);
    expect(isLevelUnlocked({ 'c1-l1': 1 }, ch1, 1, 1, chapters)).toBe(true);
  });
});
