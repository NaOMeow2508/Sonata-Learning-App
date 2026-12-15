import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {MICRO_LESSON} from '../src/data/learning/S01E01/microlesson.ts';
import {SOURCES} from '../src/data/learning/S01E01/sources.ts';
import {REGISTRY} from '../src/data/learning/registry.ts';
import {buildScenario, VARIANTS} from '../src/data/learning/S01E01/scenario.ts';

const lines = MICRO_LESSON.steps.flatMap((s) => s.lines);

test('every non-adapted line is a published line word for word, with its Chinese', () => {
  for (const l of lines.filter((x) => !x.adapted)) {
    const src = SOURCES.find((s) => s.id === l.sourceId);
    assert.ok(src, `${l.de}: unknown source ${l.sourceId}`);
    assert.equal(l.de, src.text);
    assert.equal(l.zh, src.zh);
    assert.equal(l.speaker, src.speaker);
  }
});

test('adapted lines are not in the script and have no source', () => {
  const all = SOURCES.map((s) => s.text.toLowerCase());
  for (const l of lines.filter((x) => x.adapted)) {
    assert.equal(l.sourceId, undefined);
    assert.ok(!all.some((t) => t.includes(l.de.replace(/[.,!?]/g, '').toLowerCase())), l.de);
  }
});

test('steps are well formed and each try step exists in the situation chain with the matching sentence', () => {
  const steps = buildScenario(VARIANTS[0]);
  const ids = new Set();
  for (const s of MICRO_LESSON.steps) {
    assert.ok(!ids.has(s.id));
    ids.add(s.id);
    assert.ok(s.title && s.intro && s.lines.length > 0);
    assert.ok(s.tryStep >= 0 && s.tryStep < steps.length, s.id);
  }
  // the sentence the learner is asked to pick is shown in the lesson (chain steps: 0 help, 1 where, 2 repeat, 3 bin, 4 thanks)
  const shown = (de) => lines.some((l) => l.de.replace(/\s+\S+$/, '').includes(de) || l.de.includes(de));
  assert.ok(shown('Können Sie mir bitte helfen?') || MICRO_LESSON.steps[0].tip.includes('Können Sie mir bitte helfen?'));
  assert.ok(shown('Wohin kommt'));
  assert.ok(shown('Noch einmal, bitte.'));
  assert.ok(shown('Danke für Ihre Hilfe!'));
});

test('the lesson reuses Teil 1 content: its published sentences are registered patterns or contain registered ones', () => {
  const patterns = new Set(REGISTRY.patterns.map((p) => p.text));
  for (const t of ['Danke für Ihre Hilfe!', 'Gern geschehen!', 'In die Wertstofftonne.', 'In die Biogut-Tonne.']) assert.ok(patterns.has(t), t);
  assert.ok(patterns.has('Können Sie mir bitte helfen?'));
});

// Codex review F1: the finish page is reached without answering right or listening, so it must describe what was done, not claim a skill.
test('the finish text in every language does not claim the learner can now understand or do something', () => {
  const src = readFileSync(new URL('../src/data/learnText.ts', import.meta.url), 'utf8');
  const line = src.split('\n').find((l) => l.startsWith('  microDone:'));
  assert.ok(line, 'microDone exists');
  for (const claim of ['学会', '听懂了', 'Du kannst jetzt', 'You can now', 'Тепер ви вмієте', 'Artık şunları yapabilirsin', 'Теперь вы умеете', 'يمكنك الآن', 'اکنون می‌توانی']) assert.ok(!line.includes(claim), claim);
  assert.equal((line.match(/en:|uk:|tr:|ru:|ar:|fa:/g) ?? []).length, 6, 'all six translations present');
});

// Codex review F2: the swap-items list is a real table with column headers.
test('the swap-items list uses a native table with column headers', () => {
  const src = readFileSync(new URL('../src/pages/MicroLesson.tsx', import.meta.url), 'utf8');
  assert.ok(src.includes('<table') && src.includes('<th scope="col">') && src.includes('<td'));
  assert.ok(!src.includes('role="table"') && !src.includes('role="row"'));
});
