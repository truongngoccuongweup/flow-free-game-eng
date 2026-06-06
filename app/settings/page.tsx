'use client';
import { useEffect, useState } from 'react';
import { applyTheme } from '../../components/ThemeProvider';
import type { ThemeMode } from '../../state/theme';
import { BottomNav } from '../../components/BottomNav';

const OKABE_ITO = ['#E69F00', '#56B4E9', '#009E73', '#F0E442', '#0072B2', '#D55E00', '#CC79A7'];

function Toggle({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button onClick={onClick} aria-pressed={on} aria-label={label}
      className="relative shrink-0 rounded-full transition"
      style={{ width: 44, height: 26, background: on ? 'var(--brand)' : 'var(--border)' }}>
      <span className="absolute top-1 rounded-full bg-white transition-all"
        style={{ width: 18, height: 18, left: on ? 22 : 4, boxShadow: '0 1px 3px rgba(0,0,0,.3)' }} />
    </button>
  );
}

function Row({ title, desc, children, last = false }: { title: string; desc: string; children: React.ReactNode; last?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3.5"
      style={last ? undefined : { borderBottom: '1px solid var(--border)' }}>
      <div>
        <div className="font-semibold text-sm">{title}</div>
        <div className="text-[11.5px] mt-0.5" style={{ color: 'var(--muted)' }}>{desc}</div>
      </div>
      {children}
    </div>
  );
}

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

  const card = { background: 'var(--card)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' };

  return (
    <div className="flex flex-col h-dvh max-w-md mx-auto">
      <div className="flex-1 overflow-y-auto px-5 pt-5">
        <div className="text-2xl font-extrabold mb-4" style={{ fontFamily: 'var(--font-display)' }}>Settings</div>

        <div className="rounded-2xl px-4 mb-4" style={card}>
          <Row title="Theme" desc="Light / Dark / System">
            <div className="flex rounded-xl p-0.5 gap-0.5" style={{ background: 'var(--card-2)', border: '1px solid var(--border)' }}>
              {(['system', 'light', 'dark'] as ThemeMode[]).map((m) => {
                const active = mode === m;
                return (
                  <button key={m} onClick={() => { setMode(m); save(m, labels); }}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition"
                    style={{
                      background: active ? 'var(--card)' : 'transparent',
                      color: active ? 'var(--text)' : 'var(--muted)',
                      boxShadow: active ? 'var(--shadow-card)' : 'none',
                    }}>
                    {m === 'system' ? 'Auto' : m}
                  </button>
                );
              })}
            </div>
          </Row>
          <Row title="Colorblind labels" desc="A–H letters on every endpoint">
            <Toggle on={labels} label="Colorblind labels" onClick={() => { const l = !labels; setLabels(l); save(mode, l); }} />
          </Row>
          <Row title="Flow palette" desc="Okabe-Ito · colorblind-safe" last>
            <div className="flex gap-1.5">
              {OKABE_ITO.map((c) => (
                <span key={c} aria-hidden="true" style={{ width: 15, height: 15, borderRadius: 5, background: c, display: 'block' }} />
              ))}
            </div>
          </Row>
        </div>

        <div className="rounded-2xl px-4" style={card}>
          <Row title="Sound effects" desc="Draws, connects, and wins">
            <Toggle on={sound} label="Sound effects" onClick={toggleSound} />
          </Row>
          <Row title="Haptics" desc="Vibrate on connect / win" last>
            <Toggle on={haptics} label="Haptics" onClick={toggleHaptics} />
          </Row>
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
