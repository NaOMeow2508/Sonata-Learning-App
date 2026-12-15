import {test} from 'node:test';
import assert from 'node:assert/strict';
import {emptyStore, validateStore} from '../src/services/learningStore.ts';
import {applyAnswer, markDone, toggleActive, practiceRound} from '../src/services/learnActions.ts';
import {learningRecord} from '../src/services/learningRecord.ts';
import {REGISTRY} from '../src/data/learning/registry.ts';

const TODAY = '2026-12-15';
const IDS = ['a', 'b', 'c', 'd'];

test('learning record: four equal parts (words, lesson, situation, right answers)', () => {
  const s = emptyStore();
  assert.equal(learningRecord(s, IDS).percent, 0);
  toggleActive(s, TODAY, 'a');
  toggleActive(s, TODAY, 'b'); // 2 of 4 words = 50% of the first part
  assert.equal(learningRecord(s, IDS).percent, 13); // (0.5 + 0 + 0 + 0) / 4
  markDone(s, 'micro');
  markDone(s, 'scenario');
  applyAnswer(s, TODAY, 'x:passive', true, 'practice');
  applyAnswer(s, TODAY, 'y:passive', false, 'practice'); // 1 of 2 answers right
  const r = learningRecord(s, IDS);
  assert.deepEqual(r.accuracy, {correct: 1, answered: 2});
  assert.equal(r.percent, 75); // (0.5 + 1 + 1 + 0.5) / 4
  toggleActive(s, TODAY, 'c');
  toggleActive(s, TODAY, 'd'); // all four words now
  applyAnswer(s, TODAY, 'y:passive', true, 'review');
  assert.equal(learningRecord(s, IDS).percent, Math.round(((1 + 1 + 1 + 2 / 3) / 4) * 100));
});

test('learning record: progress is saved with the store and a broken one is rejected', () => {
  const s = emptyStore();
  markDone(s, 'micro');
  applyAnswer(s, TODAY, 'x:passive', true, 'practice');
  const v = validateStore(JSON.parse(JSON.stringify(s)), TODAY);
  assert.ok(v.ok);
  assert.deepEqual(v.store.progress, {answered: 1, correct: 1, micro: true, scenario: false});
  const old = JSON.parse(JSON.stringify(emptyStore()));
  delete old.progress; // a store written before the record existed
  assert.deepEqual(validateStore(old, TODAY).store.progress, {answered: 0, correct: 0, micro: false, scenario: false});
  for (const bad of [{answered: 1, correct: 2, micro: false, scenario: false}, {answered: -1, correct: 0, micro: false, scenario: false}, {answered: 0, correct: 0, micro: 'yes', scenario: false}, 5]) {
    const raw = JSON.parse(JSON.stringify(emptyStore()));
    raw.progress = bad;
    assert.equal(validateStore(raw, TODAY).ok, false);
  }
});

test('practice: questions answered wrong this visit come first in the next round', () => {
  const quizzes = REGISTRY.quizzes.slice(0, 30);
  const missed = new Set([quizzes[20].targetId, quizzes[7].targetId, quizzes[27].targetId]);
  const round = practiceRound(quizzes, emptyStore(), new Set(), 10, () => 0.5, missed);
  assert.equal(round.length, 10);
  assert.deepEqual(new Set(round.slice(0, 3).map((q) => q.targetId)), missed);
  assert.equal(new Set(round.map((q) => q.id)).size, 10, 'no question twice');
  const none = practiceRound(quizzes, emptyStore(), new Set(), 10, () => 0.5);
  assert.equal(none.length, 10);
});
