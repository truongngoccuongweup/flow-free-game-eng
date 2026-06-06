'use client';
import { useEffect, useState } from 'react';
import { loadProgress } from '../../state/storage';
import { emptyProgress, type Progress } from '../../state/progress';
import { BottomNav } from '../../components/BottomNav';

export default function Stats() {
  const [p, setP] = useState<Progress>(emptyProgress());
  useEffect(() => { setP(loadProgress()); }, []);
  const row = (k: string, v: string | number) => (
    <div className="flex justify-between py-4" style={{ borderBottom: '1px solid var(--border)' }}>
      <span className="font-semibold">{k}</span><span className="font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>{v}</span>
    </div>
  );
  return (
    <div className="flex flex-col h-dvh max-w-md mx-auto">
      <div className="flex-1 overflow-y-auto px-5 pt-4">
        <div className="text-2xl font-extrabold mb-3" style={{ fontFamily: 'var(--font-display)' }}>Stats</div>
        <div className="rounded-2xl px-4" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
          {row('🔥 Current streak', p.streak)}
          {row('Total solved', p.totalSolved)}
          {row('Daily puzzles', Object.keys(p.dailyHistory).length)}
          {row('Perfect (3★)', Object.values(p.levelStars).filter((s) => s === 3).length)}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
