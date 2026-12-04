// Spaced review as pure functions (spec v0.3 §4A.4, PO-1 approved 2026-12-03).
// Dates are device-local calendar dates (YYYY-MM-DD). Arithmetic uses calendar components, so DST does not matter.

// Intervals are the wait before reviewing at each level. Adjustable here; not persisted.
export const REVIEW_CONFIG = {intervalsDays: [1, 3, 7, 14, 30] as const, maxPerSession: 10};

export type ReviewLevel = 1 | 2 | 3 | 4 | 5 | 'mastered';
export type ReviewEntry = {level: ReviewLevel; due: string | null};

const pad = (n: number) => String(n).padStart(2, '0');

export function isValidYmd(s: unknown): s is string {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/** Device-local calendar date of `now`. */
export function localToday(now: Date): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Adds calendar days to a YYYY-MM-DD string; independent of time zone and DST. */
export function addDays(ymd: string, n: number): string {
  if (!isValidYmd(ymd)) throw new RangeError(`invalid date: ${ymd}`);
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

const intervalFor = (level: 1 | 2 | 3 | 4 | 5) => REVIEW_CONFIG.intervalsDays[level - 1];

/** Entry state for a new item, or an item the user adds back manually. */
export function enterReview(today: string): ReviewEntry {
  return {level: 1, due: addDays(today, intervalFor(1))};
}

/** Answer transition. Mastered items are not in the queue and are returned unchanged. */
export function nextReviewState(entry: ReviewEntry, correct: boolean, today: string): ReviewEntry {
  if (entry.level === 'mastered') return entry;
  const L = entry.level;
  if (correct) {
    if (L === 5) return {level: 'mastered', due: null};
    const next = (L + 1) as 2 | 3 | 4 | 5;
    return {level: next, due: addDays(today, intervalFor(next))};
  }
  const down = Math.max(1, L - 1) as 1 | 2 | 3 | 4 | 5;
  return {level: down, due: addDays(today, intervalFor(down))};
}

/**
 * Invalid due dates are treated as due today and reset to level 1 (spec §4A.4 / §4.5).
 * Returns the normalized entry and whether a diagnostic should be recorded.
 */
export function normalizeEntry(entry: ReviewEntry, today: string): {entry: ReviewEntry; repaired: boolean} {
  if (entry.level === 'mastered') return {entry, repaired: false};
  if (isValidYmd(entry.due)) return {entry, repaired: false};
  return {entry: {level: 1, due: today}, repaired: true};
}

/** Due items, oldest first, then lowest level, then id. Capped per session; the rest stay due. */
export function dueQueue(
  review: Record<string, ReviewEntry>,
  today: string,
  cap: number = REVIEW_CONFIG.maxPerSession,
): string[] {
  const due: {id: string; due: string; level: number}[] = [];
  for (const id of Object.keys(review)) {
    const {entry} = normalizeEntry(review[id], today);
    if (entry.level === 'mastered' || entry.due === null) continue;
    if (entry.due <= today) due.push({id, due: entry.due, level: entry.level});
  }
  // Plain code-unit comparison keeps the order independent of locale.
  const cmp = (x: string, y: string) => (x < y ? -1 : x > y ? 1 : 0);
  due.sort((a, b) => cmp(a.due, b.due) || a.level - b.level || cmp(a.id, b.id));
  return due.slice(0, cap).map((d) => d.id);
}
