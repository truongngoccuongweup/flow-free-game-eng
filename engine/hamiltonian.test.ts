import { describe, it, expect } from 'vitest';
import { randomHamiltonianPath } from './hamiltonian';
import { adjacent, key } from './board';
import { mulberry32 } from './rng';

describe('randomHamiltonianPath', () => {
  it('visits every cell exactly once with adjacent steps (5x5)', () => {
    const path = randomHamiltonianPath(5, mulberry32(123));
    expect(path).not.toBeNull();
    const p = path!;
    expect(p).toHaveLength(25);
    const seen = new Set(p.map(key));
    expect(seen.size).toBe(25);
    for (let i = 1; i < p.length; i++) expect(adjacent(p[i - 1], p[i])).toBe(true);
  });

  it('is deterministic for a fixed seed', () => {
    const a = randomHamiltonianPath(4, mulberry32(5));
    const b = randomHamiltonianPath(4, mulberry32(5));
    expect(a).toEqual(b);
  });

  it('finds a valid path on an 8x8 board within budget', () => {
    const p = randomHamiltonianPath(8, mulberry32(1));
    expect(p).not.toBeNull();
    expect(p!).toHaveLength(64);
    const seen = new Set(p!.map(key));
    expect(seen.size).toBe(64);
    for (let i = 1; i < p!.length; i++) expect(adjacent(p![i - 1], p![i])).toBe(true);
  });
});
