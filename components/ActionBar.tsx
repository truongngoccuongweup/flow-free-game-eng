'use client';
export function ActionBar({ onUndo, onRestart, onHint }: {
  onUndo: () => void; onRestart: () => void; onHint: () => void;
}) {
  const base = 'flex-1 flex flex-col items-center gap-1 py-3 rounded-2xl text-xs font-semibold active:scale-95 transition';
  return (
    <div className="flex gap-2 p-4" style={{ borderTop: '1px solid var(--border)', background: 'var(--card)' }}>
      <button className={base} style={{ background: 'var(--bg)' }} onClick={onUndo} aria-label="Undo">Undo</button>
      <button className={base} style={{ background: 'var(--bg)' }} onClick={onRestart} aria-label="Restart">Restart</button>
      <button className={base} style={{ background: 'color-mix(in srgb, var(--reward) 16%, transparent)', color: 'var(--reward)' }} onClick={onHint} aria-label="Hint">Hint</button>
    </div>
  );
}
