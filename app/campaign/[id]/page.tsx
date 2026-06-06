'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import type { LevelData } from '../../../engine/board';
import { loadChapter } from '../../../game/level-loader';
import { loadProgress } from '../../../state/storage';
import { CHAPTERS } from '../../../game/chapters';
import { isLevelUnlocked } from '../../../state/progression';
import { BottomNav } from '../../../components/BottomNav';
import { ChevronLeft, Star, Lock } from 'lucide-react';

export default function ChapterPage() {
  const params = useParams();
  const idRaw = Array.isArray(params.id) ? params.id[0] : params.id;
  const id = Number(idRaw);
  const meta = CHAPTERS.find((c) => c.id === id);

  const [levels, setLevels] = useState<LevelData[]>([]);
  const [stars, setStars] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!meta) {
      setLoading(false);
      return;
    }
    setStars(loadProgress().levelStars);
    loadChapter(id)
      .then(setLevels)
      .finally(() => setLoading(false));
  }, [id, meta]);

  return (
    <div className="flex flex-col h-dvh max-w-md mx-auto">
      <div className="flex-1 overflow-y-auto px-4 pt-5">
        <Link href="/campaign" className="inline-flex items-center gap-0.5 text-xs font-semibold" style={{ color: 'var(--brand)' }}>
          <ChevronLeft size={16} aria-hidden="true" />Back
        </Link>
        {!meta ? (
          <div className="mt-6 text-center" style={{ color: 'var(--muted)' }}>Chapter not found</div>
        ) : (
          <>
            <div className="mt-2 mb-4">
              <div className="text-xl font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>
                Chapter {meta.id} · {meta.name}
              </div>
              <div className="text-xs font-semibold mt-0.5" style={{ color: 'var(--muted)' }}>
                {meta.size}×{meta.size} · {meta.colors} colors
              </div>
            </div>
            {loading ? (
              <div className="mt-6 text-center" style={{ color: 'var(--muted)' }}>Loading…</div>
            ) : (
              <div className="grid grid-cols-4 gap-3">
                {levels.map((l, i) => {
                  const s = stars[l.id] ?? 0;
                  const done = s > 0;
                  const unlocked = isLevelUnlocked(stars, levels, i, id, CHAPTERS);

                  if (!unlocked) {
                    return (
                      <div key={l.id} aria-disabled="true" aria-label={`Level ${i + 1} locked`}
                        className="aspect-square rounded-2xl flex items-center justify-center"
                        style={{
                          background: 'var(--card)',
                          border: '1px solid var(--border)',
                          boxShadow: 'var(--shadow-card)',
                          opacity: 0.6,
                          color: 'var(--muted)',
                        }}>
                        <Lock size={18} aria-hidden="true" />
                      </div>
                    );
                  }

                  return (
                    <Link key={l.id} href={`/play/${l.id}`} className="aspect-square rounded-2xl flex flex-col items-center justify-center gap-1"
                      style={{
                        background: done ? 'color-mix(in srgb,var(--brand) 8%,var(--card))' : 'var(--card)',
                        border: `1px solid ${done ? 'color-mix(in srgb,var(--brand) 30%,var(--border))' : 'var(--border)'}`,
                        boxShadow: 'var(--shadow-card)',
                      }}>
                      <span className="text-lg font-extrabold leading-none" style={{ fontFamily: 'var(--font-display)' }}>{i + 1}</span>
                      <span className="flex gap-px" aria-label={`${s} of 3 stars`}>
                        {[0, 1, 2].map((k) => (
                          <Star key={k} size={9} aria-hidden="true"
                            fill={k < s ? 'var(--reward)' : 'none'}
                            stroke={k < s ? 'var(--reward)' : 'var(--muted)'}
                            style={k < s ? undefined : { opacity: 0.5 }} />
                        ))}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
      <BottomNav />
    </div>
  );
}
