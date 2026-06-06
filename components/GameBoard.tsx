'use client';
import { useEffect, useMemo, useRef } from 'react';
import type { LevelData } from '../engine/board';
import { useGame } from '../game/use-game';
import { drawBoard } from '../game/renderer';
import type { BoardLayout } from '../game/coords';
import { ActionBar } from './ActionBar';

export function GameBoard({ level, onSolved }: { level: LevelData; onSolved: (stars: number, hintUsed: boolean) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cell = Math.min(56, Math.floor((Math.min(360, typeof window !== 'undefined' ? window.innerWidth - 32 : 320)) / level.size));
  const pad = 12;
  const layout: BoardLayout = useMemo(() => ({ size: level.size, cell, pad }), [level.size, cell, pad]);
  const px = level.size * cell + pad * 2;

  const g = useGame(level, layout);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const dark = document.documentElement.dataset.theme === 'dark';
    const labels = document.documentElement.dataset.labels !== 'off';
    drawBoard(ctx, g.state, layout, { labels, dark });
  }, [g.state, layout]);

  // Fire onSolved exactly once per solve. Keep the latest callback in a ref so the
  // effect does NOT depend on onSolved's identity (an inline prop would otherwise
  // re-run this effect every render and, since onSolved calls setState, loop forever).
  const onSolvedRef = useRef(onSolved);
  onSolvedRef.current = onSolved;
  const firedRef = useRef(false);
  useEffect(() => {
    if (!g.solved) { firedRef.current = false; return; }
    if (firedRef.current) return;
    firedRef.current = true;
    onSolvedRef.current(g.stars, g.state.hintUsed);
  }, [g.solved, g.stars, g.state.hintUsed]);

  const pt = (e: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  return (
    <div className="flex flex-col h-full">
      <div className="play-area flex-1 flex items-center justify-center" style={{ touchAction: 'none' }}>
        <canvas
          ref={canvasRef} width={px} height={px}
          className="board-surface"
          style={{ borderRadius: 18, border: '1px solid var(--border)' }}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); const p = pt(e); g.onPointerDown(p.x, p.y); }}
          onPointerMove={(e) => { const p = pt(e); g.onPointerMove(p.x, p.y); }}
          onPointerUp={g.onPointerUp}
          onPointerCancel={g.onPointerUp}
        />
      </div>
      <ActionBar onUndo={g.undo} onRestart={g.restart} onHint={g.hint} />
    </div>
  );
}
