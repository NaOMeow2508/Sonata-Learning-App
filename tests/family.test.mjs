import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, statSync} from 'node:fs';
import {chapter} from '../src/data/content.ts';
import {FT, TIDY} from '../src/data/familyText.ts';
import {FAMILY_KEY, HUNT_TARGETS, TIDY_STEPS, answerDe, askDe, emptyTidy, isHit, loadTidy, nextOpen, parseTidy, saveTidy} from '../src/services/familyTasks.ts';

const LANGS = ['zh', 'de', 'en', 'uk', 'tr', 'ru', 'ar', 'fa'];
const file = (p) => new URL(`../${p}`, import.meta.url);
const memory = () => { const m = new Map(); return {getItem: (k) => m.get(k) ?? null, setItem: (k, v) => { m.set(k, v); }, m}; };
const png = (p) => { const b = readFileSync(file(p)); return {sig: b.subarray(0, 8).toString('hex'), w: b.readUInt32BE(16), h: b.readUInt32BE(20)}; };
const jpeg = (p) => { const b = readFileSync(file(p)); let i = 2; while (i < b.length) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1]; if (m >= 0xc0 && m <= 0xc3) return {w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5)}; i += 2 + b.readUInt16BE(i + 2); } return null; };

test('hunt: one target for each of the 9 items and 3 bins, plus 5 park words; ids unique; positions inside the picture', () => {
  assert.equal(HUNT_TARGETS.length, 17);
  assert.equal(new Set(HUNT_TARGETS.map((t) => t.id)).size, 17);
  for (const i of chapter.items) assert.ok(HUNT_TARGETS.some((t) => t.id === i.id && t.group === 'things'), i.id);
  for (const b of chapter.bins) assert.ok(HUNT_TARGETS.some((t) => t.id === `bin-${b.id}` && t.group === 'bins'), b.id);
  assert.equal(HUNT_TARGETS.filter((t) => t.group === 'park').length, 5);
  for (const t of HUNT_TARGETS) {
    assert.ok(t.x > 0 && t.x < 100 && t.y > 0 && t.y < 100 && t.r > 1 && t.r < 12, t.id);
    for (const l of LANGS) assert.ok(t.label[l], `${t.id} ${l}`);
  }
});

test('hunt: asking and answering in German uses the article of the word', () => {
  const by = Object.fromEntries(HUNT_TARGETS.map((t) => [t.id, t]));
  assert.equal(askDe(by.newspaper), 'Wo ist die Zeitung?');
  assert.equal(askDe(by.yogurt), 'Wo ist der leere Joghurtbecher?');
  assert.equal(answerDe(by.notebook), 'Hier ist das alte Heft!');
  assert.equal(askDe(by['bin-paper']), 'Wo ist die Papiertonne?');
  assert.equal(askDe(by['bin-bio']), 'Wo ist die Biogut-Tonne?');
  assert.equal(askDe(by['bin-yellow']), 'Wo ist die Wertstofftonne?');
  assert.equal(askDe(by.squirrel), 'Wo ist das Eichhörnchen?');
  for (const t of HUNT_TARGETS) assert.match(t.de, /^(der|die|das) /, t.id);
});

test('hunt: a tap is a hit inside the round tap area (round in pixels on a 16:9 picture), a miss outside, and no two targets sit inside each other', () => {
  const t = HUNT_TARGETS.find((x) => x.id === 'apple');
  assert.ok(isHit(t, t.x, t.y));
  assert.ok(isHit(t, t.x + t.r * 0.9, t.y));
  assert.ok(!isHit(t, t.x + t.r * 1.1, t.y));
  const aspect = 16 / 9;
  assert.ok(isHit(t, t.x, t.y + t.r * aspect * 0.9));
  assert.ok(!isHit(t, t.x, t.y + t.r * aspect * 1.1));
  for (const a of HUNT_TARGETS) for (const b of HUNT_TARGETS) if (a !== b) assert.ok(!isHit(a, b.x, b.y), `${b.id} lies inside ${a.id}`);
});

test('hunt: no two tap circles touch (distance in picture-width % is larger than both radii added up)', () => {
  const aspect = 16 / 9;
  for (let i = 0; i < HUNT_TARGETS.length; i++) for (let j = i + 1; j < HUNT_TARGETS.length; j++) {
    const a = HUNT_TARGETS[i], b = HUNT_TARGETS[j];
    const d = Math.hypot(a.x - b.x, (a.y - b.y) / aspect);
    assert.ok(d > a.r + b.r, `${a.id} and ${b.id} overlap: ${d.toFixed(2)} <= ${(a.r + b.r).toFixed(2)}`);
  }
});

test('family tasks: the picture is described once (no group wrapper repeating the alt text); tidy-up shows a warning when saving fails', () => {
  const hunt = readFileSync(file('src/pages/TreasureHunt.tsx'), 'utf8');
  assert.ok(!/className="hunt-image"[^>]*role=/.test(hunt) && hunt.includes('alt={t(FT.imageAlt)}'));
  const tidy = readFileSync(file('src/pages/TidyUp.tsx'), 'utf8');
  assert.ok(tidy.includes('setSaveOk(saveTidy(') && tidy.includes('role="alert"') && tidy.includes('L.storageWarning'));
});

test('hunt: nextOpen walks on to the next target that is not found, wraps around, and ends with null', () => {
  const ids = HUNT_TARGETS.map((t) => t.id);
  assert.equal(nextOpen(new Set()).id, ids[0]);
  assert.equal(nextOpen(new Set([ids[0]]), ids[0]).id, ids[1]);
  assert.equal(nextOpen(new Set(ids.slice(0, -1)), ids[3]).id, ids[ids.length - 1]);
  assert.equal(nextOpen(new Set(ids.slice(1)), ids[5]).id, ids[0]);
  assert.equal(nextOpen(new Set(ids), ids[0]), null);
});

test('hunt: the pictures exist; the line version is a PNG of the same size as the colour version', () => {
  const colour = jpeg('public/printables/schatzsuche-farbe.jpg');
  const line = png('public/printables/schatzsuche-umriss.png');
  assert.equal(line.sig, '89504e470d0a1a0a');
  assert.deepEqual([colour.w, colour.h], [2688, 1512]);
  assert.deepEqual([line.w, line.h], [2688, 1512]);
  const shown = jpeg('public/treasure/park.jpg');
  assert.equal(shown.w / shown.h, 16 / 9);
  assert.ok(statSync(file('public/treasure/park.jpg')).size < 700_000, 'screen version stays small for phones');
});

test('tidy: steps are saved under their own key; corrupt or wrong data falls back to empty; a failing storage does not throw', () => {
  const s = memory();
  assert.deepEqual(loadTidy(s), emptyTidy());
  const t = emptyTidy(); t.toys[1] = true; t.clothes[3] = true;
  assert.equal(saveTidy(s, t), true);
  assert.ok(s.m.has(FAMILY_KEY));
  assert.deepEqual(loadTidy(s), t);
  s.setItem(FAMILY_KEY, '{not json'); assert.deepEqual(loadTidy(s), emptyTidy());
  for (const bad of [null, 5, 'x', {}, {schema: 2, tidy: {}}, {schema: 1, tidy: {toys: [true], clothes: 'yes'}}, {schema: 1, tidy: {toys: [1, 0, 1, 0], clothes: [true, true, true, true]}}]) {
    const r = parseTidy(bad);
    assert.equal(r.toys.length, TIDY_STEPS); assert.equal(r.clothes.length, TIDY_STEPS);
  }
  assert.deepEqual(parseTidy({schema: 1, tidy: {toys: [1, 0, 1, 0], clothes: [true, true, true, true]}}), {toys: [false, false, false, false], clothes: [true, true, true, true]});
  assert.deepEqual(parseTidy({schema: 1, tidy: {toys: [true], clothes: 'yes'}}), emptyTidy());
  const broken = {getItem: () => { throw new Error('no'); }, setItem: () => { throw new Error('no'); }};
  assert.deepEqual(loadTidy(broken), emptyTidy());
  assert.equal(saveTidy(broken, t), false);
});

test('tidy and hunt texts: every language is filled; each activity has 4 steps, words and sentences; the German sentences are the agreed ones', () => {
  for (const [k, v] of Object.entries(FT)) for (const l of LANGS) assert.ok(v[l] && v[l].trim(), `FT.${k} ${l}`);
  for (const kind of ['toys', 'clothes']) {
    const a = TIDY[kind];
    assert.equal(a.steps.length, TIDY_STEPS);
    assert.ok(a.words.length >= 5 && a.sentences.length === 4);
    for (const x of [a.title, a.need, ...a.steps, ...a.words.map((w) => w.tr), ...a.sentences.map((s) => s.tr)]) for (const l of LANGS) assert.ok(x[l] && x[l].trim(), `${kind} ${l}`);
    for (const w of a.words) assert.ok(/^(der|die|das) |^[a-zäöüß]+$/.test(w.de), w.de);
  }
  assert.deepEqual(TIDY.toys.sentences.map((s) => s.de), ['Wo gehört das hin?', 'Das gehört in die Kiste.', 'Hilfst du mir bitte?', 'Fertig! Danke!']);
  assert.deepEqual(TIDY.clothes.sentences.map((s) => s.de), ['Was ist das?', 'Wir falten die Hose.', 'Das ist ein Paar.', 'Das gehört in den Schrank.']);
});

test('family tasks page: the list offers the newspaper task, the treasure hunt and tidying up; the hunt offers both downloads', () => {
  const page = readFileSync(file('src/pages/RealTasks.tsx'), 'utf8');
  for (const id of ["'news'", "'hunt'", "'tidy'"]) assert.ok(page.includes(id), id);
  assert.ok(page.includes('<TreasureHunt') && page.includes('<TidyUp') && page.includes('<Newspaper'));
  const hunt = readFileSync(file('src/pages/TreasureHunt.tsx'), 'utf8');
  assert.ok(hunt.includes('/printables/schatzsuche-farbe.jpg') && hunt.includes('/printables/schatzsuche-umriss.png'));
  assert.ok(hunt.includes('download="schatzsuche-farbe.jpg"') && hunt.includes('download="schatzsuche-umriss.png"'));
});
