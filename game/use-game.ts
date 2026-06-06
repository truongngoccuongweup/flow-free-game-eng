'use client';
import { useCallback, useRef, useState } from 'react';
import type { LevelData } from '../engine/board';
import { createGame, beginPath, extendPath, endPath, isSolved, stars, type GameState } from './game-state';
import { applyHint } from './hint';
import { cellAt, type BoardLayout } from './coords';
import { vibrate } from './juice';
import { playSound } from './sound';

export function useGame(level: LevelData, layout: BoardLayout) {
  const initial = useRef<GameState>(createGame(level));
  const [state, setState] = useState<GameState>(initial.current);
  const history = useRef<GameState[]>([]);
  const drawing = useRef(false);

  const commit = useCallback((next: GameState) => {
    setState(next);
    if (isSolved(next)) { vibrate('win'); playSound('win'); }
  }, []);

  const onPointerDown = useCallback((x: number, y: number) => {
    const cell = cellAt(x, y, layout); if (!cell) return;
    history.current.push(state);
    drawing.current = true;
    const next = beginPath(state, cell);
    if (next.active >= 0) { vibrate('tap'); playSound('tap'); }
    setState(next);
  }, [state, layout]);

  const onPointerMove = useCallback((x: number, y: number) => {
    if (!drawing.current) return;
    const cell = cellAt(x, y, layout); if (!cell) return;
    setState((s) => {
      const next = extendPath(s, cell);
      if (next.paths[next.active]?.length !== s.paths[s.active]?.length) { vibrate('connect'); playSound('connect'); }
      return next;
    });
  }, [layout]);

  const onPointerUp = useCallback(() => {
    if (!drawing.current) return;
    drawing.current = false;
    setState((s) => { const next = endPath(s); if (isSolved(next)) { vibrate('win'); playSound('win'); } return next; });
  }, []);

  const undo = useCallback(() => {
    const prev = history.current.pop();
    if (prev) setState(prev);
  }, []);

  const restart = useCallback(() => {
    history.current = [];
    setState(createGame(level));
  }, [level]);

  const hint = useCallback(() => {
    history.current.push(state);
    commit(applyHint(state));
  }, [state, commit]);

  return { state, solved: isSolved(state), stars: stars(state),
    onPointerDown, onPointerMove, onPointerUp, undo, restart, hint };
}
