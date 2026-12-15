// Teil 3 "Discover your world": the mother's own word book. Separate key, own validator; the Teil 2 learning store is not touched,
// and nothing here counts towards the learning record percentage (only the medal is shown next to it).
// The app checks the FORMAT of what is typed (A1 level), not whether the German is right.
import {emptyStore} from './learningStore.ts';
import type {StorageLike} from './learningStore.ts';
import {practiceRound, shuffle, shuffleOptions} from './learnActions.ts';
import type {Rng} from './learnActions.ts';
import type {QuizItem} from '../data/learning/types.ts';

export const WORLD_KEY = 'kleine-welten-world-v1';
export const WORLD_CORRUPT_KEY = 'kleine-welten-world-v1.corrupt';
export const WORLD_LIMITS = {words: 200, text: 40};
export const PRACTICE_MIN = 3; // distractors come from the other words
export const MEDAL_MIN = 5;

export const POS_LIST = ['noun', 'verb', 'adj', 'adv', 'other'] as const;
export type Pos = (typeof POS_LIST)[number];
export const ARTICLES = ['der', 'die', 'das'] as const;
export type Article = (typeof ARTICLES)[number];
export const PRONOUNS = ['ich', 'du', 'er/sie/es', 'wir', 'ihr', 'sie/Sie'] as const;

export type OwnWord = {id: string; pos: Pos; de: string; tr: string; article?: Article; plural?: string; forms?: string[]; learned: boolean};
export type WorldStore = {schema: 1; words: OwnWord[]; medal: boolean};

export const emptyWorld = (): WorldStore => ({schema: 1, words: [], medal: false});

/** German as shown on a card: nouns with their article. */
export const shown = (w: OwnWord): string => (w.pos === 'noun' && w.article ? `${w.article} ${w.de}` : w.de);

// ---- typed input -> word (format checks only)
export type WordInput = {pos: Pos; de: string; tr: string; article: Article | ''; plural: string; noPlural: boolean; forms: string[]};
export type WordError = 'de' | 'tr' | 'format' | 'nounCap' | 'article' | 'plural' | 'verbEnd' | 'forms' | 'duplicate' | 'full';

const GERMAN = /^[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß' -]*$/;
const clean = (s: string) => s.trim().replace(/\s+/g, ' ');

export function makeWord(input: WordInput, existing: readonly OwnWord[], id: string): {ok: true; word: OwnWord} | {ok: false; error: WordError} {
  const de = clean(input.de);
  const tr = clean(input.tr);
  if (existing.length >= WORLD_LIMITS.words) return {ok: false, error: 'full'};
  if (!de) return {ok: false, error: 'de'};
  if (!tr || tr.length > WORLD_LIMITS.text) return {ok: false, error: 'tr'};
  if (de.length > WORLD_LIMITS.text || !GERMAN.test(de)) return {ok: false, error: 'format'};
  const word: OwnWord = {id, pos: input.pos, de, tr, learned: false};
  if (input.pos === 'noun') {
    if (de[0] !== de[0].toUpperCase()) return {ok: false, error: 'nounCap'};
    if (!input.article) return {ok: false, error: 'article'};
    const plural = input.noPlural ? '' : clean(input.plural);
    if (!input.noPlural && (!plural || plural.length > WORLD_LIMITS.text || !GERMAN.test(plural))) return {ok: false, error: 'plural'};
    word.article = input.article;
    word.plural = plural;
  }
  if (input.pos === 'verb') {
    if (!de.endsWith('n')) return {ok: false, error: 'verbEnd'};
    const forms = input.forms.map(clean);
    if (forms.length !== PRONOUNS.length || forms.some((f) => !f || f.length > WORLD_LIMITS.text || !GERMAN.test(f))) return {ok: false, error: 'forms'};
    word.forms = forms;
  }
  if (existing.some((w) => w.pos === word.pos && w.de.toLowerCase() === de.toLowerCase())) return {ok: false, error: 'duplicate'};
  return {ok: true, word};
}

// ---- changes (return a new store)
export const addWord = (s: WorldStore, w: OwnWord): WorldStore => ({...s, words: [...s.words, w]});
export const removeWord = (s: WorldStore, id: string): WorldStore => ({...s, words: s.words.filter((w) => w.id !== id)});
export const toggleLearned = (s: WorldStore, id: string): WorldStore => ({...s, words: s.words.map((w) => (w.id === id ? {...w, learned: !w.learned} : w))});
export const allLearned = (s: WorldStore): boolean => s.words.length >= MEDAL_MIN && s.words.every((w) => w.learned);
/** The medal: enough own words, all marked "I can say it", and one practice round finished. Once earned it stays. */
export const finishPractice = (s: WorldStore): WorldStore => (s.medal || !allLearned(s) ? s : {...s, medal: true});

// ---- practice: same rules as Teil 2 (only learned words are asked, wrong ones first), questions made from the words
export function buildQuestions(words: readonly OwnWord[], rng: Rng = Math.random): QuizItem[] {
  if (words.length < PRACTICE_MIN) return [];
  const out: QuizItem[] = [];
  const add = (id: string, prompt: string, right: string, others: string[], fill: string[] = []) => {
    const distinct = [...new Set(others.filter((o) => o !== right))];
    const more = [...new Set(fill.filter((o) => o !== right && !distinct.includes(o)))];
    const options = [right, ...[...shuffle(distinct, rng), ...shuffle(more, rng)].slice(0, 3)];
    if (options.length < 3) return;
    out.push(shuffleOptions({id, targetId: id, prompt, options, answerIndex: 0}, rng));
  };
  for (const w of words.filter((x) => x.learned)) {
    // wrong answers of the same kind first, so the question is not trivial
    add(`${w.id}.tr`, `${w.tr} = ?`, shown(w), words.filter((x) => x.pos === w.pos).map(shown), words.map(shown));
    if (w.pos === 'noun' && w.article) add(`${w.id}.art`, `___ ${w.de}`, w.article, [...ARTICLES]);
    if (w.pos === 'verb' && w.forms) {
      const i = Math.floor(rng() * PRONOUNS.length);
      add(`${w.id}.conj`, `${PRONOUNS[i]} ___ (${w.de})`, w.forms[i], w.forms);
    }
  }
  return out;
}

export function worldRound(words: readonly OwnWord[], seen: Set<string>, missed: ReadonlySet<string>, rng: Rng = Math.random): QuizItem[] {
  return practiceRound(buildQuestions(words, rng), emptyStore(), seen, undefined, rng, missed);
}

// ---- storage
export type WorldLoad = {world: WorldStore; saveOk: boolean; status: 'loaded' | 'empty' | 'corrupt' | 'unreadable'};

/** Accepts only a store that satisfies everything the entry form enforces, plus unique ids; anything else counts as corrupt. */
export function parseWorld(raw: unknown): WorldStore | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  if (r.schema !== 1 || typeof r.medal !== 'boolean' || !Array.isArray(r.words) || r.words.length > WORLD_LIMITS.words) return null;
  const words: OwnWord[] = [];
  const ids = new Set<string>();
  for (const x of r.words as Record<string, unknown>[]) {
    if (typeof x !== 'object' || x === null) return null;
    if (typeof x.id !== 'string' || x.id.length > 24 || !/^[a-z0-9]+$/.test(x.id) || ids.has(x.id)) return null;
    if (!POS_LIST.includes(x.pos as Pos) || typeof x.de !== 'string' || typeof x.tr !== 'string' || typeof x.learned !== 'boolean') return null;
    // a noun's plural must be a string; only a real '' means "no plural" (a missing or odd field is corruption, not a default)
    if (x.pos === 'noun' && (!ARTICLES.includes(x.article as Article) || typeof x.plural !== 'string')) return null;
    if (x.pos === 'verb' && !(Array.isArray(x.forms) && x.forms.every((f) => typeof f === 'string'))) return null;
    const plural = typeof x.plural === 'string' ? x.plural : '';
    const made = makeWord({pos: x.pos as Pos, de: x.de, tr: x.tr, article: (x.article as Article) ?? '', plural, noPlural: plural === '', forms: Array.isArray(x.forms) ? (x.forms as string[]) : []}, words, x.id);
    if (!made.ok) return null;
    const w = made.word;
    // the typed text must already be in its cleaned form; extra or odd fields make the store corrupt
    if (w.de !== x.de || w.tr !== x.tr || (w.pos === 'noun' && w.plural !== plural)) return null;
    if (w.pos === 'verb' && !(x.forms as string[]).every((f, i) => f === w.forms![i])) return null;
    ids.add(x.id);
    words.push({...w, learned: x.learned});
  }
  return {schema: 1, words, medal: r.medal};
}

/** Like loadStore: says whether the data is safely kept. A broken or unreadable store loads as empty and keeps the warning on. */
export function loadWorld(storage: StorageLike): WorldLoad {
  let raw: string | null = null;
  try { raw = storage.getItem(WORLD_KEY); } catch { return {world: emptyWorld(), saveOk: false, status: 'unreadable'}; }
  if (raw === null) return {world: emptyWorld(), saveOk: !storage.unsaved?.(WORLD_KEY), status: 'empty'};
  let parsed: WorldStore | null = null;
  try { parsed = parseWorld(JSON.parse(raw)); } catch { parsed = null; }
  if (parsed) return {world: parsed, saveOk: !storage.unsaved?.(WORLD_KEY), status: 'loaded'};
  try { if (storage.getItem(WORLD_CORRUPT_KEY) === null) storage.setItem(WORLD_CORRUPT_KEY, raw); } catch { /* backup is best effort */ }
  return {world: emptyWorld(), saveOk: false, status: 'corrupt'};
}

export function saveWorld(storage: StorageLike, s: WorldStore): boolean {
  try {
    const text = JSON.stringify(s);
    storage.setItem(WORLD_KEY, text);
    return storage.getItem(WORLD_KEY) === text && !storage.unsaved?.(WORLD_KEY);
  } catch {
    return false;
  }
}