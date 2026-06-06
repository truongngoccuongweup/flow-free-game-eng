import type { GameState } from './game-state';
import { cellCenter, type BoardLayout } from './coords';
import type { Coord } from '../engine/board';

// Okabe–Ito, colorblind-safe (design spec).
export const FLOW_COLORS = [
  '#E69F00', '#56B4E9', '#009E73', '#F0E442',
  '#0072B2', '#D55E00', '#CC79A7', '#111111',
] as const;

// Neon variant for dark mode — brighter/saturated; same hue order as FLOW_COLORS.
export const DARK_FLOW_COLORS = [
  '#FFB020', '#5BD6FF', '#1DE9A8', '#F5FF4D',
  '#3A9BFF', '#FF6B2C', '#FF7BD5', '#E8ECF2',
] as const;

export function flowColor(color: number, dark: boolean): string {
  const palette = dark ? DARK_FLOW_COLORS : FLOW_COLORS;
  return palette[color % palette.length];
}

const LETTERS = 'ABCDEFGH';

export interface RenderOpts { labels: boolean; dark: boolean; }

export function drawBoard(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  layout: BoardLayout,
  opts: RenderOpts,
): void {
  const { size, cell, pad } = layout;
  const span = size * cell;
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  // grid
  ctx.strokeStyle = opts.dark ? '#2A2F3A' : '#E5E7EB';
  ctx.lineWidth = 1;
  for (let i = 0; i <= size; i++) {
    ctx.beginPath(); ctx.moveTo(pad + i * cell, pad); ctx.lineTo(pad + i * cell, pad + span); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(pad, pad + i * cell); ctx.lineTo(pad + span, pad + i * cell); ctx.stroke();
  }

  // pipes
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = cell * 0.46;
  state.paths.forEach((path, color) => {
    if (path.length < 2) return;
    const col = flowColor(color, opts.dark);
    ctx.strokeStyle = col;
    if (opts.dark) { ctx.shadowColor = col; ctx.shadowBlur = cell * 0.35; } else { ctx.shadowBlur = 0; }
    ctx.beginPath();
    path.forEach((c: Coord, i) => {
      const { x, y } = cellCenter(c, layout);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  });
  ctx.shadowBlur = 0;

  // endpoints
  const r = cell * 0.34;
  for (const e of state.puzzle.endpoints) {
    const { x, y } = cellCenter(e.at, layout);
    const col = flowColor(e.color, opts.dark);
    ctx.fillStyle = col;
    ctx.strokeStyle = opts.dark ? '#12151B' : '#FFFFFF';
    ctx.lineWidth = 2.5;
    if (opts.dark) { ctx.shadowColor = col; ctx.shadowBlur = cell * 0.3; } else { ctx.shadowBlur = 0; }
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0; // crisp label
    if (opts.labels) {
      ctx.fillStyle = opts.dark ? '#0B0D11' : '#FFFFFF';
      ctx.font = `800 ${Math.round(cell * 0.32)}px Outfit, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(LETTERS[e.color % LETTERS.length], x, y + 1);
    }
  }
}
