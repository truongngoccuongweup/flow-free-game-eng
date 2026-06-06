'use client';
import { useEffect, useState } from 'react';
import { Flame, Trophy, Calendar, Star } from 'lucide-react';
import { loadProgress } from '../../state/storage';
import { emptyProgress, type Progress } from '../../state/progress';
import { BottomNav } from '../../components/BottomNav';

export default function Stats() {
  const [p, setP] = useState<Progress>(emptyProgress());
  useEffect(() => { setP(loadProgress()); }, []);

  const perfect = Object.values(p.levelStars).filter((s) => s === 3).length;
  const dailies = Object.keys(p.dailyHistory).length;

  const tile = (v: string | number, k: string) => (
    <div className="flex-1 text-center py-4 rounded-2xl"
      style={{ background: 'var(--card)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
      <div className="text-2xl font-extrabold leading-none" style={{ fontFamily: 'var(--font-display)' }}>{v}</div>
      <div className="text-[11px] mt-1.5 font-semibold" style={{ color: 'var(--muted)' }}>{k}</div>
    </div>
  );

  const row = (Icon: typeof Flame, k: string, v: string | number, last = false) => (
    <div className="flex items-center justify-between py-4"
      style={last ? undefined : { borderBottom: '1px solid var(--border)' }}>
      <span className="flex items-center gap-2.5 font-semibold text-sm">
        <Icon size={18} aria-hidden="true" style={{ color: 'var(--muted)' }} />{k}
      </span>
      <span className="font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>{v}</span>
    </div>
  );

  return (
    <div className="flex flex-col h-dvh max-w-md mx-auto">
      <div className="flex-1 overflow-y-auto px-5 pt-5">
        <div className="text-2xl font-extrabold mb-4" style={{ fontFamily: 'var(--font-display)' }}>Stats</div>
        <div className="flex gap-2.5 mb-4">
          {tile(p.streak, '🔥 Streak')}
          {tile(p.totalSolved, 'Solved')}
          {tile(perfect, '3★ levels')}
        </div>
        <div className="rounded-2xl px-4" style={{ background: 'var(--card)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
          {row(Flame, 'Current streak', p.streak)}
          {row(Trophy, 'Total solved', p.totalSolved)}
          {row(Calendar, 'Daily puzzles', dailies)}
          {row(Star, 'Perfect (3★)', perfect, true)}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
