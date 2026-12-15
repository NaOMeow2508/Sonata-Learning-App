import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {emptyStore, loadStore, updateStore, holdingStorage, STORE_KEY} from '../src/services/learningStore.ts';
import {applyAnswer, toggleFavorite, toggleActive, practiceItems, practiceRound, reviewItems, shuffleOptions, pickExample, isLearned, learnedQuizzes, SESSION_SIZE} from '../src/services/learnActions.ts';
import {REGISTRY} from '../src/data/learning/registry.ts';
import {SOURCES} from '../src/data/learning/S01E01/sources.ts';

const TODAY = '2026-12-15';
const T = 'lex.katze.n.1:passive';

test('practice: a correct first answer marks the target recognized and queues it for tomorrow', () => {
  const s = emptyStore();
  applyAnswer(s, TODAY, T, true, 'practice');
  assert.equal(s.targets[T].stage, 'recognized');
  assert.deepEqual(s.review[T], {level: 1, due: '2026-12-16'});
  assert.equal(s.wrong[T], undefined);
});

test('practice: a wrong answer counts as wrong, stays new, and does not move an existing schedule', () => {
  const s = emptyStore();
  s.review[T] = {level: 3, due: '2026-12-20'};
  applyAnswer(s, TODAY, T, false, 'practice');
  assert.equal(s.targets[T].stage, 'new');
  assert.deepEqual(s.review[T], {level: 3, due: '2026-12-20'});
  assert.deepEqual(s.wrong[T], {count: 1, lastAt: TODAY});
});

test('review: right answers climb the levels, wrong answers drop one level', () => {
  const s = emptyStore();
  s.review[T] = {level: 2, due: TODAY};
  applyAnswer(s, TODAY, T, true, 'review');
  assert.deepEqual(s.review[T], {level: 3, due: '2026-12-22'});
  applyAnswer(s, TODAY, T, false, 'review');
  assert.deepEqual(s.review[T], {level: 2, due: '2026-12-18'});
  assert.equal(s.wrong[T].count, 1);
});

test('review: an invalid stored due date is repaired instead of throwing', () => {
  const s = emptyStore();
  s.review[T] = {level: 4, due: '2026-02-30'};
  applyAnswer(s, TODAY, T, true, 'review');
  assert.deepEqual(s.review[T], {level: 2, due: '2026-12-18'});
});

test('the wrong counter stops at its limit', () => {
  const s = emptyStore();
  s.wrong[T] = {count: 999, lastAt: TODAY};
  applyAnswer(s, TODAY, T, false, 'practice');
  assert.equal(s.wrong[T].count, 999);
});

test('favorite toggles on and off; the active self-check never touches review or wrong', () => {
  const s = emptyStore();
  toggleFavorite(s, 'lex.katze.n.1');
  assert.deepEqual(s.favorites, ['lex.katze.n.1']);
  toggleFavorite(s, 'lex.katze.n.1');
  assert.deepEqual(s.favorites, []);
  toggleActive(s, TODAY, 'lex.katze.n.1');
  assert.equal(s.targets['lex.katze.n.1:active'].stage, 'usable');
  assert.equal(Object.keys(s.review).length + Object.keys(s.wrong).length, 0);
  toggleActive(s, TODAY, 'lex.katze.n.1');
  assert.equal(s.targets['lex.katze.n.1:active'], undefined);
});

test('practice rounds take new targets first, cap at the session size, and repeat everything once all are known', () => {
  const s = emptyStore();
  const first = practiceItems(REGISTRY.quizzes, s);
  assert.equal(first.length, SESSION_SIZE);
  assert.deepEqual(first.map((q) => q.id), REGISTRY.quizzes.slice(0, SESSION_SIZE).map((q) => q.id));
  for (const q of first) applyAnswer(s, TODAY, q.targetId, true, 'practice');
  const second = practiceItems(REGISTRY.quizzes, s);
  assert.equal(second[0].id, REGISTRY.quizzes[SESSION_SIZE].id);
  for (const q of REGISTRY.quizzes) applyAnswer(s, TODAY, q.targetId, true, 'practice');
  assert.equal(practiceItems(REGISTRY.quizzes, s).length, SESSION_SIZE);
});

test('review items are the due targets that have a quiz, oldest first', () => {
  const s = emptyStore();
  s.review['lex.katze.n.1:passive'] = {level: 1, due: '2026-12-10'};
  s.review['lex.netz.n.1:passive'] = {level: 1, due: '2026-12-12'};
  s.review['lex.ohr.n.1:passive'] = {level: 1, due: '2026-12-30'};
  s.review['lex.unknown.n.1:passive'] = {level: 1, due: '2026-12-01'};
  assert.deepEqual(reviewItems(REGISTRY.quizzes, s, TODAY).map((q) => q.targetId), ['lex.katze.n.1:passive', 'lex.netz.n.1:passive']);
});


test('the learning page does not import picturebook code or assets (spec §5A lazy-load check)', () => {
  const src = readFileSync(new URL('../src/pages/Learn.tsx', import.meta.url), 'utf8');
  assert.ok(!/picturebook/i.test(src));
});

// Small deterministic generator for the shuffle tests.
const seeded = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

test('option shuffling keeps the right answer pointing at the right text and changes the order', () => {
  const q = REGISTRY.quizzes[0];
  const right = q.options[q.answerIndex];
  const positions = new Set();
  for (let seed = 1; seed <= 30; seed++) {
    const s = shuffleOptions(q, seeded(seed));
    assert.equal(s.options[s.answerIndex], right);
    assert.deepEqual([...s.options].sort(), [...q.options].sort());
    positions.add(s.answerIndex);
  }
  assert.equal(positions.size, 3);
});

test('once everything is known, rounds start with wrong-answered targets and then cover different targets', () => {
  const s = emptyStore();
  for (const q of REGISTRY.quizzes) applyAnswer(s, TODAY, q.targetId, true, 'practice');
  const weak = REGISTRY.quizzes[40].targetId;
  s.wrong[weak] = {count: 3, lastAt: TODAY};
  const seen = new Set();
  for (let seed = 1; seed <= 25; seed++) {
    const round = practiceItems(REGISTRY.quizzes, s, SESSION_SIZE, seeded(seed));
    assert.equal(round.length, SESSION_SIZE);
    assert.equal(round[0].targetId, weak);
    for (const q of round) seen.add(q.targetId);
  }
  assert.ok(seen.size > 60, `only ${seen.size} different targets over 25 rounds`);
});

test('example choice: a hand-picked line wins; otherwise a complete-looking line beats a short fragment', () => {
  const byId = new Map(SOURCES.map((x) => [x.id, x]));
  const wunsch = REGISTRY.lexemes.find((l) => l.lemma === 'Wunsch');
  assert.notEqual(pickExample(wunsch.sourceIds, byId)?.text, 'Einen Wunsch?');
  assert.equal(pickExample(['src.S01E01.SC01.04', 'src.S01E01.SC01.05'], byId, 'src.S01E01.SC01.05').id, 'src.S01E01.SC01.05');
  assert.equal(pickExample([], byId), undefined);
});

// Codex re-review F1: many historic wrong answers must not fill every round.
for (const weakCount of [1, 10, 15, 36]) {
  for (const scope of ['all', 'core']) {
    test(`coverage: ${weakCount} historic wrong targets, scope ${scope}, all answered right → every target shows up within ceil(n/size) rounds`, () => {
      const quizzes = scope === 'all' ? REGISTRY.quizzes : REGISTRY.quizzes.filter((q) => REGISTRY.lexemes.concat(REGISTRY.patterns).find((e) => `${e.id}:passive` === q.targetId).tier === 'core');
      const s = emptyStore();
      for (const q of quizzes) applyAnswer(s, TODAY, q.targetId, true, 'practice');
      quizzes.slice(0, weakCount).forEach((q) => { s.wrong[q.targetId] = {count: 5, lastAt: TODAY}; });
      const seen = new Set();
      const shown = new Set();
      const rounds = Math.ceil(quizzes.length / SESSION_SIZE);
      for (let r = 0; r < rounds; r++) {
        const round = practiceItems(quizzes, s, SESSION_SIZE, seeded(r + 1), seen);
        assert.equal(round.length, SESSION_SIZE);
        assert.equal(new Set(round.map((q) => q.targetId)).size, SESSION_SIZE, 'no duplicate in a round');
        for (const q of round) { seen.add(q.targetId); shown.add(q.targetId); applyAnswer(s, TODAY, q.targetId, true, 'practice'); }
      }
      assert.equal(shown.size, quizzes.length);
      assert.equal(Object.keys(s.wrong).length, weakCount, 'history is kept');
    });
  }
}

// Codex re-review F2: a failing write must not lose the earlier actions of the same visit.
const failing = (readable, base = {}) => ({
  getItem: (k) => { if (!readable) throw new Error('blocked'); return base[k] ?? null; },
  setItem: () => { throw new Error('quota'); },
});

for (const [name, readable] of [['unreadable storage', false], ['readable but unwritable storage', true]]) {
  test(`${name}: two favorites, two answers and an untoggle in a row all stay in this visit`, () => {
    const raw = failing(readable);
    const st = holdingStorage(raw);
    const now = new Date(2026, 11, 15);
    let r = updateStore(st, now, (d) => toggleFavorite(d, 'lex.helfen.v.1'));
    assert.equal(r.saveOk, false);
    r = updateStore(st, now, (d) => toggleFavorite(d, 'lex.kommen.v.1'));
    r = updateStore(st, now, (d, day) => applyAnswer(d, day, 'lex.bitte.adv.1:passive', true, 'practice'));
    r = updateStore(st, now, (d, day) => applyAnswer(d, day, 'lex.danke.int.1:passive', true, 'practice'));
    r = updateStore(st, now, (d, day) => toggleActive(d, day, 'lex.helfen.v.1'));
    r = updateStore(st, now, (d, day) => toggleActive(d, day, 'lex.helfen.v.1'));
    r = updateStore(st, now, (d) => toggleFavorite(d, 'lex.helfen.v.1'));
    assert.deepEqual(r.store.favorites, ['lex.kommen.v.1']);
    assert.deepEqual(Object.keys(r.store.targets).sort(), ['lex.bitte.adv.1:passive', 'lex.danke.int.1:passive']);
    assert.equal(r.saveOk, false);
    assert.equal(loadStore(st, now).store.favorites.length, 1, 'a later load in the same visit sees it too');
  });
}

test('holdingStorage: once writing works again the held value is saved and dropped', () => {
  const data = {};
  let broken = true;
  const raw = {getItem: (k) => data[k] ?? null, setItem: (k, v) => { if (broken) throw new Error('quota'); data[k] = v; }};
  const st = holdingStorage(raw);
  const now = new Date(2026, 11, 15);
  updateStore(st, now, (d) => toggleFavorite(d, 'a'));
  assert.equal(data[STORE_KEY], undefined);
  broken = false;
  const r = updateStore(st, now, (d) => toggleFavorite(d, 'b'));
  assert.equal(r.saveOk, true);
  assert.deepEqual(JSON.parse(data[STORE_KEY]).favorites, ['a', 'b']);
  assert.equal(data['kleine-welten-v1'], undefined, 'v1 is never written');
});

test('coverage: questions that keep being answered wrong (still new) do not starve the others', () => {
  const s = emptyStore();
  const seen = new Set();
  const shown = new Set();
  for (let r = 0; r < Math.ceil(REGISTRY.quizzes.length / SESSION_SIZE); r++) {
    for (const q of practiceItems(REGISTRY.quizzes, s, SESSION_SIZE, seeded(r + 7), seen)) {
      seen.add(q.targetId);
      shown.add(q.targetId);
      applyAnswer(s, TODAY, q.targetId, false, 'practice');
    }
  }
  assert.equal(shown.size, REGISTRY.quizzes.length);
});

// Codex re-review round 2, F1: cycles repeat. Three full cycles, every answer pattern, every scope, 0 / 1 / 10 / 15+ historic wrong.
const scopeQuizzes = (scope) => scope === 'all' ? REGISTRY.quizzes : REGISTRY.quizzes.filter((q) => REGISTRY.lexemes.concat(REGISTRY.patterns).find((e) => `${e.id}:passive` === q.targetId).tier === scope);
const answerModes = {allRight: () => true, allWrong: () => false, mixed: (i) => i % 3 !== 0};
for (const scope of ['core', 'theme', 'story', 'all']) {
  for (const [mode, ans] of Object.entries(answerModes)) {
    for (const weakCount of [0, 1, 10, 17]) {
      test(`cycles: scope ${scope}, answers ${mode}, ${weakCount} historic wrong → three full cycles each cover the whole scope`, () => {
        const quizzes = scopeQuizzes(scope);
        const s = emptyStore();
        quizzes.slice(0, weakCount).forEach((q) => { s.wrong[q.targetId] = {count: 4, lastAt: TODAY}; });
        const seen = new Set();
        const rounds = Math.ceil(quizzes.length / SESSION_SIZE);
        let i = 0;
        for (let cycle = 0; cycle < 3; cycle++) {
          const shown = new Set();
          for (let r = 0; r < rounds; r++) {
            const round = practiceRound(quizzes, s, seen, SESSION_SIZE, seeded(cycle * 50 + r + 1));
            assert.equal(round.length, Math.min(SESSION_SIZE, quizzes.length));
            for (const q of round) { shown.add(q.targetId); applyAnswer(s, TODAY, q.targetId, ans(i++), 'practice'); }
          }
          assert.equal(shown.size, quizzes.length, `cycle ${cycle}`);
        }
      });
    }
  }
}

// Codex re-review round 2, F2: stale read-back, and the warning must survive opening the page again.
function stale(old) {
  const data = {...old};
  return {data, getItem: (k) => data[k] ?? null, setItem: () => {}}; // accepts the write, never stores it
}

test('stale read-back: two favorites, answers and untoggles in a row keep every action, saveOk stays false', () => {
  const raw = stale({});
  const st = holdingStorage(raw);
  const now = new Date(2026, 11, 15);
  let r = updateStore(st, now, (d) => toggleFavorite(d, 'a'));
  assert.equal(r.saveOk, false);
  r = updateStore(st, now, (d) => toggleFavorite(d, 'b'));
  r = updateStore(st, now, (d, day) => applyAnswer(d, day, 'x:passive', true, 'practice'));
  r = updateStore(st, now, (d, day) => applyAnswer(d, day, 'y:passive', false, 'practice'));
  r = updateStore(st, now, (d, day) => toggleActive(d, day, 'a'));
  r = updateStore(st, now, (d, day) => toggleActive(d, day, 'a'));
  r = updateStore(st, now, (d) => toggleFavorite(d, 'a'));
  assert.deepEqual(r.store.favorites, ['b']);
  assert.deepEqual(Object.keys(r.store.targets).sort(), ['x:passive', 'y:passive']);
  assert.equal(r.saveOk, false);
  assert.equal(raw.data['kleine-welten-v1'], undefined);
});

for (const [name, mk] of [['throwing write', () => failing(true)], ['unreadable', () => failing(false)], ['stale read-back', () => stale({})]]) {
  test(`${name}: opening the page again still shows the unsaved warning, and it clears once saving works`, () => {
    const raw = mk();
    const st = holdingStorage(raw);
    const now = new Date(2026, 11, 15);
    updateStore(st, now, (d) => toggleFavorite(d, 'a'));
    updateStore(st, now, (d) => toggleFavorite(d, 'b'));
    const reopened = loadStore(st, now); // what Learn does when it mounts again
    assert.deepEqual(reopened.store.favorites, ['a', 'b']);
    assert.equal(reopened.saveOk, false);
    // storage heals
    const data = {};
    raw.getItem = (k) => data[k] ?? null;
    raw.setItem = (k, v) => { data[k] = v; };
    const r = updateStore(st, now, (d) => toggleFavorite(d, 'c'));
    assert.equal(r.saveOk, true);
    assert.deepEqual(JSON.parse(data[STORE_KEY]).favorites, ['a', 'b', 'c']);
    assert.equal(loadStore(st, now).saveOk, true);
    assert.equal(data['kleine-welten-v1'], undefined);
  });
}

test('learned words: "I can say it" puts a word into the learned list, and practice only asks about learned words', () => {
  const s = emptyStore();
  const quizzes = REGISTRY.quizzes.slice(0, 4);
  assert.deepEqual(learnedQuizzes(quizzes, s), []);
  const ref = quizzes[1].targetId.replace(/:passive$/, '');
  toggleActive(s, TODAY, ref);
  assert.equal(isLearned(s, ref), true);
  assert.deepEqual(learnedQuizzes(quizzes, s), [quizzes[1]]);
  toggleActive(s, TODAY, ref);
  assert.equal(isLearned(s, ref), false);
  assert.deepEqual(learnedQuizzes(quizzes, s), []);
});
