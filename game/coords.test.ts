import { describe, it, expect } from 'vitest';
import { cellAt, cellCenter, type BoardLayout } from './coords';

const layout: BoardLayout = { size: 5, cell: 40, pad: 10 }; // 5×5, 40px cells, 10px pad

describe('coords', () => {
  it('maps a pixel inside a cell to that cell', () => {
    expect(cellAt(15, 15, layout)).toEqual({ r: 0, c: 0 });
    expect(cellAt(55, 95, layout)).toEqual({ r: 2, c: 1 });
  });
  it('returns null outside the board', () => {
    expect(cellAt(5, 5, layout)).toBeNull();   // in the padding
    expect(cellAt(999, 5, layout)).toBeNull(); // far right
  });
  it('cellCenter is the pixel midpoint of a cell', () => {
    expect(cellCenter({ r: 0, c: 0 }, layout)).toEqual({ x: 30, y: 30 });
    expect(cellCenter({ r: 1, c: 2 }, layout)).toEqual({ x: 110, y: 70 });
  });
});
