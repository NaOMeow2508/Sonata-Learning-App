// Family tasks: the park treasure hunt (targets, asking in German, tap detection) and the tidy-up checklist store.
// The hunt itself is not saved (it is replayable); only the tidy-up steps are, in their own key.
import {chapter, copy as c} from '../data/content.ts';
import type {Copy} from '../data/content.ts';
import type {StorageLike} from './learningStore.ts';

export type HuntGroup = 'things' | 'bins' | 'park';
/** x, y: centre in % of the picture's width/height; r: tap radius in % of the picture's width. */
export type HuntTarget = {id: string; group: HuntGroup; x: number; y: number; r: number; de: string; label: Copy};

const lowerFirst = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);

// Positions measured on public/treasure/park.jpg (= 寻宝图.jpeg). If the picture is redrawn, measure them again.
const THINGS: Record<string, [number, number, number]> = {
  newspaper: [41.9, 56.0, 3.0], banana: [84.3, 61.6, 4.2], yogurt: [15.2, 69.0, 3.4], juice: [57.7, 73.8, 3.4], apple: [46.6, 82.4, 3.0],
  cardboard: [44.4, 45.8, 3.0], bag: [19.2, 53.5, 4.2], orange: [78.4, 50.7, 3.8], notebook: [29.4, 85.6, 4.0],
};
// The three bins stand close together, so their tap circles are small; "找到了！" and the chip list cover the rest.
const BINS: Record<string, [number, number, number]> = {paper: [82.6, 82.4, 2.7], bio: [88.1, 83.8, 2.7], yellow: [93.8, 86.1, 3.0]};

const park = (id: string, x: number, y: number, r: number, de: string, label: Copy): HuntTarget => ({id, group: 'park', x, y, r, de, label});

export const HUNT_TARGETS: readonly HuntTarget[] = [
  ...chapter.items.map((i): HuntTarget => {
    const [x, y, r] = THINGS[i.id];
    return {id: i.id, group: 'things', x, y, r, de: lowerFirst(i.label.de), label: i.label};
  }),
  ...chapter.bins.map((b): HuntTarget => {
    const [x, y, r] = BINS[b.id];
    return {id: `bin-${b.id}`, group: 'bins', x, y, r, de: `die ${b.name}`, label: b.label};
  }),
  park('squirrel', 84.4, 15.9, 3.4, 'das Eichhörnchen', c('小松鼠', 'das Eichhörnchen', {en: 'squirrel', uk: 'білка', tr: 'sincap', ru: 'белка', ar: 'سنجاب', fa: 'سنجاب'})),
  park('bridge', 68.3, 32.4, 6.5, 'die Brücke', c('小桥', 'die Brücke', {en: 'bridge', uk: 'міст', tr: 'köprü', ru: 'мостик', ar: 'جسر', fa: 'پل'})),
  park('ball', 72.1, 74.1, 2.5, 'der Ball', c('皮球', 'der Ball', {en: 'ball', uk: 'м’яч', tr: 'top', ru: 'мяч', ar: 'كرة', fa: 'توپ'})),
  park('basket', 70.8, 64.4, 3.0, 'der Picknickkorb', c('野餐篮', 'der Picknickkorb', {en: 'picnic basket', uk: 'кошик для пікніка', tr: 'piknik sepeti', ru: 'корзина для пикника', ar: 'سلة النزهة', fa: 'سبد پیک‌نیک'})),
  park('swing', 12.5, 41.0, 5.3, 'die Schaukel', c('秋千', 'die Schaukel', {en: 'swing', uk: 'гойдалка', tr: 'salıncak', ru: 'качели', ar: 'أرجوحة', fa: 'تاب'})),
];

/** "Wo ist die Zeitung?" and the answer "Hier ist die Zeitung!" */
export const askDe = (t: HuntTarget): string => `Wo ist ${t.de}?`;
export const answerDe = (t: HuntTarget): string => `Hier ist ${t.de}!`;

/** Is a tap at (px, py) — in % of the picture's width and height — on this target? Radius is measured in pixels, so it stays round on a 16:9 picture. */
export function isHit(t: HuntTarget, px: number, py: number, aspect = 16 / 9): boolean {
  const dx = px - t.x;
  const dy = (py - t.y) / aspect; // % of height -> % of width
  return Math.hypot(dx, dy) <= t.r;
}

/** The next target that is not found yet, starting after `from` and wrapping around; null when everything is found. */
export function nextOpen(found: ReadonlySet<string>, from?: string): HuntTarget | null {
  const start = from ? HUNT_TARGETS.findIndex((t) => t.id === from) : -1;
  for (let k = 1; k <= HUNT_TARGETS.length; k++) {
    const t = HUNT_TARGETS[(start + k + HUNT_TARGETS.length) % HUNT_TARGETS.length];
    if (!found.has(t.id)) return t;
  }
  return null;
}

// ---- tidy-up checklist (own key; the app progress and the learning stores are not touched)
export const FAMILY_KEY = 'kleine-welten-family-v1';
export const TIDY_STEPS = 4;
export type TidyChecks = {toys: boolean[]; clothes: boolean[]};
export const emptyTidy = (): TidyChecks => ({toys: Array(TIDY_STEPS).fill(false), clothes: Array(TIDY_STEPS).fill(false)});

const steps = (v: unknown): boolean[] => (Array.isArray(v) && v.length === TIDY_STEPS && v.every((b) => typeof b === 'boolean') ? [...v] : Array(TIDY_STEPS).fill(false));

export function parseTidy(raw: unknown): TidyChecks {
  const o = raw && typeof raw === 'object' ? (raw as {schema?: unknown; tidy?: {toys?: unknown; clothes?: unknown}}) : {};
  return o.schema === 1 && o.tidy ? {toys: steps(o.tidy.toys), clothes: steps(o.tidy.clothes)} : emptyTidy();
}

export function loadTidy(storage: StorageLike): TidyChecks {
  try {
    const raw = storage.getItem(FAMILY_KEY);
    return raw === null ? emptyTidy() : parseTidy(JSON.parse(raw));
  } catch { return emptyTidy(); }
}

/** false when the browser refused to save (the steps still work for this visit). */
export function saveTidy(storage: StorageLike, tidy: TidyChecks): boolean {
  try { storage.setItem(FAMILY_KEY, JSON.stringify({schema: 1, tidy})); return !storage.unsaved?.(FAMILY_KEY); } catch { return false; }
}
