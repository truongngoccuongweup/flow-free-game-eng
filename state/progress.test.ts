import { describe, it, expect } from 'vitest';
import { emptyProgress, recordLevel, recordDaily } from './progress';

describe('progress', () => {
  it('records best stars per level and counts new solves once', () => {
    let p = emptyProgress();
    p = recordLevel(p, 'c1-l1', 2);
    p = recordLevel(p, 'c1-l1', 3); // improved
    p = recordLevel(p, 'c1-l1', 1); // worse, ignored
    expect(p.levelStars['c1-l1']).toBe(3);
    expect(p.totalSolved).toBe(1);
  });

  it('starts a streak at 1 on the first daily', () => {
    const p = recordDaily(emptyProgress(), new Date(Date.UTC(2026, 0, 1)), 3);
    expect(p.streak).toBe(1);
    expect(p.lastDailyDate).toBe('2026-01-01');
  });

  it('increments the streak on a consecutive day', () => {
    let p = recordDaily(emptyProgress(), new Date(Date.UTC(2026, 0, 1)), 3);
    p = recordDaily(p, new Date(Date.UTC(2026, 0, 2)), 2);
    expect(p.streak).toBe(2);
  });

  it('resets the streak after a missed day', () => {
    let p = recordDaily(emptyProgress(), new Date(Date.UTC(2026, 0, 1)), 3);
    p = recordDaily(p, new Date(Date.UTC(2026, 0, 3)), 2); // skipped the 2nd
    expect(p.streak).toBe(1);
  });

  it('playing the same day twice keeps the streak and best stars', () => {
    let p = recordDaily(emptyProgress(), new Date(Date.UTC(2026, 0, 1)), 1);
    p = recordDaily(p, new Date(Date.UTC(2026, 0, 1)), 3);
    expect(p.streak).toBe(1);
    expect(p.dailyHistory['2026-01-01']).toBe(3);
  });
});
