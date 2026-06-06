'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { loadProgress } from '../state/storage';
import { emptyProgress, type Progress } from '../state/progress';
import { BottomNav } from '../components/BottomNav';

export default function Home() {
  const [p, setP] = useState<Progress>(emptyProgress());
  useEffect(() => { setP(loadProgress()); }, []);
  const winRate = Object.keys(p.dailyHistory).length
    ? Math.round((Object.values(p.dailyHistory).filter((s) => s > 0).length / Object.keys(p.dailyHistory).length) * 100)
    : 0;

  const stat = (v: string | number, k: string) => (
    <div className="flex-1 text-center py-3 rounded-2xl" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
      <div className="text-xl font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>{v}</div>
      <div className="text-[11px] mt-1" style={{ color: 'var(--muted)' }}>{k}</div>
    </div>
  );

  return (
    <div className="flex flex-col h-dvh max-w-md mx-auto">
      <div className="flex-1 overflow-y-auto px-4 pt-4">
        <div className="flex items-center justify-between mb-4">
          <div className="text-2xl font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>Today</div>
          <div className="px-3 py-1.5 rounded-full text-xs font-bold" style={{ background: 'color-mix(in srgb,var(--reward) 16%,transparent)', color: 'var(--reward)' }}>🔥 {p.streak} day streak</div>
        </div>

        <Link href="/play/daily" className="block rounded-3xl p-5" style={{ background: 'linear-gradient(160deg,color-mix(in srgb,var(--brand) 14%,var(--card)),var(--card))', border: '1px solid var(--border)' }}>
          <div className="text-xs font-bold px-2 py-1 rounded-full inline-block" style={{ background: 'color-mix(in srgb,var(--brand) 16%,transparent)', color: 'var(--brand)' }}>DAILY PUZZLE</div>
          <div className="text-lg font-extrabold mt-3 mb-3" style={{ fontFamily: 'var(--font-display)' }}>Solve today&apos;s board</div>
          <div className="w-full py-3.5 rounded-2xl text-center font-bold text-white" style={{ background: 'var(--brand)' }}>▶ Play Daily</div>
        </Link>

        <div className="flex gap-2 mt-3">{stat(p.streak, '🔥 Streak')}{stat(p.totalSolved, 'Solved')}{stat(`${winRate}%`, 'Win rate')}</div>

        <div className="flex items-center justify-between mt-5 mb-2">
          <div className="text-base font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>Campaign</div>
          <Link href="/campaign" className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>See all</Link>
        </div>
        <Link href="/campaign" className="block rounded-2xl p-4" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
          <div className="text-sm font-bold">Chapter 1 · Basics</div>
          <div className="text-xs" style={{ color: 'var(--muted)' }}>Start your journey →</div>
        </Link>
      </div>
      <BottomNav />
    </div>
  );
}
