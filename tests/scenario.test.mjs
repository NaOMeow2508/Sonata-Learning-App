import {test} from 'node:test';
import assert from 'node:assert/strict';
import {VARIANTS, BINS, buildScenario} from '../src/data/learning/S01E01/scenario.ts';
import {REGISTRY} from '../src/data/learning/registry.ts';
import {SOURCES} from '../src/data/learning/S01E01/sources.ts';
import {tokens, containsSeq} from '../src/services/learningRegistry.ts';

const fromScript = (text) => SOURCES.some((s) => containsSeq(tokens(s.text), tokens(text)));

test('every variant builds the five-step chain with one right option per step', () => {
  assert.equal(VARIANTS.length, 6);
  for (const v of VARIANTS) {
    const steps = buildScenario(v);
    assert.equal(steps.length, 5);
    for (const s of steps) {
      assert.equal(s.options.length, 3);
      assert.equal(new Set(s.options).size, 3);
      assert.ok(s.answerIndex >= 0 && s.answerIndex < 3);
    }
  }
});

test('the right options are the intended sentences and the answer follows the item', () => {
  for (const v of VARIANTS) {
    const s = buildScenario(v);
    const right = s.map((x) => x.options[x.answerIndex]);
    assert.deepEqual(right, ['Können Sie mir bitte helfen?', `Wohin kommt ${v.de}?`, 'Noch einmal, bitte.', BINS[v.bin].name, 'Danke für Ihre Hilfe!']);
    assert.ok(s[3].prompt.includes(BINS[v.bin].reply));
  }
});

test('texts taken from the script are really in it; everything else is flagged as adapted', () => {
  const patterns = new Set(REGISTRY.patterns.map((p) => p.text));
  for (const v of VARIANTS) {
    const s = buildScenario(v);
    assert.ok(patterns.has(s[0].options[s[0].answerIndex]) && !s[0].adapted);
    assert.ok(patterns.has(s[4].options[s[4].answerIndex]) && !s[4].adapted);
    assert.equal(s[2].adapted, true); // "Noch einmal, bitte." is not in the script
    assert.equal(fromScript('Noch einmal, bitte.'), false);
    assert.equal(s[1].adapted, !v.published);
    assert.equal(s[3].adapted, !v.published);
    if (v.published) {
      assert.ok(fromScript(`Wohin kommt ${v.de}?`), v.id);
      assert.ok(fromScript(BINS[v.bin].reply), v.id);
    }
  }
});
