import { describe, it, expect, vi } from 'vitest';
import { vibrate } from './juice';

describe('vibrate', () => {
  it('calls navigator.vibrate when available and not reduced-motion', () => {
    const spy = vi.fn();
    vi.stubGlobal('navigator', { vibrate: spy });
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    vibrate('connect');
    expect(spy).toHaveBeenCalled();
  });

  it('is a no-op when reduced motion is requested', () => {
    const spy = vi.fn();
    vi.stubGlobal('navigator', { vibrate: spy });
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    vibrate('connect');
    expect(spy).not.toHaveBeenCalled();
  });
});
