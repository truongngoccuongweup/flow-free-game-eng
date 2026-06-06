'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { LevelData } from '../../../engine/board';
import { dailyLevel } from '../../../game/level-loader';
import { dayNumber } from '../../../engine/daily';
import { GameBoard } from '../../../components/GameBoard';
import { WinModal } from '../../../components/WinModal';
import { PlayTopBar } from '../../../components/PlayTopBar';
import { loadProgress, saveProgress } from '../../../state/storage';
import { recordDaily } from '../../../state/progress';

export default function DailyPage() {
  const router = useRouter();
  const [level, setLevel] = useState<LevelData | null>(null);
  const [won, setWon] = useState<{ stars: number; streak: number; hintUsed: boolean } | null>(null);
  const today = useRef(new Date()).current;

  useEffect(() => { dailyLevel(today).then(setLevel); }, [today]);
  if (!level) return <div className="p-8 text-center" style={{ color: 'var(--muted)' }}>Loading…</div>;

  const url = typeof window !== 'undefined' ? `${window.location.origin}/play/daily` : undefined;

  return (
    <main className="flex flex-col h-dvh max-w-md mx-auto">
      <PlayTopBar title="Daily Puzzle" subtitle={`Daily #${dayNumber(today)} · ${level.size}×${level.size}`} backHref="/" />
      <div className="flex-1 min-h-0">
        <GameBoard key={level.id} level={level} onSolved={(stars, hintUsed) => {
          const next = recordDaily(loadProgress(), today, stars);
          saveProgress(next);
          setWon({ stars, streak: next.streak, hintUsed });
        }} />
      </div>
      {won && (
        <WinModal
          result={{ dayNumber: dayNumber(today), timeSec: 0, stars: won.stars, colors: level.colors, hintUsed: won.hintUsed, newStreak: won.streak, url }}
          heading={`Daily #${dayNumber(today)}`}
          onNext={() => router.push('/')}
        />
      )}
    </main>
  );
}
