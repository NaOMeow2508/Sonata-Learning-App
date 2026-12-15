// Situation practice: ask for help → ask where an item goes → say you did not understand → read the answer → thank.
// One variant per item, so the same chain can be repeated with another object. `adapted` marks teaching texts that are NOT lines of the
// published script; the screen says so. Answers here never touch the learning store (they are practice, not recorded mastery).
import {shuffleOptions} from '../../../services/learnActions.ts';
import type {Rng} from '../../../services/learnActions.ts';

export type ScenarioStep = {id: string; prompt: string; options: string[]; answerIndex: number; adapted: boolean};
type Bin = 'paper' | 'recycling' | 'bio';

export const BINS: Record<Bin, {name: string; reply: string}> = {
  paper: {name: 'die Papiertonne', reply: 'In die Papiertonne.'},
  recycling: {name: 'die Wertstofftonne', reply: 'In die Wertstofftonne.'},
  bio: {name: 'die Biogut-Tonne', reply: 'In die Biogut-Tonne.'},
};

// published: the question and answer appear in the script (SC04) for this item.
export const VARIANTS: {id: string; zh: string; de: string; bin: Bin; published: boolean}[] = [
  {id: 'saftkarton', zh: '果汁盒', de: 'der Saftkarton', bin: 'recycling', published: true},
  {id: 'bananenschale', zh: '香蕉皮', de: 'die Bananenschale', bin: 'bio', published: true},
  {id: 'milchkarton', zh: '牛奶盒', de: 'der Milchkarton', bin: 'recycling', published: false},
  {id: 'plastiktuete', zh: '塑料袋', de: 'die Plastiktüte', bin: 'recycling', published: false},
  {id: 'joghurtbecher', zh: '酸奶杯', de: 'der Joghurtbecher', bin: 'recycling', published: false},
  {id: 'zeitung', zh: '报纸', de: 'die Zeitung', bin: 'paper', published: false},
];

export function buildScenario(variant: (typeof VARIANTS)[number], rng: Rng = Math.random): ScenarioStep[] {
  const bin = BINS[variant.bin];
  const step = (n: number, prompt: string, right: string, wrong: string[], adapted: boolean): ScenarioStep =>
    shuffleOptions({id: `scenario.${variant.id}.${n}`, prompt, options: [right, ...wrong], answerIndex: 0, adapted}, rng);
  return [
    step(1, '你想请旁边的工作人员帮忙，先礼貌地说：', 'Können Sie mir bitte helfen?', ['Hilf mir bitte!', 'Bleib bitte hier.'], false),
    step(2, `想问“${variant.zh}放哪里？”，应该说：`, `Wohin kommt ${variant.de}?`, [`Wo ist ${variant.de}?`, `Was ist ${variant.de}?`], !variant.published),
    step(3, '工作人员说得太快，你没听懂，可以说：', 'Noch einmal, bitte.', ['Gern geschehen!', 'Schau mal!'], true),
    step(4, `工作人员回答：“${bin.reply}” ${variant.zh}应该放进哪个桶？`, bin.name, Object.values(BINS).map((b) => b.name).filter((n) => n !== bin.name), !variant.published),
    step(5, '工作人员帮了你，你想感谢对方，说：', 'Danke für Ihre Hilfe!', ['Gern geschehen!', 'Auf Wiedersehen!'], false),
  ];
}
