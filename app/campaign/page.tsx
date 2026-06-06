'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CHAPTERS } from '../../game/chapters';
import { loadProgress } from '../../state/storage';
import { BottomNav } from '../../components/BottomNav';

export default function Campaign() {
  const [stars, setStars] = useState<Record<string, number>>({});
  useEffect(() => {
    setStars(loadProgress().levelStars);
  }, []);

  const earnedFor = (id: number): number => {
    const prefix = `c${id}-l`;
    let total = 0;
    for (const [levelId, s] of Object.entries(stars)) {
      if (levelId.startsWith(prefix)) total += s;
    }
    return total;
  };

  return (
    <div className="flex flex-col h-dvh max-w-md mx-auto">
      <div className="flex-1 overflow-y-auto px-4 pt-4">
        <div className="text-xl font-extrabold mb-3" style={{ fontFamily: 'var(--font-display)' }}>Campaign</div>
        <div className="flex flex-col gap-3">
          {CHAPTERS.map((ch) => {
            const earned = earnedFor(ch.id);
            const possible = ch.count * 3;
            const pct = possible > 0 ? Math.round((earned / possible) * 100) : 0;
            return (
              <Link key={ch.id} href={`/campaign/${ch.id}`} className="rounded-2xl p-4 flex flex-col gap-2"
                style={{ background: earned > 0 ? 'color-mix(in srgb,var(--brand) 8%,var(--card))' : 'var(--card)', border: '1px solid var(--border)' }}>
                <div className="flex items-baseline justify-between">
                  <span className="font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>Chapter {ch.id} · {ch.name}</span>
                  <span className="text-xs" style={{ color: 'var(--muted)' }}>{ch.size}×{ch.size} · {ch.colors} colors</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: 'var(--brand)' }} />
                </div>
                <div className="text-[11px]" style={{ color: 'var(--reward)' }}>★ {earned} / {possible}</div>
              </Link>
            );
          })}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
