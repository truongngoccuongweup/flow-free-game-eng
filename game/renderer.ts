import type { GameState } from './game-state';
import { cellCenter, type BoardLayout } from './coords';
import type { Coord } from '../engine/board';

// Okabe–Ito, colorblind-safe (design spec).
export const FLOW_COLORS = [
  '#E69F00', '#56B4E9', '#009E73', '#F0E442',
  '#0072B2', '#D55E00', '#CC79A7', '#111111',
] as const;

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
    ctx.strokeStyle = FLOW_COLORS[color % FLOW_COLORS.length];
    ctx.beginPath();
    path.forEach((c: Coord, i) => {
      const { x, y } = cellCenter(c, layout);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  });

  // endpoints
  const r = cell * 0.34;
  for (const e of state.puzzle.endpoints) {
    const { x, y } = cellCenter(e.at, layout);
    ctx.fillStyle = FLOW_COLORS[e.color % FLOW_COLORS.length];
    ctx.strokeStyle = opts.dark ? '#12151B' : '#FFFFFF';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (opts.labels) {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 ${Math.round(cell * 0.32)}px Outfit, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(LETTERS[e.color % LETTERS.length], x, y + 1);
    }
  }
}
