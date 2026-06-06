'use client';
import { useState } from 'react';
import { Share2, Play, Star } from 'lucide-react';
import { buildShareText, shareResult, type ShareResult } from '../state/share';

const CONFETTI = ['#E69F00', 'var(--brand)', 'var(--reward)', 'var(--success)', '#56B4E9', '#CC79A7'];

export function WinModal({ result, heading, onNext }: { result: ShareResult & { newStreak?: number }; heading?: string; onNext: () => void }) {
  const [shared, setShared] = useState(false);
  const text = buildShareText(result);

  return (
    <div className="fixed inset-0 flex items-center justify-center p-5" style={{ background: 'rgba(8,10,15,.55)' }}>
      <div className="relative w-full max-w-sm rounded-3xl p-6 text-center overflow-hidden"
        style={{ background: 'var(--card)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-pop)' }}>
        {Array.from({ length: 14 }).map((_, i) => (
          <span key={i} className="confetti-piece"
            style={{ left: `${6 + i * 6.5}%`, background: CONFETTI[i % CONFETTI.length], animationDelay: `${(i % 5) * 0.15}s` }} />
        ))}

        <div className="text-xs font-extrabold tracking-widest" style={{ color: 'var(--success)' }}>SOLVED!</div>
        <div className="text-2xl font-extrabold mt-1" style={{ fontFamily: 'var(--font-display)' }}>
          {heading ?? `Daily #${result.dayNumber}`}
        </div>

        <div className="flex justify-center gap-1 my-3.5" aria-label={`${result.stars} of 3 stars`}>
          {[0, 1, 2].map((k) => (
            <Star key={k} size={26} aria-hidden="true"
              fill={k < result.stars ? 'var(--reward)' : 'none'}
              stroke={k < result.stars ? 'var(--reward)' : 'var(--muted)'}
              style={k < result.stars ? undefined : { opacity: 0.5 }} />
          ))}
        </div>

        <div className="inline-block rounded-2xl px-4 py-3.5 my-1 text-lg leading-snug"
          style={{ background: 'var(--card-2)', whiteSpace: 'pre-wrap' }}>{text}</div>

        {result.url && <div className="text-xs truncate select-all mt-2" style={{ color: 'var(--brand)' }}>{result.url}</div>}

        <div className="flex gap-3 mt-5">
          <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl font-bold active:scale-95 transition"
            style={{ background: 'var(--card-2)', border: '1px solid var(--border)', fontFamily: 'var(--font-display)' }}
            onClick={async () => setShared(await shareResult(text))}>
            <Share2 size={18} aria-hidden="true" />{shared ? 'Copied ✓' : 'Share'}
          </button>
          <button className="btn-primary-3d flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-white"
            style={{ flex: 1.3, fontFamily: 'var(--font-display)' }} onClick={onNext}>
            Next<Play size={18} fill="currentColor" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
