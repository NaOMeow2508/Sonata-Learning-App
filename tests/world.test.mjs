import {test} from 'node:test';
import assert from 'node:assert/strict';
import {holdingStorage, STORE_KEY, saveStore, loadStore, emptyStore} from '../src/services/learningStore.ts';
import {REGISTRY} from '../src/data/learning/registry.ts';
import {emptyWorld, makeWord, addWord, removeWord, toggleLearned, allLearned, finishPractice, buildQuestions, worldRound, parseWorld, loadWorld, saveWorld, shown, WORLD_KEY, WORLD_CORRUPT_KEY, PRONOUNS} from '../src/services/worldStore.ts';

const forms = ['trenne', 'trennst', 'trennt', 'trennen', 'trennt', 'trennen'];
const noun = (de, tr, article = 'die', plural = de + 'n') => ({pos: 'noun', de, tr, article, plural, noPlural: false, forms: []});
const mem = () => { const m = new Map(); return {getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), m}; };
const seq = (ws) => ws.reduce((s, w, i) => { const r = makeWord(w, s.words, 'w' + i); assert.ok(r.ok, JSON.stringify(r)); return addWord(s, r.word); }, emptyWorld());

test('nouns need a capital, an article and a plural (or "no plural")', () => {
  assert.equal(makeWord(noun('flasche', 'Flasche'), [], 'a').error, 'nounCap');
  assert.equal(makeWord({...noun('Flasche', 'x'), article: ''}, [], 'a').error, 'article');
  assert.equal(makeWord({...noun('Flasche', 'x'), plural: ''}, [], 'a').error, 'plural');
  const ok = makeWord({...noun('Milch', '牛奶'), plural: '', noPlural: true}, [], 'a');
  assert.ok(ok.ok); assert.equal(ok.word.plural, ''); assert.equal(shown(ok.word), 'die Milch');
});

test('verbs need -n and all six forms', () => {
  assert.equal(makeWord({pos: 'verb', de: 'trennen', tr: 'x', article: '', plural: '', noPlural: false, forms: ['a']}, [], 'a').error, 'forms');
  assert.equal(makeWord({pos: 'verb', de: 'trenne', tr: 'x', article: '', plural: '', noPlural: false, forms}, [], 'a').error, 'verbEnd');
  const ok = makeWord({pos: 'verb', de: 'trennen', tr: '分开', article: '', plural: '', noPlural: false, forms}, [], 'a');
  assert.ok(ok.ok); assert.equal(ok.word.forms.length, PRONOUNS.length);
});

test('adjectives and adverbs only need the word and a translation; format and duplicates are checked', () => {
  const base = {article: '', plural: '', noPlural: false, forms: []};
  assert.ok(makeWord({...base, pos: 'adj', de: 'sauber', tr: '干净'}, [], 'a').ok);
  assert.equal(makeWord({...base, pos: 'adv', de: '', tr: 'x'}, [], 'a').error, 'de');
  assert.equal(makeWord({...base, pos: 'adv', de: 'heute', tr: ''}, [], 'a').error, 'tr');
  assert.equal(makeWord({...base, pos: 'adv', de: 'heute1', tr: 'x'}, [], 'a').error, 'format');
  assert.equal(makeWord({...base, pos: 'adv', de: '<b>', tr: 'x'}, [], 'a').error, 'format');
  const s = seq([{...base, pos: 'adj', de: 'sauber', tr: '干净'}]);
  assert.equal(makeWord({...base, pos: 'adj', de: 'Sauber', tr: 'x'}, s.words, 'b').error, 'duplicate');
});

test('add, remove, learned toggle', () => {
  let s = seq([noun('Flasche', '瓶子'), noun('Dose', '罐'), noun('Tüte', '袋')]);
  s = toggleLearned(s, 'w1'); assert.equal(s.words[1].learned, true);
  s = toggleLearned(s, 'w1'); assert.equal(s.words[1].learned, false);
  assert.equal(removeWord(s, 'w0').words.length, 2);
});

test('practice: only learned words are asked; each noun gives a translation and an article question', () => {
  let s = seq([noun('Flasche', '瓶子'), noun('Dose', '罐头', 'die', 'Dosen'), noun('Tüte', '袋子'), noun('Eimer', '桶', 'der', 'Eimer')]);
  assert.equal(buildQuestions(s.words).length, 0);
  s = toggleLearned(s, 'w0');
  const qs = buildQuestions(s.words);
  assert.equal(qs.length, 2);
  for (const q of qs) { assert.ok(q.options.length >= 3); assert.equal(new Set(q.options).size, q.options.length); }
  const tr = qs.find((q) => q.id === 'w0.tr');
  assert.equal(tr.options[tr.answerIndex], 'die Flasche');
  assert.equal(buildQuestions(s.words.slice(0, 2)).length, 0, 'fewer than 3 words: not enough distractors');
});

test('practice: wrong answers come first in the next round', () => {
  let s = seq(['A', 'B', 'C', 'D', 'E'].map((n, i) => noun('Wort' + n, '词' + i)));
  for (const w of s.words) s = toggleLearned(s, w.id);
  const round = worldRound(s.words, new Set(), new Set(['w3.tr']));
  assert.equal(round[0].id, 'w3.tr');
});

test('verb practice asks one conjugation form with the other forms as options', () => {
  let s = seq([{pos: 'verb', de: 'trennen', tr: '分开', article: '', plural: '', noPlural: false, forms}, noun('Dose', 'x'), noun('Tüte', 'y')]);
  s = toggleLearned(s, 'w0');
  const q = buildQuestions(s.words).find((x) => x.id === 'w0.conj');
  assert.ok(q); assert.ok(forms.includes(q.options[q.answerIndex]));
});

test('medal: needs 5+ words, all learned, and a finished practice round; then it stays', () => {
  let s = seq(['A', 'B', 'C', 'D', 'E'].map((n, i) => noun('Wort' + n, 't' + i)));
  assert.equal(finishPractice(s).medal, false);
  for (const w of s.words) s = toggleLearned(s, w.id);
  assert.equal(allLearned(s), true);
  s = finishPractice(s); assert.equal(s.medal, true);
  s = toggleLearned(s, 'w0'); assert.equal(finishPractice(s).medal, true);
  assert.equal(finishPractice(toggleLearned(seq(['A', 'B', 'C', 'D'].map((n, i) => noun('Wort' + n, 't' + i))), 'w0')).medal, false);
});

test('storage round trip; broken data is backed up and replaced by an empty book', () => {
  const st = mem();
  assert.deepEqual(loadWorld(st).world, emptyWorld());
  const s = toggleLearned(seq([noun('Flasche', '瓶子')]), 'w0');
  assert.equal(saveWorld(st, s), true);
  assert.deepEqual(loadWorld(st).world, s);
  st.setItem(WORLD_KEY, '{"schema":1,"words":[{"id":"../x"}],"medal":false}');
  assert.deepEqual(loadWorld(st).world, emptyWorld());
  assert.ok(st.getItem(WORLD_CORRUPT_KEY));
  assert.equal(parseWorld({schema: 1, words: [{id: 'a', pos: 'verb', de: 'x', tr: 'y', learned: false, forms: ['a']}], medal: false}), null);
});

test('the world book never touches the Teil 2 learning store key', () => {
  const st = mem(); saveWorld(st, emptyWorld());
  assert.deepEqual([...st.m.keys()], [WORLD_KEY]);
});

test('translation questions prefer wrong answers of the same word kind', () => {
  const verb = {pos: 'verb', de: 'trennen', tr: '分开', article: '', plural: '', noPlural: false, forms};
  let s = seq([noun('Flasche', '瓶子'), noun('Dose', '罐'), noun('Tüte', '袋'), noun('Eimer', '桶', 'der'), verb]);
  s = toggleLearned(s, 'w0');
  for (let i = 0; i < 20; i++) {
    const q = buildQuestions(s.words).find((x) => x.id === 'w0.tr');
    assert.ok(q.options.every((o) => o.startsWith('d')), q.options.join(','));
  }
});

// ---- Codex review 2026-12-15 (F1, F2, F3, F6)
const word = (o) => ({id: 'a', pos: 'adj', de: 'gut', tr: '好', learned: false, ...o});
const world = (...words) => ({schema: 1, words, medal: false});

test('F3: a stored book with duplicate ids, duplicate words or broken format is corrupt, backed up once, and loads empty', () => {
  const bad = [
    world(word({id: 'a', de: 'gut'}), word({id: 'a', de: 'schön'})),
    world(word({id: 'a', de: 'gut'}), word({id: 'b', de: 'Gut'})),
    world(word({pos: 'noun', de: 'tisch', article: 'der', plural: 'Tische'})),
    world(word({pos: 'noun', de: 'Tisch', article: 'das'.toUpperCase(), plural: 'Tische'})),
    world(word({pos: 'verb', de: 'trenne', forms})),
    world(word({pos: 'verb', de: 'trennen', forms: forms.slice(1)})),
    world(word({de: 'gut1'})),
    world(word({de: ' gut '})),
  ];
  for (const b of bad) {
    assert.equal(parseWorld(b), null, JSON.stringify(b));
    const st = mem(); st.setItem(WORLD_KEY, JSON.stringify(b));
    const r = loadWorld(st);
    assert.deepEqual(r.world, emptyWorld()); assert.equal(r.status, 'corrupt'); assert.equal(r.saveOk, false);
    assert.equal(st.getItem(WORLD_CORRUPT_KEY), JSON.stringify(b));
  }
  const first = mem(); first.setItem(WORLD_KEY, '{bad'); loadWorld(first); first.setItem(WORLD_KEY, '{bad2'); loadWorld(first);
  assert.equal(first.getItem(WORLD_CORRUPT_KEY), '{bad', 'the first backup is kept');
  const good = world(word({id: 'a'}), word({id: 'b', pos: 'noun', de: 'Tisch', article: 'der', plural: 'Tische'}), word({id: 'c', pos: 'verb', de: 'trennen', forms, learned: true}));
  assert.deepEqual(parseWorld(good), good);
});

test('F1: a failed save keeps the warning when the page is opened again, and clears once saving works', () => {
  const data = {};
  const raw = {getItem: (k) => data[k] ?? null, setItem: () => { throw new Error('quota'); }};
  const st = holdingStorage(raw);
  const s = seq([noun('Flasche', '瓶子')]);
  assert.equal(saveWorld(st, s), false);
  const again = loadWorld(st);
  assert.deepEqual(again.world, s);
  assert.equal(again.saveOk, false, 'the words only live in memory');
  assert.equal(loadWorld({getItem: () => { throw new Error('denied'); }, setItem() {}}).status, 'unreadable');
  assert.equal(loadWorld({getItem: () => { throw new Error('denied'); }, setItem() {}}).saveOk, false);
  raw.setItem = (k, v) => { data[k] = v; };
  assert.equal(saveWorld(st, s), true);
  assert.equal(loadWorld(st).saveOk, true);
});

test('F6: a failed write of one book never changes the save state of the other', () => {
  const data = {};
  let failKey = WORLD_KEY;
  const raw = {getItem: (k) => data[k] ?? null, setItem: (k, v) => { if (k === failKey) throw new Error('quota'); data[k] = v; }};
  const st = holdingStorage(raw);
  assert.equal(saveWorld(st, seq([noun('Flasche', '瓶子')])), false);
  assert.equal(saveStore(st, emptyStore()), true, 'Teil 2 saves fine although Teil 3 is pending');
  assert.equal(loadStore(st, new Date(2026, 11, 15)).saveOk, true);
  failKey = STORE_KEY;
  data[WORLD_KEY] = JSON.stringify(emptyWorld());
  st.setItem(WORLD_KEY, JSON.stringify(emptyWorld())); // the pending world write now succeeds on retry
  assert.equal(saveWorld(st, emptyWorld()), true);
  assert.equal(saveStore(st, emptyStore()), false, 'Teil 2 write fails');
  assert.equal(saveWorld(st, emptyWorld()), true, 'and does not mark the world book unsaved');
});

test('F2: three words that give no question are not practisable (button condition = questions exist)', () => {
  const base = {article: '', plural: '', noPlural: false, forms: []};
  let s = seq([{...base, pos: 'adj', de: 'schnell', tr: '快'}, {...base, pos: 'adv', de: 'schnell', tr: '快地'}, {...base, pos: 'other', de: 'schnell', tr: '快（短语）'}]);
  for (const w of s.words) s = toggleLearned(s, w.id);
  assert.equal(buildQuestions(s.words).length, 0);
  assert.equal(worldRound(s.words, new Set(), new Set()).length, 0);
});

test('F5: the three bin cards have every text in all eight languages (German shows English)', () => {
  const langs = ['zh', 'en', 'uk', 'tr', 'ru', 'ar', 'fa'];
  assert.equal(REGISTRY.lexemes.length > 0, true);
  return import('../src/data/content.ts').then(({chapter}) => {
    assert.equal(chapter.words.length, 3);
    for (const w of chapter.words) for (const k of ['gloss', 'colorName', 'literal', 'yes', 'no']) for (const l of langs) assert.ok(w[k][l] && w[k][l].trim(), `${w.de}.${k}.${l}`);
  });
});

// ---- Codex re-review 2026-12-15 (F3-R1)
test('F3-R1: a noun without a real string plural is corrupt; an explicit empty plural and normal plurals stay valid', () => {
  const tisch = (extra) => ({schema: 1, medal: false, words: [{id: 'a', pos: 'noun', de: 'Tisch', tr: '桌子', learned: false, article: 'der', ...extra}]});
  for (const plural of [undefined, null, 42, {}, ['Tische']]) {
    const b = tisch(plural === undefined ? {} : {plural});
    assert.equal(parseWorld(b), null, `plural ${JSON.stringify(plural)}`);
    const st = mem(); st.setItem(WORLD_KEY, JSON.stringify(b));
    const r = loadWorld(st);
    assert.equal(r.status, 'corrupt'); assert.equal(r.saveOk, false); assert.equal(st.getItem(WORLD_CORRUPT_KEY), JSON.stringify(b));
  }
  assert.equal(parseWorld(tisch({plural: ''})).words[0].plural, '');
  assert.equal(parseWorld(tisch({plural: 'Tische'})).words[0].plural, 'Tische');
  const made = makeWord({pos: 'noun', de: 'Milch', tr: '牛奶', article: 'die', plural: '', noPlural: true, forms: []}, [], 'm');
  assert.deepEqual(parseWorld(JSON.parse(JSON.stringify({schema: 1, medal: false, words: [made.word]}))).words[0], made.word);
});

test('F3-R1: verb forms that are not all strings return null instead of throwing', () => {
  const verb = (forms) => ({schema: 1, medal: false, words: [{id: 'a', pos: 'verb', de: 'trennen', tr: '分开', learned: false, forms}]});
  for (const f of [[1, 2, 3, 4, 5, 6], ['a', null, 'c', 'd', 'e', 'f'], 'trenne', null]) assert.doesNotThrow(() => assert.equal(parseWorld(verb(f)), null));
  assert.ok(parseWorld(verb(forms)));
});