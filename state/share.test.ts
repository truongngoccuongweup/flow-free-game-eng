import { describe, it, expect } from 'vitest';
import { buildShareText } from './share';

describe('buildShareText', () => {
  it('formats a spoiler-free daily result', () => {
    const text = buildShareText({ dayNumber: 128, timeSec: 102, stars: 3, colors: 5, hintUsed: false });
    expect(text).toContain('Flow Daily #128');
    expect(text).toContain('⭐⭐⭐');
    expect(text).toContain('1:42');
    expect(text).toContain('🟧🟦🟩🟨🟪');
  });
  it('notes when a hint was used', () => {
    const text = buildShareText({ dayNumber: 5, timeSec: 60, stars: 1, colors: 3, hintUsed: true });
    expect(text).toContain('💡');
  });
});
