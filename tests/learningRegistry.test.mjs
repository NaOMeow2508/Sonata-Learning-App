import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, existsSync} from 'node:fs';
import {REGISTRY} from '../src/data/learning/registry.ts';
import {SOURCES, ALLOWED_RELEASES} from '../src/data/learning/S01E01/sources.ts';
import {validateRegistry, buildSourceUsage, tokens, containsSeq, slugOf, teachingText} from '../src/services/learningRegistry.ts';

const clone = () => structuredClone(REGISTRY);
const check = (reg) => validateRegistry(reg, ALLOWED_RELEASES);
const has = (errs, text) => errs.some((e) => e.includes(text));

test('Teil 1 registry passes all identity and source checks (V1–V8)', () => {
  assert.deepEqual(check(REGISTRY), []);
});

test('identity: duplicate (lemma, pos, senseId) is rejected', () => {
  const r = clone();
  r.lexemes.push({...r.lexemes[0]});
  assert.ok(has(check(r), 'duplicate'));
});

test('identity: same lemma and pos with the same senseNote is rejected', () => {
  const r = clone();
  const dup = {...r.lexemes.find((l) => l.lemma === 'Katze'), senseId: 2, id: 'lex.katze.n.2'};
  r.lexemes.push(dup);
  assert.ok(has(check(r), 'senseNote duplicates'));
});

test('identity: der Band / das Band are two senses; no identity error when notes differ', () => {
  const r = clone();
  const base = r.lexemes.find((l) => l.lemma === 'Ohr');
  r.lexemes.push({...base, lemma: 'Band', id: 'lex.band.n.1', senseId: 1, senseNote: {zh: 'Band（书的一卷）'}, article: 'der', forms: ['Band'], sourceIds: []});
  r.lexemes.push({...base, lemma: 'Band', id: 'lex.band.n.2', senseId: 2, senseNote: {zh: 'Band（缎带）'}, article: 'das', forms: ['Bänder'], sourceIds: []});
  const errs = check(r);
  assert.ok(!has(errs, 'duplicate identity'));
  assert.ok(!has(errs, 'senseNote duplicates'));
});

test('identity: one surface form owned by two lexemes is rejected', () => {
  const r = clone();
  const katze = r.lexemes.find((l) => l.lemma === 'Katze');
  const other = r.lexemes.find((l) => l.lemma === 'Netz');
  other.forms = [...other.forms, 'Katze'];
  assert.ok(has(check(r), 'already belongs to'));
  assert.ok(katze);
});

test('identity: invalid pos and mismatched id are rejected', () => {
  const r = clone();
  r.lexemes[0].pos = 'xx';
  assert.ok(has(check(r), 'invalid pos'));
  const r2 = clone();
  r2.lexemes[0].id = 'lex.wrong.n.1';
  assert.ok(has(check(r2), 'does not match fields'));
});

test('identity: patterns with identical normalized text are rejected', () => {
  const r = clone();
  r.patterns.push({...r.patterns[0], id: 'pat.copy', slug: 'copy'});
  assert.ok(has(check(r), 'normalized text duplicates'));
});

test('V4: lexeme sourceIds must equal the computed set (missing and extra both fail)', () => {
  const missing = clone();
  missing.lexemes.find((l) => l.lemma === 'Katze').sourceIds = ['src.S01E01.SC01.04'];
  assert.ok(has(check(missing), '(V4)'));
  const extra = clone();
  extra.lexemes.find((l) => l.lemma === 'Netz').sourceIds = [...extra.lexemes.find((l) => l.lemma === 'Netz').sourceIds, 'src.S01E01.SC02.10'];
  assert.ok(has(check(extra), '(V4)'));
});

test('V5: pattern sourceIds must equal the computed set', () => {
  const r = clone();
  const p = r.patterns.find((x) => x.slug === 'und-du');
  p.sourceIds = [...p.sourceIds, 'src.S01E01.SC01.01'];
  assert.ok(has(check(r), '(V5)'));
});

test('V1: unknown source id is rejected', () => {
  const r = clone();
  r.patterns[0].sourceIds = ['src.S01E01.SC09.01'];
  assert.ok(has(check(r), 'unknown source'));
});

test('V2 (relaxed): the fixture holds every published line, so uncited lines are allowed', () => {
  const r = clone();
  r.sources = [...r.sources, {...r.sources[0], id: 'src.S01E01.SC01.99', text: 'Genau!', zh: '对！'}];
  assert.deepEqual(check(r), []);
  assert.equal(buildSourceUsage(r)['src.S01E01.SC01.99'], undefined);
});

test('V3: a source from an unregistered release version or wrong hash is rejected', () => {
  const r = clone();
  r.sources[0] = {...r.sources[0], releaseSha256: 'DEADBEEF'};
  assert.ok(has(check(r), 'not from an allowed published release'));
});

test('V3: only type P may appear in Teil 1', () => {
  const r = clone();
  r.sources[0] = {...r.sources[0], type: 'E'};
  assert.ok(has(check(r), 'not allowed in Teil 1'));
});

test('V7 negative: app narration not in the published release is never matched', () => {
  const narration = tokens('Ich suche einen von ihnen: meinen Bruder Marzipan.');
  const hay = SOURCES.some((s) => containsSeq(tokens(s.text), narration));
  assert.equal(hay, false);
});

test('V8: quiz options must be registered; quiz target must exist', () => {
  const r = clone();
  r.quizzes[0] = {...r.quizzes[0], options: ['Katze', 'Tisch']};
  assert.ok(has(check(r), 'not a registered teaching text'));
  const r2 = clone();
  r2.quizzes[0] = {...r2.quizzes[0], targetId: 'lex.nothing.n.1:passive'};
  assert.ok(has(check(r2), 'does not reference a registered entity'));
});

test('reverse index maps every cited source to its entities and uses a null prototype', () => {
  const usage = buildSourceUsage(REGISTRY);
  assert.equal(Object.getPrototypeOf(usage), null);
  for (const e of [...REGISTRY.lexemes, ...REGISTRY.patterns]) for (const sid of e.sourceIds) assert.ok(usage[sid].includes(e.id), `missing ${e.id} under ${sid}`);
  assert.ok(Object.keys(usage).length > 100);
});

test('tokenization: quotes and punctuation are normalized', () => {
  assert.deepEqual(tokens('Ich höre nur „miau“.'), ['ich', 'höre', 'nur', 'miau']);
  assert.equal(slugOf('Müll'), 'muell');
});

test('V9: fixture hashes match the published hub files when they are present', (t) => {
  const dir = new URL('../../project-hub/02_Episodes/E01_Waste_Sorting/AI_Release/', import.meta.url);
  const files = [...new Map(ALLOWED_RELEASES.map((a) => [a.file, a])).values()];
  if (!existsSync(new URL(files[0].file, dir))) {
    t.skip('project-hub not adjacent: V9 hash comparison skipped');
    return;
  }
  for (const a of files) {
    const sha = createHash('sha256').update(readFileSync(new URL(a.file, dir))).digest('hex').toUpperCase();
    assert.equal(sha, a.sha256, a.file);
  }
});


test('V9: every fixture line (German and Chinese) is verbatim in the published script', (t) => {
  const file = new URL('../../project-hub/02_Episodes/E01_Waste_Sorting/AI_Release/' + ALLOWED_RELEASES[0].file, import.meta.url);
  if (!existsSync(file)) {
    t.skip('project-hub not adjacent: V9 text comparison skipped');
    return;
  }
  const text = readFileSync(file, 'utf8');
  assert.equal(SOURCES.length, 203);
  for (const s of SOURCES) assert.ok(text.includes(`DE: ${s.text}`) && text.includes(`ZH: ${s.zh}`), s.id);
});

test('content: each lexeme and pattern has exactly one passive quiz, and the right answer is not always in the same position', () => {
  const targets = [...REGISTRY.lexemes, ...REGISTRY.patterns].map((e) => `${e.id}:passive`).sort();
  assert.deepEqual(REGISTRY.quizzes.map((q) => q.targetId).sort(), targets);
  const positions = new Set(REGISTRY.quizzes.map((q) => q.answerIndex));
  assert.equal(positions.size, 3);
  for (const q of REGISTRY.quizzes) assert.equal(q.options.length, 3, q.id);
  for (const p of REGISTRY.patterns) assert.ok(p.zh.trim(), p.id);
});

test('content: nouns carry article and plural (or are on the short uncountable list); notes and examples are consistent', () => {
  const uncountable = new Set(['Magie', 'Papier', 'Plastik', 'Obst', 'Kompost', 'Glück']);
  const ids = new Set(SOURCES.map((s) => s.id));
  for (const l of REGISTRY.lexemes) {
    if (l.pos === 'n') {
      assert.ok(l.article, `${l.id} article`);
      assert.ok(l.plural ? !uncountable.has(l.lemma) : uncountable.has(l.lemma), `${l.id} plural decision`);
    } else assert.equal(l.plural, undefined, `${l.id} plural on a non-noun`);
    if (l.exampleSourceId) assert.ok(ids.has(l.exampleSourceId) && l.sourceIds.includes(l.exampleSourceId), `${l.id} example`);
  }
  for (const p of REGISTRY.patterns) assert.ok(p.note.trim(), `${p.id} note`);
  assert.deepEqual(REGISTRY.lexemes.filter((l) => l.pos === 'qw').map((l) => l.lemma), ['wer', 'wo', 'was', 'warum', 'wohin', 'wann']);
});

test('V8 (revised): the right option is the target teaching text; an option from another entity is a valid distractor only', () => {
  const r = clone();
  const q = r.quizzes[0];
  r.quizzes[0] = {...q, answerIndex: (q.answerIndex + 1) % q.options.length};
  assert.ok(has(check(r), "the right option is not the target's teaching text"));
  const e = REGISTRY.lexemes.find((l) => l.lemma === 'Katze');
  assert.equal(teachingText(e), 'die Katze');
  assert.equal(teachingText(REGISTRY.lexemes.find((l) => l.lemma === 'helfen')), 'helfen');
});

test('V10: an example line outside the entity sources is rejected', () => {
  const r = clone();
  r.lexemes[0].exampleSourceId = 'src.S01E01.SC06.19';
  assert.ok(has(check(r), 'exampleSourceId is not one of its sourceIds'));
});
test('tiers: every entity has one; the core is small (20–30 words, 8–12 phrases) and holds the help–ask–thank chain', () => {
  const tier = (list, t) => list.filter((e) => e.tier === t);
  for (const e of [...REGISTRY.lexemes, ...REGISTRY.patterns]) assert.ok(['core', 'theme', 'story'].includes(e.tier), e.id);
  const coreWords = tier(REGISTRY.lexemes, 'core').length;
  const corePhrases = tier(REGISTRY.patterns, 'core').length;
  assert.ok(coreWords >= 20 && coreWords <= 30, `core words ${coreWords}`);
  assert.ok(corePhrases >= 8 && corePhrases <= 12, `core phrases ${corePhrases}`);
  for (const t of ['theme', 'story']) assert.ok(tier(REGISTRY.lexemes, t).length > 0 && tier(REGISTRY.patterns, t).length > 0, t);
  for (const slug of ['koennen-sie-helfen', 'wohin-kommt', 'in-die-wertstofftonne', 'danke-fuer-ihre-hilfe', 'gern-geschehen']) {
    assert.equal(REGISTRY.patterns.find((p) => p.slug === slug).tier, 'core', slug);
  }
});
