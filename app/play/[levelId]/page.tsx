'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { LevelData } from '../../../engine/board';
import { loadChapter } from '../../../game/level-loader';
import { CHAPTERS } from '../../../game/chapters';
import { GameBoard } from '../../../components/GameBoard';
import { WinModal } from '../../../components/WinModal';
import { PlayTopBar } from '../../../components/PlayTopBar';
import { loadProgress, saveProgress } from '../../../state/storage';
import { recordLevel } from '../../../state/progress';

export default function PlayPage() {
  const { levelId } = useParams<{ levelId: string }>();
  const router = useRouter();
  const [levels, setLevels] = useState<LevelData[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [won, setWon] = useState<{ stars: number; hintUsed: boolean } | null>(null);

  const chapterNum = Number(levelId.split('-')[0].replace('c', '')) || 1;
  const chapterName = CHAPTERS.find((c) => c.id === chapterNum)?.name ?? 'Campaign';

  useEffect(() => {
    setWon(null);
    setNotFound(false);
    loadChapter(chapterNum).then((ls) => {
      setLevels(ls);
      if (!ls.some((l) => l.id === levelId)) setNotFound(true);
    });
  }, [levelId, chapterNum]);

  if (notFound) return <div className="p-8 text-center" style={{ color: 'var(--muted)' }}>Level not found.</div>;
  const index = levels.findIndex((l) => l.id === levelId);
  const level = index >= 0 ? levels[index] : null;
  if (!level) return <div className="p-8 text-center" style={{ color: 'var(--muted)' }}>Loading…</div>;

  const next = levels[index + 1];
  const url = typeof window !== 'undefined' ? `${window.location.origin}/play/${level.id}` : undefined;

  return (
    <main className="flex flex-col h-dvh max-w-md mx-auto">
      <PlayTopBar title={`Level ${index + 1}`} subtitle={`${chapterName} · ${level.size}×${level.size}`} backHref={`/campaign/${chapterNum}`} />
      <div className="flex-1 min-h-0">
        <GameBoard key={level.id} level={level} onSolved={(stars, hintUsed) => {
          saveProgress(recordLevel(loadProgress(), level.id, stars));
          setWon({ stars, hintUsed });
        }} />
      </div>
      {won && (
        <WinModal
          heading={`Level ${index + 1}`}
          result={{ dayNumber: index + 1, timeSec: 0, stars: won.stars, colors: level.colors, hintUsed: won.hintUsed, url }}
          onNext={() => { if (next) router.push(`/play/${next.id}`); else router.push(`/campaign/${chapterNum}`); }}
        />
      )}
    </main>
  );
}
