export interface ChapterMeta { id: number; name: string; size: number; colors: number; count: number; }

// Mirrors scripts/bucket-config.ts (the configs the levels were generated with).
export const CHAPTERS: ChapterMeta[] = [
  { id: 1, name: 'Basics', size: 5, colors: 4, count: 30 },
  { id: 2, name: 'Warmup', size: 5, colors: 5, count: 30 },
  { id: 3, name: 'Tangles', size: 5, colors: 6, count: 30 },
  { id: 4, name: 'Currents', size: 6, colors: 7, count: 30 },
  { id: 5, name: 'Circuits', size: 6, colors: 8, count: 30 },
];
