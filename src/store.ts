import type { Progress, SrsCard, Rank } from "./types";

const KEY = "ascend-progress-v1";

export const RANKS: Rank[] = [
  { name: "Junior I", minXp: 0 },
  { name: "Junior II", minXp: 300 },
  { name: "Mid I", minXp: 900 },
  { name: "Mid II", minXp: 1700 },
  { name: "Senior I", minXp: 2700 },
  { name: "Senior II", minXp: 3900 },
  { name: "Staff", minXp: 5200 },
  { name: "Principal", minXp: 6800 }
];

/** Leitner intervals in days for boxes 1..5 */
const INTERVALS = [1, 3, 7, 14, 30];

const DAY = 24 * 60 * 60 * 1000;

export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function defaultProgress(): Progress {
  return {
    xp: 0,
    completed: {},
    streak: { count: 0, lastDay: "" },
    srs: {},
    firstTryRight: 0,
    firstTryWrong: 0
  };
}

export function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultProgress();
    return { ...defaultProgress(), ...(JSON.parse(raw) as Progress) };
  } catch {
    return defaultProgress();
  }
}

export function save(p: Progress): void {
  localStorage.setItem(KEY, JSON.stringify(p));
}

export function rankFor(xp: number): { rank: Rank; next: Rank | null; pct: number } {
  let rank = RANKS[0];
  let next: Rank | null = null;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) {
      rank = RANKS[i];
      next = RANKS[i + 1] ?? null;
    }
  }
  const pct = next
    ? Math.min(100, Math.round(((xp - rank.minXp) / (next.minXp - rank.minXp)) * 100))
    : 100;
  return { rank, next, pct };
}

export function touchStreak(p: Progress): Progress {
  const t = today();
  if (p.streak.lastDay === t) return p;
  const yesterday = new Date(Date.now() - DAY).toISOString().slice(0, 10);
  const count = p.streak.lastDay === yesterday ? p.streak.count + 1 : 1;
  return { ...p, streak: { count, lastDay: t } };
}

export function completeLesson(p: Progress, lessonId: string, xp: number): Progress {
  if (p.completed[lessonId]) return p;
  const next = touchStreak({
    ...p,
    xp: p.xp + xp,
    completed: { ...p.completed, [lessonId]: new Date().toISOString() }
  });
  return next;
}

/** register quiz result during a lesson; wrong answers become due-tomorrow cards */
export function recordQuizResult(
  p: Progress,
  lessonId: string,
  quizIndex: number,
  firstTryCorrect: boolean
): Progress {
  const id = `${lessonId}::${quizIndex}`;
  const srs = { ...p.srs };
  const existing = srs[id];
  const card: SrsCard = existing ?? {
    id,
    lessonId,
    quizIndex,
    box: 1,
    due: Date.now() + DAY
  };
  const box = firstTryCorrect ? Math.min(5, card.box + 1) : 1;
  srs[id] = { ...card, box, due: Date.now() + INTERVALS[box - 1] * DAY };
  return {
    ...p,
    srs,
    firstTryRight: p.firstTryRight + (firstTryCorrect ? 1 : 0),
    firstTryWrong: p.firstTryWrong + (firstTryCorrect ? 0 : 1),
    xp: p.xp + (firstTryCorrect ? 5 : 0)
  };
}

/** review outcome for a due card */
export function reviewCard(p: Progress, cardId: string, correct: boolean): Progress {
  const card = p.srs[cardId];
  if (!card) return p;
  const box = correct ? Math.min(5, card.box + 1) : 1;
  const next: Progress = {
    ...p,
    srs: {
      ...p.srs,
      [cardId]: { ...card, box, due: Date.now() + INTERVALS[box - 1] * DAY }
    },
    xp: p.xp + (correct ? 5 : 0)
  };
  return touchStreak(next);
}

export function dueCards(p: Progress): SrsCard[] {
  const now = Date.now();
  return Object.values(p.srs)
    .filter((c) => c.due <= now)
    .sort((a, b) => a.due - b.due);
}

export function resetAll(): Progress {
  const p = defaultProgress();
  save(p);
  return p;
}
