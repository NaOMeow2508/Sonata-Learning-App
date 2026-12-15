// Learning store v2: separate key, own validator, atomic save with read-back verification (spec §4.6, §4A.3).
// The v1 progress key is only read here (to mark the migration); it is never written by this module.
import {isValidYmd, localToday} from './review.ts';
import type {ReviewEntry} from './review.ts';

export const STORE_KEY = 'kleine-welten-learning-v2';
export const CORRUPT_KEY = 'kleine-welten-learning-v2.corrupt';
export const V1_KEY = 'kleine-welten-v1';
export const LIMITS = {entries: 1000, favorites: 500, idLength: 64, wrongCount: 999, answers: 1_000_000, rawEntries: 5000};

export type Stage = 'new' | 'recognized' | 'usable';
export type LearningStore = {
  schema: 2;
  migration: null | {from: 'v1'; at: string; result: 'empty' | 'ok'};
  targets: Record<string, {stage: Stage; updatedAt: string}>;
  favorites: string[];
  review: Record<string, ReviewEntry>;
  wrong: Record<string, {count: number; lastAt: string}>;
  /** Quiz answers (practice and review) and the finished lesson / situation, for the combined learning record. */
  progress: Progress;
};
export type Progress = {answered: number; correct: number; micro: boolean; scenario: boolean};

export type StorageLike = {getItem(key: string): string | null; setItem(key: string, value: string): void; /** true while a change (of `key`, or of any key when omitted) exists only in memory */ unsaved?(key?: string): boolean};

export type LoadResult = {
  store: LearningStore;
  /** Outcome of the last write attempted by this call. True when no write was needed. */
  saveOk: boolean;
  /** Set when the backup of corrupt data could not be written; the parser still returns an empty store. */
  backupOk: boolean;
  status: 'empty' | 'loaded' | 'corrupt';
  diagnostics: string[];
};

const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);
const ID_RE = /^[a-z0-9.:-]+$/;
const STAGES: readonly Stage[] = ['new', 'recognized', 'usable'];
const TOP_KEYS = ['schema', 'migration', 'targets', 'favorites', 'review', 'wrong', 'progress'];

export function emptyStore(): LearningStore {
  return {schema: 2, migration: null, targets: Object.create(null), favorites: [], review: Object.create(null), wrong: Object.create(null), progress: {answered: 0, correct: 0, micro: false, scenario: false}};
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

function validId(k: string): boolean {
  return k.length <= LIMITS.idLength && ID_RE.test(k) && !FORBIDDEN.has(k);
}

function checkKeys(obj: Record<string, unknown>): boolean {
  return Object.keys(obj).every((k) => !FORBIDDEN.has(k));
}

/**
 * Field-level validation. Corrupt shape returns ok:false (caller backs up and resets).
 * Invalid due dates are repaired (due today, level 1) and reported in `repairs`.
 */
export function validateStore(raw: unknown, today: string): {ok: true; store: LearningStore; repairs: number} | {ok: false; reason: string} {
  if (!isObj(raw)) return {ok: false, reason: 'not an object'};
  if (!Object.keys(raw).every((k) => TOP_KEYS.includes(k))) return {ok: false, reason: 'unknown top-level field'};
  if (raw.schema !== 2) return {ok: false, reason: 'unsupported schema'};
  const store = emptyStore();
  let repairs = 0;

  if (raw.migration !== null && raw.migration !== undefined) {
    const m = raw.migration as Record<string, unknown>;
    if (!isObj(m) || m.from !== 'v1' || !isValidYmd(m.at) || (m.result !== 'empty' && m.result !== 'ok')) return {ok: false, reason: 'bad migration'};
    store.migration = {from: 'v1', at: m.at as string, result: m.result};
  }

  if (!isObj(raw.targets) || !checkKeys(raw.targets)) return {ok: false, reason: 'bad targets'};
  const tEntries = Object.entries(raw.targets);
  if (tEntries.length > LIMITS.rawEntries) return {ok: false, reason: 'too many targets'};
  for (const [k, v] of tEntries) {
    if (!validId(k) || !isObj(v) || !STAGES.includes(v.stage as Stage) || !isValidYmd(v.updatedAt)) return {ok: false, reason: `bad target ${k}`};
    store.targets[k] = {stage: v.stage as Stage, updatedAt: v.updatedAt as string};
  }

  if (!Array.isArray(raw.favorites) || raw.favorites.length > LIMITS.favorites) return {ok: false, reason: 'bad favorites'};
  for (const f of raw.favorites) {
    if (typeof f !== 'string' || !validId(f)) return {ok: false, reason: 'bad favorite id'};
  }
  store.favorites = [...raw.favorites] as string[];

  if (!isObj(raw.review) || !checkKeys(raw.review)) return {ok: false, reason: 'bad review'};
  for (const [k, v] of Object.entries(raw.review)) {
    if (!validId(k) || !isObj(v)) return {ok: false, reason: `bad review ${k}`};
    const lvl = v.level;
    if (lvl === 'mastered') {
      if (v.due !== null) return {ok: false, reason: `mastered ${k} must have due null`};
      store.review[k] = {level: 'mastered', due: null};
      continue;
    }
    if (!(lvl === 1 || lvl === 2 || lvl === 3 || lvl === 4 || lvl === 5)) return {ok: false, reason: `bad level ${k}`};
    if (isValidYmd(v.due)) {
      store.review[k] = {level: lvl, due: v.due};
    } else {
      store.review[k] = {level: 1, due: today};
      repairs++;
    }
  }

  if (!isObj(raw.wrong) || !checkKeys(raw.wrong)) return {ok: false, reason: 'bad wrong'};
  for (const [k, v] of Object.entries(raw.wrong)) {
    if (!validId(k) || !isObj(v) || !Number.isInteger(v.count) || (v.count as number) < 0 || (v.count as number) > LIMITS.wrongCount || !isValidYmd(v.lastAt)) {
      return {ok: false, reason: `bad wrong ${k}`};
    }
    store.wrong[k] = {count: v.count as number, lastAt: v.lastAt as string};
  }

  if (raw.progress !== undefined) {
    const g = raw.progress;
    const count = (v: unknown) => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= LIMITS.answers;
    if (!isObj(g) || !count(g.answered) || !count(g.correct) || (g.correct as number) > (g.answered as number) || typeof g.micro !== 'boolean' || typeof g.scenario !== 'boolean') return {ok: false, reason: 'bad progress'};
    store.progress = {answered: g.answered as number, correct: g.correct as number, micro: g.micro, scenario: g.scenario};
  }

  return {ok: true, store, repairs};
}

/**
 * Keeps at most LIMITS.entries targets. Eviction order: oldest updatedAt, then id. Review and wrong entries of
 * evicted targets are removed with them. Returns the evicted ids (diagnostic).
 */
export function capEntries(store: LearningStore): string[] {
  const ids = Object.keys(store.targets);
  if (ids.length <= LIMITS.entries) return [];
  const cmp = (x: string, y: string) => (x < y ? -1 : x > y ? 1 : 0);
  ids.sort((a, b) => cmp(store.targets[a].updatedAt, store.targets[b].updatedAt) || cmp(a, b));
  const evicted = ids.slice(0, ids.length - LIMITS.entries);
  for (const id of evicted) {
    delete store.targets[id];
    delete store.review[id];
    delete store.wrong[id];
  }
  store.favorites = store.favorites.filter((f) => !evicted.includes(f));
  return evicted;
}

/** Writes, then reads back and compares. A failed read-back counts as a failed save. */
export function saveStore(storage: StorageLike, store: LearningStore): boolean {
  try {
    const s = JSON.stringify(store);
    storage.setItem(STORE_KEY, s);
    return storage.getItem(STORE_KEY) === s && !storage.unsaved?.(STORE_KEY);
  } catch {
    return false;
  }
}

/**
 * Reads the latest v2 store. Missing store: migrates (read-only from v1) into an empty store with a migration marker.
 * Corrupt store: backs up the raw string once (keeps the first backup) and returns an empty store.
 */
export function loadStore(storage: StorageLike, now: Date): LoadResult {
  const today = localToday(now);
  const diagnostics: string[] = [];
  let raw: string | null = null;
  let readOk = true;
  try {
    raw = storage.getItem(STORE_KEY);
  } catch {
    readOk = false;
  }
  if (!readOk) return {store: emptyStore(), saveOk: false, backupOk: true, status: 'empty', diagnostics: ['storage unreadable']};

  if (raw === null) {
    // MVP: v1 holds no vocabulary data, so the migration result is empty. v1 is never written here.
    const store = emptyStore();
    store.migration = {from: 'v1', at: today, result: 'empty'};
    return {store, saveOk: saveStore(storage, store), backupOk: true, status: 'empty', diagnostics};
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = undefined;
  }
  const v = validateStore(parsed, today);
  if (v.ok) {
    if (v.repairs > 0) diagnostics.push(`repaired ${v.repairs} invalid due date(s)`);
    const evicted = capEntries(v.store);
    if (evicted.length) diagnostics.push(`evicted ${evicted.length} oldest target(s)`);
    return {store: v.store, saveOk: !storage.unsaved?.(STORE_KEY), backupOk: true, status: 'loaded', diagnostics};
  }

  // Corrupt: keep the raw text once, return an empty store. No retry loop.
  let backupOk = true;
  try {
    if (storage.getItem(CORRUPT_KEY) === null) storage.setItem(CORRUPT_KEY, raw);
  } catch {
    backupOk = false;
  }
  diagnostics.push(`corrupt store: ${v.ok ? '' : v.reason}`);
  return {store: emptyStore(), saveOk: false, backupOk, status: 'corrupt', diagnostics};
}

/** Read latest, apply `fn` to a copy, cap, validate by saving. The caller keeps the returned store in memory. */
export function updateStore(storage: StorageLike, now: Date, fn: (draft: LearningStore, today: string) => void): LoadResult {
  const base = loadStore(storage, now);
  const today = localToday(now);
  const draft: LearningStore = {
    schema: 2,
    migration: base.store.migration,
    targets: {...base.store.targets},
    favorites: [...base.store.favorites],
    review: {...base.store.review},
    wrong: {...base.store.wrong},
    progress: {...base.store.progress},
  };
  fn(draft, today);
  const evicted = capEntries(draft);
  const saveOk = saveStore(storage, draft);
  return {
    store: draft,
    saveOk,
    backupOk: base.backupOk,
    status: base.status,
    diagnostics: [...base.diagnostics, ...(evicted.length ? [`evicted ${evicted.length} oldest target(s)`] : [])],
  };
}

/**
 * Storage that keeps what was not saved for sure. A value stays in memory (and is read back from there) until a write
 * succeeded AND reading it back gives the same text; so a throwing setItem, an unreadable store or a stale read-back all keep
 * the visit's actions. `unsaved()` stays true meanwhile, so a page opened again still warns. The write is retried on every save.
 */
export function holdingStorage(base: StorageLike): StorageLike {
  const held = new Map<string, string>();
  return {
    getItem: (k) => (held.has(k) ? held.get(k)! : base.getItem(k)),
    unsaved: (k) => (k === undefined ? held.size > 0 : held.has(k)), // per key, so one book's failed write never marks another saved/unsaved
    setItem(k, v) {
      try {
        base.setItem(k, v);
      } catch (e) {
        held.set(k, v);
        throw e;
      }
      let same = false;
      try {
        same = base.getItem(k) === v;
      } catch {
        same = false;
      }
      if (same) held.delete(k);
      else held.set(k, v);
    },
  };
}