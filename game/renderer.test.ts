import { describe, it, expect, vi } from 'vitest';
import { drawBoard, FLOW_COLORS, DARK_FLOW_COLORS } from './renderer';
import { createGame } from './game-state';
import type { LevelData } from '../engine/board';

const level: LevelData = {
  id: 't', size: 2, colors: 1, difficulty: 1,
  endpoints: [{ color: 0, at: { r: 0, c: 0 } }, { color: 0, at: { r: 1, c: 1 } }],
  solution: [[{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 1, c: 1 }]],
};

function stubCtx() {
  return {
    canvas: { width: 200, height: 200 },
    clearRect: vi.fn(), beginPath: vi.fn(), moveTo: vi.fn(), lineTo: vi.fn(),
    stroke: vi.fn(), fill: vi.fn(), arc: vi.fn(), fillText: vi.fn(),
    save: vi.fn(), restore: vi.fn(),
    set lineWidth(_v: number) {}, set strokeStyle(_v: string) {},
    set fillStyle(_v: string) {}, set lineCap(_v: string) {}, set lineJoin(_v: string) {},
    set font(_v: string) {}, set textAlign(_v: string) {}, set textBaseline(_v: string) {},
    set shadowColor(_v: string) {}, set shadowBlur(_v: number) {},
  } as unknown as CanvasRenderingContext2D;
}

describe('renderer', () => {
  it('exposes the 8 colorblind-safe flow colors', () => {
    expect(FLOW_COLORS).toHaveLength(8);
    expect(FLOW_COLORS[0]).toBe('#E69F00');
  });
  it('draws endpoints and grid without throwing', () => {
    const ctx = stubCtx();
    const s = createGame(level);
    drawBoard(ctx, s, { size: 2, cell: 40, pad: 10 }, { labels: true, dark: false });
    expect(ctx.clearRect).toHaveBeenCalled();
    expect(ctx.arc).toHaveBeenCalled();     // endpoints drawn
    expect(ctx.fillText).toHaveBeenCalled(); // labels drawn
  });
  it('exposes a distinct neon dark palette of 8 colors', () => {
    expect(DARK_FLOW_COLORS).toHaveLength(8);
    expect(DARK_FLOW_COLORS).not.toEqual(FLOW_COLORS);
  });
  it('draws in dark mode without throwing', () => {
    const ctx = stubCtx();
    const s = createGame(level);
    drawBoard(ctx, s, { size: 2, cell: 40, pad: 10 }, { labels: true, dark: true });
    expect(ctx.clearRect).toHaveBeenCalled();
  });
});
