import { describe, it, expect } from 'vitest';
import { inBounds, neighbors, key, type Coord } from './board';

describe('board helpers', () => {
  it('inBounds respects size', () => {
    expect(inBounds(0, 0, 3)).toBe(true);
    expect(inBounds(2, 2, 3)).toBe(true);
    expect(inBounds(3, 0, 3)).toBe(false);
    expect(inBounds(-1, 0, 3)).toBe(false);
  });

  it('neighbors returns 4 in the middle, 2 in a corner', () => {
    const mid = neighbors({ r: 1, c: 1 }, 3);
    expect(mid).toHaveLength(4);
    const corner = neighbors({ r: 0, c: 0 }, 3);
    expect(corner).toHaveLength(2);
  });

  it('key is stable and unique per cell', () => {
    const a: Coord = { r: 1, c: 2 };
    expect(key(a)).toBe('1,2');
    expect(key({ r: 2, c: 1 })).not.toBe(key(a));
  });
});
