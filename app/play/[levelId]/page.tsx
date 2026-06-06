'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { LevelData } from '../../../engine/board';
import { loadChapter } from '../../../game/level-loader';
import { GameBoard } from '../../../components/GameBoard';
import { WinModal } from '../../../components/WinModal';
import { loadProgress, saveProgress } from '../../../state/storage';
import { recordLevel } from '../../../state/progress';

export default function PlayPage() {
  const { levelId } = useParams<{ levelId: string }>();
  const router = useRouter();
  const [level, setLevel] = useState<LevelData | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [won, setWon] = useState<{ stars: number; hintUsed: boolean } | null>(null);

  useEffect(() => {
    const chapter = Number(levelId.split('-')[0].replace('c', '')) || 1;
    loadChapter(chapter).then((levels) => {
      const found = levels.find((l) => l.id === levelId);
      if (found) setLevel(found);
      else setNotFound(true);
    });
  }, [levelId]);

  if (notFound) return <div className="p-8 text-center" style={{ color: 'var(--muted)' }}>Level not found.</div>;
  if (!level) return <div className="p-8 text-center" style={{ color: 'var(--muted)' }}>Loading…</div>;

  return (
    <main className="h-dvh max-w-md mx-auto">
      <GameBoard level={level} onSolved={(stars, hintUsed) => {
        saveProgress(recordLevel(loadProgress(), level.id, stars));
        setWon({ stars, hintUsed });
      }} />
      {won && (
        <WinModal
          result={{ dayNumber: Number(level.id.split('-l')[1]) || 1, timeSec: 0, stars: won.stars, colors: level.colors, hintUsed: won.hintUsed }}
          heading={`Level ${Number(level.id.split('-l')[1]) || 1}`}
          onNext={() => router.push('/')}
        />
      )}
    </main>
  );
}
