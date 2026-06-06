'use client';
import Link from 'next/link';

export function PlayTopBar({ title, subtitle, backHref }: { title: string; subtitle?: string; backHref: string }) {
  return (
    <div className="flex items-center gap-3 px-4 pt-4 pb-2">
      <Link href={backHref} aria-label="Back"
        className="w-10 h-10 flex items-center justify-center rounded-xl active:scale-95 transition"
        style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
      </Link>
      <div className="min-w-0">
        <div className="font-extrabold leading-tight truncate" style={{ fontFamily: 'var(--font-display)' }}>{title}</div>
        {subtitle && <div className="text-xs" style={{ color: 'var(--muted)' }}>{subtitle}</div>}
      </div>
    </div>
  );
}
