'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { LevelData } from '../../../engine/board';
import { dailyLevel } from '../../../game/level-loader';
import { dailyIndex } from '../../../engine/daily';
import { GameBoard } from '../../../components/GameBoard';
import { WinModal } from '../../../components/WinModal';
import { loadProgress, saveProgress } from '../../../state/storage';
import { recordDaily } from '../../../state/progress';

export default function DailyPage() {
  const router = useRouter();
  const [level, setLevel] = useState<LevelData | null>(null);
  const [won, setWon] = useState<{ stars: number; streak: number } | null>(null);
  const today = new Date();

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { dailyLevel(today).then(setLevel); }, []);
  if (!level) return <div className="p-8 text-center" style={{ color: 'var(--muted)' }}>Loading…</div>;

  return (
    <main className="h-dvh max-w-md mx-auto">
      <GameBoard level={level} onSolved={(stars) => {
        const next = recordDaily(loadProgress(), today, stars);
        saveProgress(next);
        setWon({ stars, streak: next.streak });
      }} />
      {won && (
        <WinModal
          result={{ dayNumber: dailyIndex(today, 365) + 1, timeSec: 0, stars: won.stars, colors: level.colors, hintUsed: false, newStreak: won.streak }}
          onNext={() => router.push('/')}
        />
      )}
    </main>
  );
}
