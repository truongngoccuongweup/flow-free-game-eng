'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import type { LevelData } from '../../../engine/board';
import { loadChapter } from '../../../game/level-loader';
import { GameBoard } from '../../../components/GameBoard';

export default function PlayPage() {
  const { levelId } = useParams<{ levelId: string }>();
  const [level, setLevel] = useState<LevelData | null>(null);

  useEffect(() => {
    const chapter = Number(levelId.split('-')[0].replace('c', '')) || 1;
    loadChapter(chapter).then((levels) => setLevel(levels.find((l) => l.id === levelId) ?? levels[0]));
  }, [levelId]);

  if (!level) return <div className="p-8 text-center" style={{ color: 'var(--muted)' }}>Loading…</div>;
  return (
    <main className="h-dvh max-w-md mx-auto">
      <GameBoard level={level} onSolved={(s) => alert(`Solved! ${s} stars (win modal comes in Phase 2)`)} />
    </main>
  );
}
