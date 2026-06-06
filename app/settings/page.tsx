'use client';
import { useEffect, useState } from 'react';
import { applyTheme } from '../../components/ThemeProvider';
import type { ThemeMode } from '../../state/theme';
import { BottomNav } from '../../components/BottomNav';

export default function Settings() {
  const [mode, setMode] = useState<ThemeMode>('system');
  const [labels, setLabels] = useState(true);
  const [sound, setSound] = useState(true);
  const [haptics, setHaptics] = useState(true);
  useEffect(() => {
    setMode((localStorage.getItem('flow-daily:theme') as ThemeMode) ?? 'system');
    setLabels(localStorage.getItem('flow-daily:labels') !== 'off');
    setSound(localStorage.getItem('flow-daily:sound') !== 'off');
    setHaptics(localStorage.getItem('flow-daily:haptics') !== 'off');
  }, []);
  const toggleSound = () => { const v = !sound; setSound(v); localStorage.setItem('flow-daily:sound', v ? 'on' : 'off'); };
  const toggleHaptics = () => { const v = !haptics; setHaptics(v); localStorage.setItem('flow-daily:haptics', v ? 'on' : 'off'); };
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
        <div className="rounded-2xl p-4 mt-4 flex justify-between items-center" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
          <div><div className="font-semibold">Sound effects</div><div className="text-xs" style={{ color: 'var(--muted)' }}>Draws, connects, and wins</div></div>
          <button onClick={toggleSound}
            className="w-12 h-7 rounded-full relative transition" style={{ background: sound ? 'var(--brand)' : 'var(--border)' }} aria-pressed={sound}>
            <span className="absolute top-1 w-5 h-5 rounded-full bg-white transition-all" style={{ left: sound ? 26 : 4 }} />
          </button>
        </div>
        <div className="rounded-2xl p-4 mt-4 flex justify-between items-center" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
          <div><div className="font-semibold">Haptics</div><div className="text-xs" style={{ color: 'var(--muted)' }}>Vibrate on connect / win</div></div>
          <button onClick={toggleHaptics}
            className="w-12 h-7 rounded-full relative transition" style={{ background: haptics ? 'var(--brand)' : 'var(--border)' }} aria-pressed={haptics}>
            <span className="absolute top-1 w-5 h-5 rounded-full bg-white transition-all" style={{ left: haptics ? 26 : 4 }} />
          </button>
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
