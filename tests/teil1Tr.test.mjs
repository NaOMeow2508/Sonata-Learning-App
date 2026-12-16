import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {REGISTRY} from '../src/data/learning/registry.ts';
import {MICRO_LESSON} from '../src/data/learning/S01E01/microlesson.ts';
import {VARIANTS, buildScenario} from '../src/data/learning/S01E01/scenario.ts';
import {TR_TABLES, tz, tzPrompt} from '../src/data/learning/S01E01/teil1Tr.ts';

const OTHER = ['en', 'uk', 'tr', 'ru', 'ar', 'fa'];
const CJK = /[㐀-鿿]/;

// Every Chinese text the mother can see in Teil 1 (word cards, example lines, micro-lesson, situation practice).
const shown = new Set();
for (const l of REGISTRY.lexemes) { shown.add(l.senseNote.zh); if (l.note) shown.add(l.note); }
for (const p of REGISTRY.patterns) { shown.add(p.zh); shown.add(p.note); }
for (const s of REGISTRY.sources) shown.add(s.zh);
for (const st of MICRO_LESSON.steps) {
  shown.add(st.title); shown.add(st.intro);
  if (st.tip) shown.add(st.tip);
  if (st.tryPrompt) shown.add(st.tryPrompt);
  for (const x of st.lines) { shown.add(x.zh); if (x.speaker) shown.add(x.speaker); }
}
for (const v of VARIANTS) shown.add(v.zh);

test('Teil 1 translations: every shown Chinese text has a text in all six other languages, without Chinese characters', () => {
  assert.ok(shown.size > 350);
  for (const zh of shown) for (const lang of OTHER) {
    const text = tz(zh, lang);
    assert.ok(text && text !== zh && !CJK.test(text), `${lang}: ${zh}`);
  }
});

test('Teil 1 translations: tables have six non-empty texts per row and no key appears twice', () => {
  const seen = new Set();
  for (const table of TR_TABLES) for (const [zh, row] of Object.entries(table)) {
    assert.equal(row.length, 6, zh);
    for (const x of row) assert.ok(typeof x === 'string' && x.trim() && !CJK.test(x), zh);
    assert.ok(!seen.has(zh), `duplicate key ${zh}`);
    seen.add(zh);
  }
});

test('tz: Chinese stays, German shows English, unknown text (e.g. the mother’s own words) is unchanged', () => {
  assert.equal(tz('猫', 'zh'), '猫');
  assert.equal(tz('猫', 'de'), tz('猫', 'en'));
  assert.equal(tz('猫', 'en'), 'cat');
  assert.equal(tz('我自己的词', 'ar'), '我自己的词');
  assert.equal(tz('constructor', 'en'), 'constructor');
});

test('tzPrompt: every quiz and situation question reads in each language without Chinese characters', () => {
  for (const q of REGISTRY.quizzes) for (const lang of [...OTHER, 'de']) assert.ok(!CJK.test(tzPrompt(q.prompt, lang)), `${lang}: ${q.prompt}`);
  for (const v of VARIANTS) for (const st of buildScenario(v)) for (const lang of [...OTHER, 'de']) assert.ok(!CJK.test(tzPrompt(st.prompt, lang)), `${lang}: ${st.prompt}`);
  for (const st of MICRO_LESSON.steps) if (st.tryPrompt) assert.ok(!CJK.test(tzPrompt(st.tryPrompt, 'tr')));
  assert.equal(tzPrompt('“猫”用德语怎么说？', 'zh'), '“猫”用德语怎么说？');
  assert.equal(tzPrompt('“猫”用德语怎么说？', 'en'), 'How do you say “cat” in German?');
  assert.equal(tzPrompt('“猫”的德语是？', 'de'), 'What is “cat” in German?');
  assert.match(tzPrompt('工作人员回答：“In die Papiertonne.” 报纸应该放进哪个桶？', 'en'), /“In die Papiertonne\.” Which bin does “newspaper” go into\?/);
});

test('learn page texts: outside the Chinese interface no label points to Chinese (the meanings are shown in the interface language)', () => {
  const ref = /Chinese|Chinesisch|中文|Китайськ|китайськ|Китайск|китайск|Çince|الصينية|چینی/;
  const lines = readFileSync(new URL('../src/data/learnText.ts', import.meta.url), 'utf8').split('\n');
  let checked = 0;
  for (const line of lines) {
    const m = line.match(/^\s*(\w+): c\('[^']*',(.*)$/); // everything after the Chinese text: de + the six other languages
    if (!m) continue;
    checked++;
    assert.ok(!ref.test(m[2]), `${m[1]} names Chinese: ${m[2].slice(0, 80)}`);
  }
  assert.ok(checked > 40);
});

test('the pages translate through tz and the question prompts through QuizRun’s tp', () => {
  const learn = readFileSync(new URL('../src/pages/Learn.tsx', import.meta.url), 'utf8');
  assert.ok(learn.includes('tz(e.zh, lang)') && learn.includes('tz(e.note, lang)') && learn.includes('tz(e.example.zh, lang)') && learn.includes('tzPrompt(s, lang)'));
  const micro = readFileSync(new URL('../src/pages/MicroLesson.tsx', import.meta.url), 'utf8');
  assert.ok(micro.includes('tz(l.zh, lang)') && micro.includes('tz(s.tip, lang)') && micro.includes('tzPrompt('));
  assert.ok(readFileSync(new URL('../src/components/QuizRun.tsx', import.meta.url), 'utf8').includes('tp ? tp(q.prompt)'));
});
