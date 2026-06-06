'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import type { LevelData } from '../../../engine/board';
import { loadChapter } from '../../../game/level-loader';
import { loadProgress } from '../../../state/storage';
import { CHAPTERS } from '../../../game/chapters';
import { BottomNav } from '../../../components/BottomNav';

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
      <div className="flex-1 overflow-y-auto px-4 pt-4">
        <Link href="/campaign" className="text-xs font-semibold" style={{ color: 'var(--brand)' }}>← Back</Link>
        {!meta ? (
          <div className="mt-6 text-center" style={{ color: 'var(--muted)' }}>Chapter not found</div>
        ) : (
          <>
            <div className="text-xl font-extrabold mt-2 mb-3" style={{ fontFamily: 'var(--font-display)' }}>
              Chapter {meta.id} · {meta.name}
            </div>
            {loading ? (
              <div className="mt-6 text-center" style={{ color: 'var(--muted)' }}>Loading…</div>
            ) : (
              <div className="grid grid-cols-4 gap-3">
                {levels.map((l, i) => {
                  const s = stars[l.id] ?? 0;
                  return (
                    <Link key={l.id} href={`/play/${l.id}`} className="aspect-square rounded-2xl flex flex-col items-center justify-center gap-1"
                      style={{ background: s > 0 ? 'color-mix(in srgb,var(--brand) 8%,var(--card))' : 'var(--card)', border: '1px solid var(--border)' }}>
                      <span className="font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>{i + 1}</span>
                      <span className="text-[10px]" style={{ color: 'var(--reward)' }}>{'★'.repeat(s)}{'☆'.repeat(3 - s)}</span>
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
