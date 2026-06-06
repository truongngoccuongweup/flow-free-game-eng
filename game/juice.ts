export type Haptic = 'tap' | 'connect' | 'win' | 'invalid';

const PATTERNS: Record<Haptic, number | number[]> = {
  tap: 8, connect: 15, invalid: [10, 40, 10], win: [12, 30, 12, 30, 40],
};

function reducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function vibrate(kind: Haptic): void {
  if (typeof localStorage !== 'undefined' && localStorage.getItem('flow-daily:haptics') === 'off') return;
  if (reducedMotion()) return;
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(PATTERNS[kind]);
}
