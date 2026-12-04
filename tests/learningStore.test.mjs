import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
  STORE_KEY, CORRUPT_KEY, V1_KEY, LIMITS,
  emptyStore, validateStore, capEntries, saveStore, loadStore, updateStore,
} from '../src/services/learningStore.ts';

// In-memory storage that records every write, so tests can prove which keys were touched.
function fakeStorage(init = {}) {
  const data = new Map(Object.entries(init));
  const writes = [];
  return {
    data, writes,
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => { writes.push(k); data.set(k, String(v)); },
  };
}
const NOW = new Date(2026, 11, 3, 12, 0, 0); // local 2026-12-03
const TODAY = '2026-12-03';

test('v1 key is never written, even on migration or corrupt data', () => {
  const s = fakeStorage({[V1_KEY]: '{"version":1}', [STORE_KEY]: '{not json'});
  loadStore(s, NOW);
  assert.ok(!s.writes.includes(V1_KEY));
  assert.equal(s.data.get(V1_KEY), '{"version":1}');
  const fresh = fakeStorage({[V1_KEY]: '{"version":1}'});
  loadStore(fresh, NOW);
  assert.ok(!fresh.writes.includes(V1_KEY));
});

test('no v2 store: migration marker is written with result empty, idempotently', () => {
  const s = fakeStorage();
  const first = loadStore(s, NOW);
  assert.equal(first.status, 'empty');
  assert.deepEqual(first.store.migration, {from: 'v1', at: TODAY, result: 'empty'});
  const again = loadStore(s, new Date(2027, 0, 1, 12));
  assert.deepEqual(again.store.migration, {from: 'v1', at: TODAY, result: 'empty'});
});

test('validator rejects forbidden keys and unknown top-level fields', () => {
  const polluted = JSON.parse('{"schema":2,"migration":null,"targets":{"__proto__":{"stage":"new","updatedAt":"2026-12-01"}},"favorites":[],"review":{},"wrong":{}}');
  assert.equal(validateStore(polluted, TODAY).ok, false);
  assert.equal(validateStore({schema: 2, targets: {}, favorites: [], review: {}, wrong: {}, extra: 1}, TODAY).ok, false);
});

test('validator rejects bad schema, stage, id and dates', () => {
  const base = () => ({schema: 2, migration: null, targets: {}, favorites: [], review: {}, wrong: {}});
  assert.equal(validateStore({...base(), schema: 1}, TODAY).ok, false);
  assert.equal(validateStore({...base(), targets: {'a.b': {stage: 'bogus', updatedAt: TODAY}}}, TODAY).ok, false);
  assert.equal(validateStore({...base(), targets: {'Bad Id': {stage: 'new', updatedAt: TODAY}}}, TODAY).ok, false);
  assert.equal(validateStore({...base(), wrong: {'a.b': {count: -1, lastAt: TODAY}}}, TODAY).ok, false);
  assert.equal(validateStore({...base(), review: {'a.b': {level: 9, due: TODAY}}}, TODAY).ok, false);
  assert.equal(validateStore({...base(), review: {'a.b': {level: 'mastered', due: TODAY}}}, TODAY).ok, false);
});

test('invalid due date is repaired to today at level 1 and counted', () => {
  const raw = {schema: 2, migration: null, targets: {}, favorites: [], review: {'lex.katze.n.1': {level: 4, due: '2026-02-30'}}, wrong: {}};
  const v = validateStore(raw, TODAY);
  assert.equal(v.ok, true);
  assert.deepEqual(v.store.review['lex.katze.n.1'], {level: 1, due: TODAY});
  assert.equal(v.repairs, 1);
});

test('corrupt JSON: backup written once, first backup kept, empty store returned', () => {
  const s = fakeStorage({[STORE_KEY]: '{broken'});
  const r1 = loadStore(s, NOW);
  assert.equal(r1.status, 'corrupt');
  assert.equal(r1.saveOk, false);
  assert.equal(s.data.get(CORRUPT_KEY), '{broken');
  s.data.set(STORE_KEY, '{other broken');
  loadStore(s, NOW);
  assert.equal(s.data.get(CORRUPT_KEY), '{broken', 'first backup must be kept');
});

test('corrupt store with failing backup write: backupOk false, still returns empty store', () => {
  const s = fakeStorage({[STORE_KEY]: '{broken'});
  s.setItem = (k, v) => { if (k === CORRUPT_KEY) throw new Error('quota'); s.data.set(k, v); };
  const r = loadStore(s, NOW);
  assert.equal(r.backupOk, false);
  assert.equal(r.status, 'corrupt');
  assert.equal(r.store.schema, 2);
});

test('save read-back mismatch counts as failed save', () => {
  const s = fakeStorage();
  s.getItem = () => 'something else';
  assert.equal(saveStore(s, emptyStore()), false);
});

test('save throwing (quota) returns false without throwing', () => {
  const s = fakeStorage();
  s.setItem = () => { throw new Error('QuotaExceeded'); };
  assert.equal(saveStore(s, emptyStore()), false);
});

test('storage unreadable: loadStore returns empty and saveOk false', () => {
  const s = fakeStorage();
  s.getItem = () => { throw new Error('denied'); };
  const r = loadStore(s, NOW);
  assert.equal(r.saveOk, false);
  assert.equal(r.status, 'empty');
});

test('eviction: over the limit keeps newest by updatedAt and removes review/wrong/favorites of evicted', () => {
  const store = emptyStore();
  for (let i = 0; i < LIMITS.entries + 3; i++) {
    const id = `lex.w${String(i).padStart(4, '0')}.n.1`;
    store.targets[id] = {stage: 'new', updatedAt: i < 3 ? '2026-01-01' : '2026-06-01'};
    store.review[id] = {level: 1, due: TODAY};
    store.wrong[id] = {count: 1, lastAt: TODAY};
  }
  store.favorites = ['lex.w0000.n.1', 'lex.w0999.n.1'];
  const evicted = capEntries(store);
  assert.deepEqual(evicted, ['lex.w0000.n.1', 'lex.w0001.n.1', 'lex.w0002.n.1']);
  assert.equal(Object.keys(store.targets).length, LIMITS.entries);
  assert.equal(store.review['lex.w0000.n.1'], undefined);
  assert.equal(store.wrong['lex.w0001.n.1'], undefined);
  assert.deepEqual(store.favorites, ['lex.w0999.n.1']);
});

test('updateStore reads latest, applies fn, saves, and keeps the migration marker', () => {
  const s = fakeStorage();
  loadStore(s, NOW);
  const r = updateStore(s, NOW, (d) => {
    d.targets['lex.katze.n.1'] = {stage: 'recognized', updatedAt: TODAY};
    d.favorites.push('lex.katze.n.1');
  });
  assert.equal(r.saveOk, true);
  const back = JSON.parse(s.data.get(STORE_KEY));
  assert.equal(back.targets['lex.katze.n.1'].stage, 'recognized');
  assert.equal(back.migration.result, 'empty');
});

test('round trip: saved store loads back with status loaded', () => {
  const s = fakeStorage();
  updateStore(s, NOW, (d) => { d.targets['lex.ohr.n.1'] = {stage: 'usable', updatedAt: TODAY}; });
  const r = loadStore(s, NOW);
  assert.equal(r.status, 'loaded');
  assert.equal(r.store.targets['lex.ohr.n.1'].stage, 'usable');
});
