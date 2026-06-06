export interface Progress {
  levelStars: Record<string, number>;  // levelId → best stars
  streak: number;
  lastDailyDate: string | null;         // 'YYYY-MM-DD' (UTC)
  dailyHistory: Record<string, number>; // date → stars
  totalSolved: number;
}

export function emptyProgress(): Progress {
  return { levelStars: {}, streak: 0, lastDailyDate: null, dailyHistory: {}, totalSolved: 0 };
}

const dateStr = (d: Date): string => d.toISOString().slice(0, 10);
const dayDiff = (a: string, b: string): number => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);

export function recordLevel(p: Progress, levelId: string, stars: number): Progress {
  const isNew = !(levelId in p.levelStars);
  const best = Math.max(p.levelStars[levelId] ?? 0, stars);
  return {
    ...p,
    levelStars: { ...p.levelStars, [levelId]: best },
    totalSolved: p.totalSolved + (isNew ? 1 : 0),
  };
}

export function recordDaily(p: Progress, date: Date, stars: number): Progress {
  const today = dateStr(date);
  if (p.lastDailyDate === today) {
    return { ...p, dailyHistory: { ...p.dailyHistory, [today]: Math.max(p.dailyHistory[today] ?? 0, stars) } };
  }
  const streak = p.lastDailyDate && dayDiff(p.lastDailyDate, today) === 1 ? p.streak + 1 : 1;
  return {
    ...p,
    streak,
    lastDailyDate: today,
    dailyHistory: { ...p.dailyHistory, [today]: stars },
    totalSolved: p.totalSolved + 1,
  };
}
