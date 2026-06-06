'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CHAPTERS } from '../../game/chapters';
import { loadProgress } from '../../state/storage';
import { isChapterUnlocked } from '../../state/progression';
import { BottomNav } from '../../components/BottomNav';
import { Lock } from 'lucide-react';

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
      <div className="flex-1 overflow-y-auto px-4 pt-5">
        <div className="text-2xl font-extrabold mb-4" style={{ fontFamily: 'var(--font-display)' }}>Campaign</div>
        <div className="flex flex-col gap-3">
          {CHAPTERS.map((ch) => {
            const earned = earnedFor(ch.id);
            const possible = ch.count * 3;
            const pct = possible > 0 ? Math.round((earned / possible) * 100) : 0;
            const unlocked = isChapterUnlocked(stars, ch.id, CHAPTERS);
            const prev = CHAPTERS.find((c) => c.id === ch.id - 1);

            const cardStyle = {
              background: earned > 0 ? 'color-mix(in srgb,var(--brand) 8%,var(--card))' : 'var(--card)',
              border: '1px solid var(--border)',
              boxShadow: 'var(--shadow-card)',
              opacity: unlocked ? 1 : 0.6,
            } as const;

            const inner = (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold px-2 py-1 rounded-full"
                    style={{ color: 'var(--brand)', background: 'color-mix(in srgb,var(--brand) 14%,transparent)' }}>
                    CH {ch.id}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>{ch.size}×{ch.size} · {ch.colors} colors</span>
                    {!unlocked && (
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full"
                        style={{ background: 'var(--card-2)', color: 'var(--muted)' }}>
                        <Lock size={13} aria-hidden="true" />
                      </span>
                    )}
                  </div>
                </div>
                <div className="font-extrabold text-base" style={{ fontFamily: 'var(--font-display)' }}>{ch.name}</div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--card-2)' }}>
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: 'var(--brand)' }} />
                </div>
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span style={{ color: 'var(--reward)' }}>★ {earned} / {possible}</span>
                  <span style={{ color: 'var(--muted)' }}>
                    {unlocked ? `${ch.count} levels` : `Finish ${prev?.name ?? 'previous chapter'} to unlock`}
                  </span>
                </div>
              </>
            );

            return unlocked ? (
              <Link key={ch.id} href={`/campaign/${ch.id}`} className="rounded-2xl p-4 flex flex-col gap-2.5" style={cardStyle}>
                {inner}
              </Link>
            ) : (
              <div key={ch.id} aria-disabled="true" className="rounded-2xl p-4 flex flex-col gap-2.5" style={cardStyle}>
                {inner}
              </div>
            );
          })}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
