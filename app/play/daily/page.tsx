'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { LevelData } from '../../../engine/board';
import { dailyLevel } from '../../../game/level-loader';
import { dayNumber } from '../../../engine/daily';
import { GameBoard } from '../../../components/GameBoard';
import { WinModal } from '../../../components/WinModal';
import { loadProgress, saveProgress } from '../../../state/storage';
import { recordDaily } from '../../../state/progress';

export default function DailyPage() {
  const router = useRouter();
  const [level, setLevel] = useState<LevelData | null>(null);
  const [won, setWon] = useState<{ stars: number; streak: number; hintUsed: boolean } | null>(null);
  const today = useRef(new Date()).current;

  useEffect(() => { dailyLevel(today).then(setLevel); }, [today]);
  if (!level) return <div className="p-8 text-center" style={{ color: 'var(--muted)' }}>Loading…</div>;

  return (
    <main className="h-dvh max-w-md mx-auto">
      <GameBoard level={level} onSolved={(stars, hintUsed) => {
        const next = recordDaily(loadProgress(), today, stars);
        saveProgress(next);
        setWon({ stars, streak: next.streak, hintUsed });
      }} />
      {won && (
        <WinModal
          result={{ dayNumber: dayNumber(today), timeSec: 0, stars: won.stars, colors: level.colors, hintUsed: won.hintUsed, newStreak: won.streak }}
          heading={`Daily #${dayNumber(today)}`}
          onNext={() => router.push('/')}
        />
      )}
    </main>
  );
}
