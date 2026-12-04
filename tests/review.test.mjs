import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
  REVIEW_CONFIG, isValidYmd, localToday, addDays, enterReview, nextReviewState, normalizeEntry, dueQueue,
} from '../src/services/review.ts';

test('enterReview: level 1, due in 1 day', () => {
  assert.deepEqual(enterReview('2026-12-03'), {level: 1, due: '2026-12-04'});
});

test('correct answers walk 1→2→3→4→5→mastered with intervals 3/7/14/30 after level 1', () => {
  let e = enterReview('2026-12-03');
  const expected = [[2, '2026-12-06'], [3, '2026-12-10'], [4, '2026-12-17'], [5, '2027-01-02']];
  for (const [level, due] of expected) {
    e = nextReviewState(e, true, '2026-12-03');
    assert.deepEqual(e, {level, due});
  }
  e = nextReviewState(e, true, '2026-12-03');
  assert.deepEqual(e, {level: 'mastered', due: null});
});

test('wrong answer drops one level, floor at 1, due from today', () => {
  assert.deepEqual(nextReviewState({level: 4, due: '2026-12-01'}, false, '2026-12-03'), {level: 3, due: '2026-12-10'});
  assert.deepEqual(nextReviewState({level: 1, due: '2026-12-01'}, false, '2026-12-03'), {level: 1, due: '2026-12-04'});
});

test('mastered is returned unchanged by any answer', () => {
  const m = {level: 'mastered', due: null};
  assert.equal(nextReviewState(m, true, '2026-12-03'), m);
  assert.equal(nextReviewState(m, false, '2026-12-03'), m);
});

test('dueQueue: excludes mastered and future items, sorts by due, then level, then id', () => {
  const review = {
    'lex.b.n.1': {level: 2, due: '2026-12-02'},
    'lex.a.n.1': {level: 2, due: '2026-12-02'},
    'lex.c.n.1': {level: 1, due: '2026-12-02'},
    'lex.d.n.1': {level: 1, due: '2026-12-05'},
    'lex.e.n.1': {level: 'mastered', due: null},
  };
  assert.deepEqual(dueQueue(review, '2026-12-03'), ['lex.c.n.1', 'lex.a.n.1', 'lex.b.n.1']);
});

test('dueQueue: cap of 10 per session, the rest stay due for later', () => {
  const review = {};
  for (let i = 0; i < 15; i++) review[`lex.w${String(i).padStart(2, '0')}.n.1`] = {level: 1, due: '2026-12-01'};
  const q = dueQueue(review, '2026-12-03');
  assert.equal(q.length, REVIEW_CONFIG.maxPerSession);
  assert.equal(q.length, 10);
  assert.equal(dueQueue(review, '2026-12-03', 15).length, 15);
});

test('dueQueue: invalid due is treated as due today (repaired), not dropped', () => {
  const q = dueQueue({'lex.x.n.1': {level: 3, due: 'garbage'}}, '2026-12-03');
  assert.deepEqual(q, ['lex.x.n.1']);
  assert.deepEqual(normalizeEntry({level: 3, due: 'garbage'}, '2026-12-03'), {entry: {level: 1, due: '2026-12-03'}, repaired: true});
});

test('leap year: 2028-02-28 + 1 = 2028-02-29, + 2 = 2028-03-01', () => {
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(addDays('2028-02-28', 2), '2028-03-01');
});

test('non-leap year: 2026-02-28 + 1 = 2026-03-01', () => {
  assert.equal(addDays('2026-02-28', 1), '2026-03-01');
});

test('year boundary: 2026-12-31 + 1 = 2027-01-01; 30-day interval across it', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(nextReviewState({level: 4, due: null}, true, '2026-12-03').due, '2027-01-02');
});

test('DST dates: 2026-03-29 (EU spring) and 2026-10-25 (EU autumn) add exact calendar days', () => {
  assert.equal(addDays('2026-03-28', 1), '2026-03-29');
  assert.equal(addDays('2026-03-29', 1), '2026-03-30');
  assert.equal(addDays('2026-10-24', 1), '2026-10-25');
  assert.equal(addDays('2026-10-25', 1), '2026-10-26');
});

test('localToday uses local calendar components, including DST days', () => {
  assert.equal(localToday(new Date(2026, 2, 29, 0, 30)), '2026-03-29');
  assert.equal(localToday(new Date(2026, 9, 25, 23, 59)), '2026-10-25');
});

test('isValidYmd rejects impossible and malformed dates', () => {
  assert.equal(isValidYmd('2026-02-29'), false);
  assert.equal(isValidYmd('2028-02-29'), true);
  assert.equal(isValidYmd('2026-13-01'), false);
  assert.equal(isValidYmd('2026-1-01'), false);
  assert.equal(isValidYmd(null), false);
});

test('addDays throws on invalid input instead of guessing', () => {
  assert.throws(() => addDays('2026-02-30', 1), RangeError);
});
