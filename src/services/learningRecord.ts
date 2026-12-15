// "My learning record": one percentage from four equal parts (25% each): learned words, the lesson, the situation practice,
// and the share of quiz answers that were right. Pure; the screens only show what this returns.
import type {LearningStore} from './learningStore.ts';

export type LearningRecord = {
  percent: number;
  words: {done: number; total: number};
  micro: boolean;
  scenario: boolean;
  accuracy: {correct: number; answered: number};
};

export function learningRecord(store: LearningStore, wordIds: readonly string[]): LearningRecord {
  const done = wordIds.filter((id) => !!store.targets[`${id}:active`]).length;
  const {answered, correct, micro, scenario} = store.progress;
  const parts = [wordIds.length ? done / wordIds.length : 0, micro ? 1 : 0, scenario ? 1 : 0, answered ? correct / answered : 0];
  return {
    percent: Math.round((parts.reduce((a, b) => a + b, 0) / parts.length) * 100),
    words: {done, total: wordIds.length},
    micro,
    scenario,
    accuracy: {correct, answered},
  };
}
