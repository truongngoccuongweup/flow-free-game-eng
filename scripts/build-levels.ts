import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { mulberry32 } from '../engine/rng';
import { generatePuzzle } from '../engine/generate';
import { isUnique } from '../engine/verify';
import { scoreDifficulty } from '../engine/score';
import type { LevelData } from '../engine/board';
import { CHAPTERS } from './bucket-config';

const OUT_DIR = join(process.cwd(), 'public', 'levels');

function buildChapter(spec: (typeof CHAPTERS)[number]): LevelData[] {
  const levels: LevelData[] = [];
  let seed = spec.id * 1_000_000;
  let attempts = 0;
  const maxAttempts = spec.count * 2000; // generous surplus budget
  const startedAt = Date.now();
  const timeBudgetMs = 120_000; // hard wall-clock cap per chapter

  while (levels.length < spec.count && attempts < maxAttempts) {
    if (Date.now() - startedAt > timeBudgetMs) break;
    attempts++;
    const gen = generatePuzzle(spec.size, spec.colors, mulberry32(seed++));
    if (!gen) continue;
    const { puzzle, solution } = gen;
    if (!isUnique(puzzle)) continue; // mandatory uniqueness gate
    levels.push({
      id: `c${spec.id}-l${levels.length + 1}`,
      size: puzzle.size,
      colors: puzzle.colors,
      endpoints: puzzle.endpoints,
      difficulty: scoreDifficulty(puzzle, solution),
      solution,
    });
  }

  levels.sort((a, b) => a.difficulty - b.difficulty);
  console.log(
    `Chapter ${spec.id} (${spec.name}) ${spec.size}x${spec.size}/${spec.colors}c: ${levels.length}/${spec.count} in ${attempts} attempts, ${Math.round((Date.now() - startedAt) / 1000)}s`,
  );
  return levels;
}

function main(): void {
  mkdirSync(OUT_DIR, { recursive: true });
  const dailyPool: LevelData[] = [];
  for (const spec of CHAPTERS) {
    const levels = buildChapter(spec);
    writeFileSync(join(OUT_DIR, `chapter-${spec.id}.json`), JSON.stringify(levels));
    dailyPool.push(...levels.filter((l) => l.difficulty >= 2));
  }
  // Write the full pool — no artificial 365 cap.
  // The daily calendar repeats every dailyPool.length days; consumers must
  // index with dailyIndex(date, pool.length) — NOT a hardcoded 365.
  writeFileSync(join(OUT_DIR, 'daily.json'), JSON.stringify(dailyPool));
  console.log(`Daily pool: ${dailyPool.length} puzzles`);
}

main();
