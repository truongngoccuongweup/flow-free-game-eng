import { describe, it, expect, vi } from 'vitest';
import { soundEnabled } from './sound';

describe('soundEnabled', () => {
  it('defaults to true when unset', () => {
    vi.stubGlobal('localStorage', { getItem: () => null });
    expect(soundEnabled()).toBe(true);
  });
  it('is false when set to off', () => {
    vi.stubGlobal('localStorage', { getItem: (k: string) => (k === 'flow-daily:sound' ? 'off' : null) });
    expect(soundEnabled()).toBe(false);
  });
});
