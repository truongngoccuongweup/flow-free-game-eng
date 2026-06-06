# Phase 2 — MVP Shell Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
> **Depends on:** Phase 1 (`docs/superpowers/plans/2026-06-06-phase-1-playable-core.md`) — playable board + level loaders exist.

**Goal:** Wrap the playable board in the full MVP product: Home with the Wordle-style Daily hero + streak, the Daily loop with an emoji-share result, campaign + level select with stars, a settings screen, persistent progress in localStorage, PWA install, and analytics — deployed on Vercel.

**Architecture:** Pure, tested modules hold all state logic — `progress` (stars + streak), `storage` (localStorage round-trip), `share` (emoji result string), `theme` (resolve mode). React screens (Home, Campaign, Stats, Settings, Win modal) read/write through them. Visual styling is ported from the approved mockup (`mockup/index.html`).

**Tech Stack:** TypeScript, React (Next.js App Router), Tailwind, localStorage, Web Share/Clipboard, PWA (manifest + service worker), @vercel/analytics.

---

### Task 1: Progress & streak logic

**Files:**
- Create: `state/progress.ts`
- Test: `state/progress.test.ts`

- [ ] **Step 1: Write the failing test**

`state/progress.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { emptyProgress, recordLevel, recordDaily } from './progress';

describe('progress', () => {
  it('records best stars per level and counts new solves once', () => {
    let p = emptyProgress();
    p = recordLevel(p, 'c1-l1', 2);
    p = recordLevel(p, 'c1-l1', 3); // improved
    p = recordLevel(p, 'c1-l1', 1); // worse, ignored
    expect(p.levelStars['c1-l1']).toBe(3);
    expect(p.totalSolved).toBe(1);
  });

  it('starts a streak at 1 on the first daily', () => {
    const p = recordDaily(emptyProgress(), new Date(Date.UTC(2026, 0, 1)), 3);
    expect(p.streak).toBe(1);
    expect(p.lastDailyDate).toBe('2026-01-01');
  });

  it('increments the streak on a consecutive day', () => {
    let p = recordDaily(emptyProgress(), new Date(Date.UTC(2026, 0, 1)), 3);
    p = recordDaily(p, new Date(Date.UTC(2026, 0, 2)), 2);
    expect(p.streak).toBe(2);
  });

  it('resets the streak after a missed day', () => {
    let p = recordDaily(emptyProgress(), new Date(Date.UTC(2026, 0, 1)), 3);
    p = recordDaily(p, new Date(Date.UTC(2026, 0, 3)), 2); // skipped the 2nd
    expect(p.streak).toBe(1);
  });

  it('playing the same day twice keeps the streak and best stars', () => {
    let p = recordDaily(emptyProgress(), new Date(Date.UTC(2026, 0, 1)), 1);
    p = recordDaily(p, new Date(Date.UTC(2026, 0, 1)), 3);
    expect(p.streak).toBe(1);
    expect(p.dailyHistory['2026-01-01']).toBe(3);
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `pnpm vitest run state/progress.test.ts`
Expected: FAIL — cannot find module `./progress`.

- [ ] **Step 3: Write minimal implementation**

`state/progress.ts`:
```ts
export interface Progress {
  levelStars: Record<string, number>;  // levelId → best stars
  streak: number;
  lastDailyDate: string | null;         // 'YYYY-MM-DD' (UTC)
  dailyHistory: Record<string, number>; // date → stars
  totalSolved: number;
}

export function emptyProgress(): Progress {
  return { levelStars: {}, streak: 0, lastDailyDate: null, dailyHistory: {}, totalSolved: 0 };
}

const dateStr = (d: Date): string => d.toISOString().slice(0, 10);
const dayDiff = (a: string, b: string): number => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);

export function recordLevel(p: Progress, levelId: string, stars: number): Progress {
  const isNew = !(levelId in p.levelStars);
  const best = Math.max(p.levelStars[levelId] ?? 0, stars);
  return {
    ...p,
    levelStars: { ...p.levelStars, [levelId]: best },
    totalSolved: p.totalSolved + (isNew ? 1 : 0),
  };
}

export function recordDaily(p: Progress, date: Date, stars: number): Progress {
  const today = dateStr(date);
  if (p.lastDailyDate === today) {
    return { ...p, dailyHistory: { ...p.dailyHistory, [today]: Math.max(p.dailyHistory[today] ?? 0, stars) } };
  }
  const streak = p.lastDailyDate && dayDiff(p.lastDailyDate, today) === 1 ? p.streak + 1 : 1;
  return {
    ...p,
    streak,
    lastDailyDate: today,
    dailyHistory: { ...p.dailyHistory, [today]: stars },
    totalSolved: p.totalSolved + 1,
  };
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `pnpm vitest run state/progress.test.ts`
Expected: PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git add state/progress.ts state/progress.test.ts
git commit -m "feat(state): progress and streak logic"
```

---

### Task 2: localStorage persistence

**Files:**
- Create: `state/storage.ts`
- Test: `state/storage.test.ts`

- [ ] **Step 1: Write the failing test**

`state/storage.test.ts`:
```ts
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { loadProgress, saveProgress } from './storage';
import { emptyProgress, recordLevel } from './progress';

beforeEach(() => {
  const store: Record<string, string> = {};
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => { store[k] = v; },
    removeItem: (k: string) => { delete store[k]; },
  });
});

describe('storage', () => {
  it('returns empty progress when nothing is stored', () => {
    expect(loadProgress()).toEqual(emptyProgress());
  });
  it('round-trips progress', () => {
    const p = recordLevel(emptyProgress(), 'c1-l1', 3);
    saveProgress(p);
    expect(loadProgress()).toEqual(p);
  });
  it('recovers from corrupt data', () => {
    localStorage.setItem('flow-daily:v1', '{not json');
    expect(loadProgress()).toEqual(emptyProgress());
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `pnpm vitest run state/storage.test.ts`
Expected: FAIL — cannot find module `./storage`.

- [ ] **Step 3: Write minimal implementation**

`state/storage.ts`:
```ts
import { emptyProgress, type Progress } from './progress';

const KEY = 'flow-daily:v1';

export function loadProgress(): Progress {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null;
    if (!raw) return emptyProgress();
    return { ...emptyProgress(), ...(JSON.parse(raw) as Progress) };
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(p: Progress): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(KEY, JSON.stringify(p));
  } catch { /* storage full or unavailable — ignore for MVP */ }
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `pnpm vitest run state/storage.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add state/storage.ts state/storage.test.ts
git commit -m "feat(state): localStorage persistence"
```

---

### Task 3: Share result (emoji grid)

**Files:**
- Create: `state/share.ts`
- Test: `state/share.test.ts`

- [ ] **Step 1: Write the failing test**

`state/share.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { buildShareText } from './share';

describe('buildShareText', () => {
  it('formats a spoiler-free daily result', () => {
    const text = buildShareText({ dayNumber: 128, timeSec: 102, stars: 3, colors: 5, hintUsed: false });
    expect(text).toContain('Flow Daily #128');
    expect(text).toContain('⭐⭐⭐');
    expect(text).toContain('1:42');           // 102s → 1:42
    expect(text).toContain('🟧🟦🟩🟨🟪');      // 5 flow squares
  });
  it('notes when a hint was used', () => {
    const text = buildShareText({ dayNumber: 5, timeSec: 60, stars: 1, colors: 3, hintUsed: true });
    expect(text).toContain('💡');
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `pnpm vitest run state/share.test.ts`
Expected: FAIL — cannot find module `./share`.

- [ ] **Step 3: Write minimal implementation**

`state/share.ts`:
```ts
export interface ShareResult {
  dayNumber: number;
  timeSec: number;
  stars: number;
  colors: number;
  hintUsed: boolean;
}

const SQUARES = ['🟧', '🟦', '🟩', '🟨', '🟪', '🟥', '🟫', '⬛']; // matches Okabe-Ito order

function mmss(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function buildShareText(r: ShareResult): string {
  const stars = '⭐'.repeat(r.stars);
  const grid = SQUARES.slice(0, r.colors).join('');
  const hint = r.hintUsed ? ' 💡' : '';
  return `Flow Daily #${r.dayNumber} ${stars}\n${grid}  ${mmss(r.timeSec)}${hint}\nhttps://flow-daily.vercel.app`;
}

/** Copy via the Web Share API if available, else clipboard. Returns true on success. */
export async function shareResult(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.share) {
      await navigator.share({ text });
      return true;
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* user cancelled or unsupported */ }
  return false;
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `pnpm vitest run state/share.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add state/share.ts state/share.test.ts
git commit -m "feat(state): emoji share-result builder"
```

---

### Task 4: Theme resolution + provider

**Files:**
- Create: `state/theme.ts`, `components/ThemeProvider.tsx`
- Test: `state/theme.test.ts`

- [ ] **Step 1: Write the failing test**

`state/theme.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { resolveTheme } from './theme';

describe('resolveTheme', () => {
  it('honors explicit light/dark', () => {
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });
  it('follows system preference when set to system', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `pnpm vitest run state/theme.test.ts`
Expected: FAIL — cannot find module `./theme`.

- [ ] **Step 3: Write minimal implementation**

`state/theme.ts`:
```ts
export type ThemeMode = 'light' | 'dark' | 'system';

export function resolveTheme(mode: ThemeMode, prefersDark: boolean): 'light' | 'dark' {
  if (mode === 'system') return prefersDark ? 'dark' : 'light';
  return mode;
}
```

`components/ThemeProvider.tsx`:
```tsx
'use client';
import { useEffect } from 'react';
import { resolveTheme, type ThemeMode } from '../state/theme';

export function applyTheme(mode: ThemeMode, labels: boolean): void {
  const prefersDark = matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = resolveTheme(mode, prefersDark);
  document.documentElement.dataset.labels = labels ? 'on' : 'off';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const mode = (localStorage.getItem('flow-daily:theme') as ThemeMode) ?? 'system';
    const labels = localStorage.getItem('flow-daily:labels') !== 'off';
    applyTheme(mode, labels);
  }, []);
  return <>{children}</>;
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `pnpm vitest run state/theme.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add state/theme.ts components/ThemeProvider.tsx state/theme.test.ts
git commit -m "feat(state): theme resolution and provider"
```

---

### Task 5: Win + Share modal

**Files:**
- Create: `components/WinModal.tsx`

- [ ] **Step 1: Write the component (manual-verify UI)**

`components/WinModal.tsx`:
```tsx
'use client';
import { useState } from 'react';
import { buildShareText, shareResult, type ShareResult } from '../state/share';

export function WinModal({ result, onNext }: { result: ShareResult & { newStreak?: number }; onNext: () => void }) {
  const [shared, setShared] = useState(false);
  const text = buildShareText(result);
  const cardBtn = 'flex-1 py-3 rounded-2xl font-bold active:scale-95 transition';
  return (
    <div className="fixed inset-0 flex items-center justify-center p-5" style={{ background: 'rgba(8,10,15,.55)' }}>
      <div className="w-full max-w-sm rounded-3xl p-6 text-center" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
        <div className="text-xs font-extrabold tracking-widest" style={{ color: 'var(--success)' }}>SOLVED!</div>
        <div className="text-2xl font-extrabold mt-1" style={{ fontFamily: 'var(--font-display)' }}>Daily #{result.dayNumber}</div>
        <div className="text-3xl my-3">{'⭐'.repeat(result.stars)}{'☆'.repeat(3 - result.stars)}</div>
        <div className="rounded-2xl p-4 my-3 text-lg" style={{ background: 'var(--bg)', whiteSpace: 'pre-wrap' }}>{text}</div>
        <div className="flex gap-3 mt-4">
          <button className={cardBtn} style={{ background: 'var(--bg)' }}
            onClick={async () => setShared(await shareResult(text))}>{shared ? 'Copied ✓' : 'Share'}</button>
          <button className={cardBtn} style={{ background: 'var(--brand)', color: '#fff', flex: 1.3 }} onClick={onNext}>Next →</button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Wire it into the play route**

In `app/play/[levelId]/page.tsx`, replace the `onSolved` alert with the modal + persistence:
```tsx
'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { LevelData } from '../../../engine/board';
import { loadChapter } from '../../../game/level-loader';
import { GameBoard } from '../../../components/GameBoard';
import { WinModal } from '../../../components/WinModal';
import { loadProgress, saveProgress } from '../../../state/storage';
import { recordLevel } from '../../../state/progress';

export default function PlayPage() {
  const { levelId } = useParams<{ levelId: string }>();
  const router = useRouter();
  const [level, setLevel] = useState<LevelData | null>(null);
  const [won, setWon] = useState<{ stars: number } | null>(null);

  useEffect(() => {
    const chapter = Number(levelId.split('-')[0].replace('c', '')) || 1;
    loadChapter(chapter).then((levels) => setLevel(levels.find((l) => l.id === levelId) ?? levels[0]));
  }, [levelId]);

  if (!level) return <div className="p-8 text-center" style={{ color: 'var(--muted)' }}>Loading…</div>;

  return (
    <main className="h-dvh max-w-md mx-auto">
      <GameBoard level={level} onSolved={(stars) => {
        saveProgress(recordLevel(loadProgress(), level.id, stars));
        setWon({ stars });
      }} />
      {won && (
        <WinModal
          result={{ dayNumber: Number(level.id.split('-l')[1]) || 1, timeSec: 0, stars: won.stars, colors: level.colors, hintUsed: false }}
          onNext={() => router.push('/')}
        />
      )}
    </main>
  );
}
```
> `timeSec`/`hintUsed` are wired in fully when the Daily flow passes them through (Task 7); level play uses placeholders here.

- [ ] **Step 3: Manual verification**

Run: `pnpm dev` → open `/play/c1-l1`, solve it.
Verify: the Win modal appears with stars + emoji share text; **Share** copies (desktop) or opens the share sheet (mobile); **Next** returns home; reloading Home shows the solve persisted.

- [ ] **Step 4: Commit**

```bash
git add components/WinModal.tsx "app/play/[levelId]/page.tsx"
git commit -m "feat(ui): win + share modal with persistence"
```

---

### Task 6: App shell — layout, theme, bottom nav, analytics

**Files:**
- Modify: `app/layout.tsx`
- Create: `components/BottomNav.tsx`

- [ ] **Step 1: Add analytics dependency**

Run: `pnpm add @vercel/analytics`

- [ ] **Step 2: Wrap the app with ThemeProvider + analytics**

`app/layout.tsx`:
```tsx
import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/react';
import { ThemeProvider } from '../components/ThemeProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'Flow Daily',
  description: 'Connect the dots. One puzzle a day.',
  manifest: '/manifest.json',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#6366F1' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" data-labels="on">
      <body>
        <ThemeProvider>{children}</ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
```

- [ ] **Step 3: Write the bottom nav**

`components/BottomNav.tsx`:
```tsx
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/', label: 'Home' },
  { href: '/campaign', label: 'Campaign' },
  { href: '/stats', label: 'Stats' },
  { href: '/settings', label: 'Settings' },
];

export function BottomNav() {
  const path = usePathname();
  return (
    <nav className="flex justify-around items-center py-2" style={{ borderTop: '1px solid var(--border)', background: 'var(--card)' }}>
      {items.map((it) => {
        const active = path === it.href;
        return (
          <Link key={it.href} href={it.href} className="flex flex-col items-center gap-1 px-3 text-[10px] font-semibold"
            style={{ color: active ? 'var(--brand)' : 'var(--muted)' }} aria-current={active ? 'page' : undefined}>
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
```
> Add a Lucide icon above each label before launch (a11y `nav-label-icon`); text-only here keeps the task self-contained.

- [ ] **Step 4: Manual verification + commit**

Run: `pnpm dev` → confirm the app boots, theme applies (no FOUC), `@vercel/analytics` loads without console errors.
```bash
git add app/layout.tsx components/BottomNav.tsx package.json
git commit -m "feat(ui): app shell with theme provider, bottom nav, analytics"
```

---

### Task 7: Home screen with Daily hero + streak

**Files:**
- Modify: `app/page.tsx`
- Create: `app/play/daily/page.tsx`

- [ ] **Step 1: Write the Home screen**

`app/page.tsx`:
```tsx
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
          <div className="text-lg font-extrabold mt-3 mb-3" style={{ fontFamily: 'var(--font-display)' }}>Solve today's board</div>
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
```

- [ ] **Step 2: Write the Daily play route**

`app/play/daily/page.tsx`:
```tsx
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
```

- [ ] **Step 3: Manual verification + commit**

Run: `pnpm dev` → on Home, tap **Play Daily**, solve, confirm the Win modal shows today's number + the streak increments on Home after returning. Solve again same day → streak unchanged.
```bash
git add app/page.tsx "app/play/daily/page.tsx"
git commit -m "feat(ui): home screen with daily hero and streak"
```

---

### Task 8: Campaign, Stats, Settings screens

**Files:**
- Create: `app/campaign/page.tsx`, `app/stats/page.tsx`, `app/settings/page.tsx`

- [ ] **Step 1: Campaign / level select**

`app/campaign/page.tsx`:
```tsx
'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { LevelData } from '../../engine/board';
import { loadChapter } from '../../game/level-loader';
import { loadProgress } from '../../state/storage';
import { BottomNav } from '../../components/BottomNav';

export default function Campaign() {
  const [levels, setLevels] = useState<LevelData[]>([]);
  const [stars, setStars] = useState<Record<string, number>>({});
  useEffect(() => {
    loadChapter(1).then(setLevels);
    setStars(loadProgress().levelStars);
  }, []);

  return (
    <div className="flex flex-col h-dvh max-w-md mx-auto">
      <div className="flex-1 overflow-y-auto px-4 pt-4">
        <div className="text-xl font-extrabold mb-3" style={{ fontFamily: 'var(--font-display)' }}>Chapter 1 · Basics</div>
        <div className="grid grid-cols-4 gap-3">
          {levels.map((l, i) => {
            const s = stars[l.id] ?? 0;
            const locked = i > 0 && !(levels[i - 1].id in stars);
            return locked ? (
              <div key={l.id} className="aspect-square rounded-2xl flex items-center justify-center opacity-50" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>🔒</div>
            ) : (
              <Link key={l.id} href={`/play/${l.id}`} className="aspect-square rounded-2xl flex flex-col items-center justify-center gap-1"
                style={{ background: s > 0 ? 'color-mix(in srgb,var(--brand) 8%,var(--card))' : 'var(--card)', border: '1px solid var(--border)' }}>
                <span className="font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>{i + 1}</span>
                <span className="text-[10px]" style={{ color: 'var(--reward)' }}>{'★'.repeat(s)}{'☆'.repeat(3 - s)}</span>
              </Link>
            );
          })}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
```

- [ ] **Step 2: Stats**

`app/stats/page.tsx`:
```tsx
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
```

- [ ] **Step 3: Settings**

`app/settings/page.tsx`:
```tsx
'use client';
import { useEffect, useState } from 'react';
import { applyTheme } from '../../components/ThemeProvider';
import type { ThemeMode } from '../../state/theme';
import { BottomNav } from '../../components/BottomNav';

export default function Settings() {
  const [mode, setMode] = useState<ThemeMode>('system');
  const [labels, setLabels] = useState(true);
  useEffect(() => {
    setMode((localStorage.getItem('flow-daily:theme') as ThemeMode) ?? 'system');
    setLabels(localStorage.getItem('flow-daily:labels') !== 'off');
  }, []);
  const save = (m: ThemeMode, l: boolean) => {
    localStorage.setItem('flow-daily:theme', m);
    localStorage.setItem('flow-daily:labels', l ? 'on' : 'off');
    applyTheme(m, l);
  };
  return (
    <div className="flex flex-col h-dvh max-w-md mx-auto">
      <div className="flex-1 overflow-y-auto px-5 pt-4">
        <div className="text-2xl font-extrabold mb-3" style={{ fontFamily: 'var(--font-display)' }}>Settings</div>
        <div className="rounded-2xl p-4 mb-4" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
          <div className="font-semibold mb-2">Theme</div>
          <div className="flex gap-2">
            {(['system', 'light', 'dark'] as ThemeMode[]).map((m) => (
              <button key={m} onClick={() => { setMode(m); save(m, labels); }}
                className="flex-1 py-2 rounded-xl text-sm font-semibold capitalize"
                style={{ background: mode === m ? 'var(--brand)' : 'var(--bg)', color: mode === m ? '#fff' : 'var(--text)' }}>{m}</button>
            ))}
          </div>
        </div>
        <div className="rounded-2xl p-4 flex justify-between items-center" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
          <div><div className="font-semibold">Colorblind labels</div><div className="text-xs" style={{ color: 'var(--muted)' }}>A–H letters on endpoints</div></div>
          <button onClick={() => { const l = !labels; setLabels(l); save(mode, l); }}
            className="w-12 h-7 rounded-full relative transition" style={{ background: labels ? 'var(--brand)' : 'var(--border)' }} aria-pressed={labels}>
            <span className="absolute top-1 w-5 h-5 rounded-full bg-white transition-all" style={{ left: labels ? 26 : 4 }} />
          </button>
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
```

- [ ] **Step 4: Manual verification + commit**

Run: `pnpm dev` → walk Home → Campaign (play a level, see stars persist) → Stats (numbers update) → Settings (toggle dark + labels, confirm the board re-renders accordingly).
```bash
git add app/campaign/page.tsx app/stats/page.tsx app/settings/page.tsx
git commit -m "feat(ui): campaign, stats, and settings screens"
```

---

### Task 9: PWA (installable, offline shell)

**Files:**
- Create: `public/manifest.json`, `public/sw.js`, `components/RegisterSW.tsx`
- Modify: `app/layout.tsx` (mount RegisterSW)

- [ ] **Step 1: Manifest**

`public/manifest.json`:
```json
{
  "name": "Flow Daily",
  "short_name": "Flow Daily",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0F1115",
  "theme_color": "#6366F1",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```
> Add `public/icon-192.png` and `public/icon-512.png` (indigo background, white connected-dots glyph). Generate with any icon tool; required for install prompts.

- [ ] **Step 2: Service worker (cache the shell + level JSON)**

`public/sw.js`:
```js
const CACHE = 'flow-daily-v1';
const SHELL = ['/', '/campaign', '/settings', '/manifest.json'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL))));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match('/')))
  );
});
```

- [ ] **Step 3: Register the SW**

`components/RegisterSW.tsx`:
```tsx
'use client';
import { useEffect } from 'react';
export function RegisterSW() {
  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
  }, []);
  return null;
}
```
Add `<RegisterSW />` inside `<body>` in `app/layout.tsx` (next to `<Analytics />`), with the import.

- [ ] **Step 4: Manual verification + commit**

Run: `pnpm build && pnpm start` → in Chrome DevTools → Application: confirm the manifest is detected, the SW registers, and "Install app" is offered. Toggle offline and reload — the shell still loads.
```bash
git add public/manifest.json public/sw.js components/RegisterSW.tsx app/layout.tsx
git commit -m "feat(pwa): installable manifest and offline service worker"
```

---

### Task 10: Deploy to Vercel + final regression

**Files:** none (deploy + verify)

- [ ] **Step 1: Full test suite**

Run: `pnpm test`
Expected: ALL Phase 0/1/2 unit tests PASS.

- [ ] **Step 2: Production build**

Run: `pnpm build`
Expected: Next.js build succeeds with no type errors. Fix any TS errors before deploying.

- [ ] **Step 3: Deploy**

Run: `pnpm dlx vercel --prod` (or push to a GitHub repo connected to Vercel).
Expected: a live URL. Update the share URL in `state/share.ts` to the deployed domain and redeploy.

- [ ] **Step 4: Live smoke test (real phone)**

On a phone browser, verify the full loop:
- Home → Play Daily → solve → Win modal → **Share** opens the native share sheet with the emoji result.
- Streak increments; returning the next day continues it (or test by changing device date).
- Campaign level → stars persist across reloads.
- Settings: dark mode + colorblind labels both work and persist.
- "Add to Home Screen" installs the PWA; it launches standalone.
- Confirm Vercel Analytics is recording page views.

- [ ] **Step 5: Commit any deploy fixes**

```bash
git add -A
git commit -m "chore: production build and deploy fixes"
```

---

## Self-Review (against spec §7, §9, §10)

- **Spec §7 Daily hero + streak + emoji share:** Tasks 3 (share), 5 (modal), 7 (home + daily). Streak logic fully tested in Task 1.
- **Spec §7 campaign + stars + stats + themes:** Tasks 8 (campaign/stats/settings), 4 (theme), with the colorblind-label toggle feeding Phase 1's renderer.
- **Spec §9 persistence + analytics + PWA:** Tasks 2 (storage), 6 (analytics), 9 (PWA). localStorage-only is the accepted MVP trade-off (spec §11).
- **Spec §9 "no backend":** honored — everything client-side; deploy is static-friendly.
- **Spec §10 UI/screens:** all five MVP screens implemented, styled from the approved mockup; thumb-zone, dark mode, labels honored.
- **Type consistency:** `Progress`, `ThemeMode`, `ShareResult`, `LevelData` used consistently; `loadProgress/saveProgress/recordLevel/recordDaily/buildShareText/resolveTheme/applyTheme` signatures match across tasks.
- **Flagged for launch polish (not blockers):** replace emoji nav/action glyphs with Lucide SVG icons (a11y `no-emoji-icons`); add real PWA icons; wire `timeSec`/`hintUsed` from the game session into the share result (placeholders today).

## Definition of Done (Phase 2)

- `pnpm test` green across all phases; `pnpm build` clean.
- Full MVP loop works on a real phone and is deployed on Vercel: Daily hero, streak, emoji share, campaign + stars, stats, settings (dark + colorblind labels), localStorage persistence, installable PWA, analytics recording.
- This is the **soft-validation build** (spec Phase 3): instrument and watch D1/D7, daily completion, and share rate before investing in Phase 4 commercialization.
```

---

## Index update

After writing these, update `2026-06-06-flow-daily-plan-index.md` to mark Phase 1 and Phase 2 as "Detailed plan ready".
