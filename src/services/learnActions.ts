// Pure state changes for the Teil 1 learning screens. Each function edits a draft store (see updateStore) and returns nothing.
import {LIMITS} from './learningStore.ts';
import type {LearningStore} from './learningStore.ts';
import {dueQueue, enterReview, nextReviewState, normalizeEntry} from './review.ts';
import type {QuizItem, Source} from '../data/learning/types.ts';

export const SESSION_SIZE = 10;

/**
 * One answered quiz question.
 * practice: first answer puts the target into the review queue (level 1, due tomorrow); the schedule is not moved again.
 * review: moves the target along the Leitner levels (spec §4A.4).
 * Only passive targets reach this function, so active self-checks never touch review or wrong counts.
 */
export function applyAnswer(draft: LearningStore, today: string, targetId: string, correct: boolean, mode: 'practice' | 'review'): void {
  const existing = draft.review[targetId];
  if (mode === 'review') draft.review[targetId] = nextReviewState(normalizeEntry(existing ?? enterReview(today), today).entry, correct, today);
  else if (!existing) draft.review[targetId] = enterReview(today);

  draft.progress.answered = Math.min(LIMITS.answers, draft.progress.answered + 1);
  if (correct) draft.progress.correct = Math.min(draft.progress.answered, draft.progress.correct + 1);

  const prev = draft.targets[targetId]?.stage ?? 'new';
  draft.targets[targetId] = {stage: correct && prev === 'new' ? 'recognized' : prev, updatedAt: today};
  if (!correct) {
    const count = Math.min(LIMITS.wrongCount, (draft.wrong[targetId]?.count ?? 0) + 1);
    draft.wrong[targetId] = {count, lastAt: today};
  }
}

/** The finished lesson (micro) or situation practice (scenario) counts once for the learning record. */
export function markDone(draft: LearningStore, what: 'micro' | 'scenario'): void {
  draft.progress[what] = true;
}

export function toggleFavorite(draft: LearningStore, refId: string): void {
  const i = draft.favorites.indexOf(refId);
  if (i >= 0) draft.favorites.splice(i, 1);
  else draft.favorites.push(refId);
}

/** "I can say it" self-check: marks the active target usable, or clears it. Never enters review or wrong counts. */
export function toggleActive(draft: LearningStore, today: string, refId: string): void {
  const id = `${refId}:active`;
  if (draft.targets[id]) delete draft.targets[id];
  else draft.targets[id] = {stage: 'usable', updatedAt: today};
}

/** A word or phrase is "learned" once the mother tapped "I can say it" on its card. */
export const isLearned = (store: LearningStore, refId: string): boolean => !!store.targets[`${refId}:active`];

/** Practice only asks about learned words (the quiz target is `<ref>:passive`). */
export const learnedQuizzes = (quizzes: readonly QuizItem[], store: LearningStore): QuizItem[] => quizzes.filter((q) => isLearned(store, q.targetId.replace(/:passive$/, '')));

export type Rng = () => number;
const cmp = (x: string, y: string) => (x < y ? -1 : x > y ? 1 : 0);

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Same question with its options in a new order; answerIndex follows the right option. */
export function shuffleOptions<T extends {options: string[]; answerIndex: number}>(q: T, rng: Rng = Math.random): T {
  const order = shuffle(q.options.map((_, i) => i), rng);
  return {...q, options: order.map((i) => q.options[i]), answerIndex: order.indexOf(q.answerIndex)};
}

/**
 * Next practice round. Targets not yet in `seen` come first (the caller adds every shown target to it), so repeated rounds
 * cover everything in ceil(n/size) rounds even when the same questions keep being answered wrong; seen targets only fill
 * what is left. Within a pool, targets still new come first in content order, then at most half of the open slots go to
 * targets answered wrong before (most wrong first), the rest are random, so history can never fill a whole round.
 */
export function practiceItems(quizzes: readonly QuizItem[], store: LearningStore, size: number = SESSION_SIZE, rng: Rng = Math.random, seen: ReadonlySet<string> = new Set()): QuizItem[] {
  const isNew = (q: QuizItem) => (store.targets[q.targetId]?.stage ?? 'new') === 'new';
  const fill = (picked: QuizItem[], pool: QuizItem[]) => {
    const n = size - picked.length;
    if (n <= 0) return;
    const fresh = pool.filter(isNew).slice(0, n);
    const rest = pool.filter((q) => !fresh.includes(q));
    const weak = rest.filter((q) => store.wrong[q.targetId]).sort((a, b) => store.wrong[b.targetId].count - store.wrong[a.targetId].count || cmp(a.id, b.id)).slice(0, Math.ceil((n - fresh.length) / 2));
    picked.push(...[...fresh, ...weak, ...shuffle(rest.filter((q) => !weak.includes(q)), rng)].slice(0, n));
  };
  const picked: QuizItem[] = [];
  fill(picked, quizzes.filter((q) => !seen.has(q.targetId)));
  fill(picked, quizzes.filter((q) => seen.has(q.targetId)));
  return picked.map((q) => shuffleOptions(q, rng));
}
/**
 * One practice round with cycle handling. `seen` is the caller's memory of what was shown this visit: the round is added to it,
 * and once every quiz of this scope has been shown, the scope's entries are dropped so a new cycle starts. Every cycle covers
 * the whole scope in ceil(n/size) rounds, whatever was answered.
 */
export function practiceRound(quizzes: readonly QuizItem[], store: LearningStore, seen: Set<string>, size: number = SESSION_SIZE, rng: Rng = Math.random, missed: ReadonlySet<string> = new Set()): QuizItem[] {
  if (quizzes.length && quizzes.every((q) => seen.has(q.targetId))) quizzes.forEach((q) => seen.delete(q.targetId));
  // Questions answered wrong in the last rounds (and not yet answered right) are asked first; the rest of the round is filled as usual.
  const first = shuffle(quizzes.filter((q) => missed.has(q.targetId)), rng).slice(0, size).map((q) => shuffleOptions(q, rng));
  const rest = practiceItems(quizzes.filter((q) => !first.some((f) => f.id === q.id)), store, size - first.length, rng, seen);
  const round = [...first, ...rest];
  round.forEach((q) => seen.add(q.targetId));
  return round;
}
/** Due review items as quiz items, in dueQueue order, options shuffled. */
export function reviewItems(quizzes: readonly QuizItem[], store: LearningStore, today: string, rng: Rng = Math.random): QuizItem[] {
  const byTarget = new Map(quizzes.map((q) => [q.targetId, q]));
  return dueQueue(store.review, today).flatMap((id) => byTarget.get(id) ?? []).map((q) => shuffleOptions(q, rng));
}

// Example line for a card: the hand-picked one, else the shortest complete-looking line (not a fragment, not a bare one- or two-word reply).
const WEAK_START = /^(als|wenn|welche|und|aber|oder|dann|ja|nein)\b/i;
export function pickExample(sourceIds: readonly string[], byId: ReadonlyMap<string, Source>, preferred?: string): Source | undefined {
  if (preferred) return byId.get(preferred);
  const score = (s: Source) => s.text.length + (WEAK_START.test(s.text) ? 100 : 0) + (/…/.test(s.text) ? 60 : 0) + (s.text.split(/\s+/).length < 3 ? 40 : 0);
  return sourceIds.flatMap((id) => byId.get(id) ?? []).sort((a, b) => score(a) - score(b) || cmp(a.id, b.id))[0];
}