type Sfx = 'tap' | 'connect' | 'win' | 'invalid';

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function soundEnabled(): boolean {
  if (typeof localStorage === 'undefined') return true;
  return localStorage.getItem('flow-daily:sound') !== 'off';
}

function blip(freq: number, dur: number, type: OscillatorType, gainPeak: number, startOffset = 0): void {
  const c = getCtx();
  if (!c) return;
  const t0 = c.currentTime + startOffset;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(gainPeak, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export function playSound(kind: Sfx): void {
  if (!soundEnabled()) return;
  switch (kind) {
    case 'tap': blip(440, 0.08, 'triangle', 0.07); break;
    case 'connect': blip(620, 0.05, 'sine', 0.05); break;
    case 'invalid': blip(150, 0.18, 'sawtooth', 0.06); break;
    case 'win': [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => blip(f, 0.2, 'triangle', 0.11, i * 0.09)); break;
  }
}
