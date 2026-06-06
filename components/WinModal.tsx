'use client';
import { useState } from 'react';
import { buildShareText, shareResult, type ShareResult } from '../state/share';

export function WinModal({ result, heading, onNext }: { result: ShareResult & { newStreak?: number }; heading?: string; onNext: () => void }) {
  const [shared, setShared] = useState(false);
  const text = buildShareText(result);
  const cardBtn = 'flex-1 py-3 rounded-2xl font-bold active:scale-95 transition';
  return (
    <div className="fixed inset-0 flex items-center justify-center p-5" style={{ background: 'rgba(8,10,15,.55)' }}>
      <div className="w-full max-w-sm rounded-3xl p-6 text-center" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
        <div className="text-xs font-extrabold tracking-widest" style={{ color: 'var(--success)' }}>SOLVED!</div>
        <div className="text-2xl font-extrabold mt-1" style={{ fontFamily: 'var(--font-display)' }}>{heading ?? `Daily #${result.dayNumber}`}</div>
        <div className="text-3xl my-3">{'⭐'.repeat(result.stars)}{'☆'.repeat(3 - result.stars)}</div>
        <div className="rounded-2xl p-4 my-3 text-lg" style={{ background: 'var(--bg)', whiteSpace: 'pre-wrap' }}>{text}</div>
        {result.url && <div className="text-xs truncate select-all" style={{ color: 'var(--brand)' }}>{result.url}</div>}
        <div className="flex gap-3 mt-4">
          <button className={cardBtn} style={{ background: 'var(--bg)' }}
            onClick={async () => setShared(await shareResult(text))}>{shared ? 'Copied ✓' : 'Share'}</button>
          <button className={cardBtn} style={{ background: 'var(--brand)', color: '#fff', flex: 1.3 }} onClick={onNext}>Next →</button>
        </div>
      </div>
    </div>
  );
}
