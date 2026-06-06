'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { LevelData } from '../../engine/board';
import { loadChapter } from '../../game/level-loader';
import { loadProgress } from '../../state/storage';
import { BottomNav } from '../../components/BottomNav';

export default function Campaign() {
  const [levels, setLevels] = useState<LevelData[]>([]);
  const [stars, setStars] = useState<Record<string, number>>({});
  useEffect(() => {
    loadChapter(1).then(setLevels);
    setStars(loadProgress().levelStars);
  }, []);

  return (
    <div className="flex flex-col h-dvh max-w-md mx-auto">
      <div className="flex-1 overflow-y-auto px-4 pt-4">
        <div className="text-xl font-extrabold mb-3" style={{ fontFamily: 'var(--font-display)' }}>Chapter 1 · Basics</div>
        <div className="grid grid-cols-4 gap-3">
          {levels.map((l, i) => {
            const s = stars[l.id] ?? 0;
            const locked = i > 0 && !(levels[i - 1].id in stars);
            return locked ? (
              <div key={l.id} className="aspect-square rounded-2xl flex items-center justify-center opacity-50" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>🔒</div>
            ) : (
              <Link key={l.id} href={`/play/${l.id}`} className="aspect-square rounded-2xl flex flex-col items-center justify-center gap-1"
                style={{ background: s > 0 ? 'color-mix(in srgb,var(--brand) 8%,var(--card))' : 'var(--card)', border: '1px solid var(--border)' }}>
                <span className="font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>{i + 1}</span>
                <span className="text-[10px]" style={{ color: 'var(--reward)' }}>{'★'.repeat(s)}{'☆'.repeat(3 - s)}</span>
              </Link>
            );
          })}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
