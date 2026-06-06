'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Flame, Play, ChevronRight } from 'lucide-react';
import { loadProgress } from '../state/storage';
import { emptyProgress, type Progress } from '../state/progress';
import { dayNumber } from '../engine/daily';
import { BottomNav } from '../components/BottomNav';

export default function Home() {
  const [p, setP] = useState<Progress>(emptyProgress());
  const [daily, setDaily] = useState<{ n: number; date: string } | null>(null);
  useEffect(() => {
    setP(loadProgress());
    const today = new Date();
    setDaily({
      n: dayNumber(today),
      date: today.toLocaleDateString(undefined, { month: 'long', day: 'numeric' }),
    });
  }, []);
  const winRate = Object.keys(p.dailyHistory).length
    ? Math.round((Object.values(p.dailyHistory).filter((s) => s > 0).length / Object.keys(p.dailyHistory).length) * 100)
    : 0;

  const stat = (v: string | number, k: string) => (
    <div
      className="flex-1 text-center py-3.5 rounded-2xl"
      style={{ background: 'var(--card)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}
    >
      <div className="text-2xl font-extrabold leading-none" style={{ fontFamily: 'var(--font-display)' }}>{v}</div>
      <div className="text-[11px] mt-1.5 font-semibold" style={{ color: 'var(--muted)' }}>{k}</div>
    </div>
  );

  return (
    <div className="flex flex-col h-dvh max-w-md mx-auto">
      <div className="flex-1 overflow-y-auto px-4 pt-5">
        <div className="flex items-center justify-between mb-4">
          <div className="text-2xl font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>Today</div>
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold"
            style={{ background: 'color-mix(in srgb,var(--reward) 16%,transparent)', color: 'var(--reward)' }}
          >
            <Flame size={14} aria-hidden="true" />{p.streak} day streak
          </div>
        </div>

        <Link
          href="/play/daily"
          className="block rounded-3xl p-5"
          style={{
            background: 'linear-gradient(160deg,color-mix(in srgb,var(--brand) 14%,var(--card)),var(--card))',
            border: '1px solid var(--border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span
              className="text-xs font-bold px-2.5 py-1 rounded-full inline-block"
              style={{ background: 'color-mix(in srgb,var(--brand) 16%,transparent)', color: 'var(--brand)' }}
            >
              DAILY{daily ? ` · #${daily.n}` : ' PUZZLE'}
            </span>
            {daily && <span className="text-[11px] font-semibold" style={{ color: 'var(--muted)' }}>{daily.date}</span>}
          </div>
          <div className="text-lg font-extrabold mt-1.5 mb-4" style={{ fontFamily: 'var(--font-display)' }}>
            Solve today&apos;s board
          </div>
          <div
            className="btn-primary-3d w-full py-3.5 rounded-2xl flex items-center justify-center gap-2 font-bold text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <Play size={18} fill="currentColor" aria-hidden="true" />Play Daily
          </div>
        </Link>

        <div className="flex gap-2.5 mt-3.5">{stat(p.streak, '🔥 Streak')}{stat(p.totalSolved, 'Solved')}{stat(`${winRate}%`, 'Win rate')}</div>

        <div className="flex items-center justify-between mt-5 mb-2.5">
          <div className="text-base font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>Campaign</div>
          <Link href="/campaign" className="flex items-center gap-0.5 text-xs font-semibold" style={{ color: 'var(--muted)' }}>
            See all<ChevronRight size={14} aria-hidden="true" />
          </Link>
        </div>
        <Link
          href="/campaign"
          className="flex items-center justify-between rounded-2xl p-4"
          style={{ background: 'var(--card)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}
        >
          <div>
            <div className="text-sm font-bold">Chapter 1 · Basics</div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>Start your journey</div>
          </div>
          <ChevronRight size={20} aria-hidden="true" style={{ color: 'var(--muted)' }} />
        </Link>
      </div>
      <BottomNav />
    </div>
  );
}
