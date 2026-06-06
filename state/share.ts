export interface ShareResult {
  dayNumber: number;
  timeSec: number;
  stars: number;
  colors: number;
  hintUsed: boolean;
  url?: string;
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
  const time = r.timeSec > 0 ? `  ${mmss(r.timeSec)}` : '';
  const hint = r.hintUsed ? ' 💡' : '';
  return `Flow Daily #${r.dayNumber} ${stars}\n${grid}${time}${hint}\n${r.url ?? 'https://flow-daily.vercel.app'}`;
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
