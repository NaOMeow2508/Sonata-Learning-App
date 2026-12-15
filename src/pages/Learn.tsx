import './AdultLearning.css';
import './Learn.css';
import {useRef, useState} from 'react';
import {ArrowRight, Check, Heart, RotateCcw} from 'lucide-react';
import {L} from '../data/learnText';
import {REGISTRY} from '../data/learning/registry.ts';
import type {Source, Tier} from '../data/learning/types.ts';
import MicroLesson from './MicroLesson';
import {VARIANTS, buildScenario} from '../data/learning/S01E01/scenario.ts';
import SpeakButton from '../components/SpeakButton';
import {holdingStorage, loadStore, updateStore} from '../services/learningStore.ts';
import type {LearningStore, StorageLike} from '../services/learningStore.ts';
import {applyAnswer, pickExample, practiceRound, reviewItems, toggleActive, toggleFavorite} from '../services/learnActions.ts';
import {teachingText} from '../services/learningRegistry.ts';
import {localToday} from '../services/review.ts';
import type {PageProps} from '../types';

type Scope = Tier | 'all';
type Entry = {id: string; tier: Tier; front: string; plural: string; zh: string; note: string; forms: string; example?: Source; scene: string; isPattern: boolean};
type RunItem = {id: string; targetId?: string; prompt: string; options: string[]; answerIndex: number; adapted?: boolean};
type Run = 'practice' | 'review' | 'scenario';
type View = 'home' | 'words' | 'micro' | Run;
type Filter = 'all' | 'words' | 'phrases' | 'saved' | 'wrong';

const sources = new Map(REGISTRY.sources.map((s) => [s.id, s]));
const sceneOf = (ids: string[]) => ids[0].split('.')[2];
const ENTRIES: Entry[] = [
  ...REGISTRY.lexemes.map((l) => ({
    id: l.id,
    tier: l.tier,
    front: teachingText(l),
    plural: l.plural ? `die ${l.plural}` : '',
    zh: l.senseNote.zh,
    note: l.note ?? '',
    forms: l.forms.some((f) => f.toLowerCase() !== l.lemma.toLowerCase()) ? l.forms.join(', ') : '',
    example: pickExample(l.sourceIds, sources, l.exampleSourceId),
    scene: sceneOf(l.sourceIds),
    isPattern: false,
  })),
  ...REGISTRY.patterns.map((p) => ({id: p.id, tier: p.tier, front: p.text, plural: '', zh: p.zh, note: p.note, forms: '', example: pickExample(p.sourceIds, sources), scene: sceneOf(p.sourceIds), isPattern: true})),
];

const TIER_OF = new Map(ENTRIES.map((e) => [e.id, e.tier]));

// localStorage can throw on access in strict privacy modes; fall back to a store that never saves.
const memory: StorageLike = {getItem: () => null, setItem: () => { throw new Error('storage unavailable'); }};
// holdingStorage keeps unsaved changes in memory so several actions in one visit all survive a failing write.
let held: StorageLike | undefined;
function storage(): StorageLike {
  held ??= holdingStorage((() => { try { return localStorage; } catch { return memory; } })());
  return held;
}

export default function Learn({p, go, t, lang}: PageProps) {
  const [state, setState] = useState(() => loadStore(storage(), new Date()));
  const [view, setView] = useState<View>('home');
  const seen = useRef(new Set<string>()); // targets shown in practice rounds this visit, so rounds do not repeat
  const [filter, setFilter] = useState<Filter>('all');
  const [scope, setScope] = useState<Scope>('core');
  const [session, setSession] = useState<{items: RunItem[]; key: number}>({items: [], key: 0});
  const store = state.store;
  const today = localToday(new Date());
  const act = (fn: (d: LearningStore, today: string) => void) => setState(updateStore(storage(), new Date(), fn));

  // The round's questions are fixed when it starts, so answering does not reshuffle what is left.
  const inScope = (tier: Tier) => scope === 'all' || tier === scope;
  const scoped = ENTRIES.filter((e) => inScope(e.tier));
  const scopedQuizzes = REGISTRY.quizzes.filter((q) => inScope(TIER_OF.get(q.targetId.replace(/:passive$/, ''))!));
  const start = (v: Run) => {
    const items: RunItem[] = v === 'review' ? reviewItems(REGISTRY.quizzes, store, today) : v === 'practice' ? practiceRound(scopedQuizzes, store, seen.current) : buildScenario(VARIANTS[Math.floor(Math.random() * VARIANTS.length)]);
    setSession((s) => ({items, key: s.key + 1}));
    setView(v);
  };

  const known = scoped.filter((e) => store.targets[`${e.id}:passive`]?.stage === 'recognized').length;
  const due = reviewItems(REGISTRY.quizzes, store, today);
  const wrongRefs = new Set(Object.keys(store.wrong).map((k) => k.replace(/:passive$/, '')));
  const pass: Record<Filter, (e: Entry) => boolean> = {
    all: () => true,
    words: (e) => !e.isPattern,
    phrases: (e) => e.isPattern,
    saved: (e) => store.favorites.includes(e.id),
    wrong: (e) => wrongRefs.has(e.id),
  };
  const tierNames: [Scope, typeof L.all][] = [['core', L.tierCore], ['theme', L.tierTheme], ['story', L.tierStory], ['all', L.all]];
  const hints: Record<Scope, typeof L.all | null> = {core: L.tierCoreHint, theme: L.tierThemeHint, story: L.tierStoryHint, all: null};
  const scopePicker = <div className="learn-scope"><span id="scope-label">{t(L.tierTitle)}</span><div className="learn-filters" role="group" aria-labelledby="scope-label">{tierNames.map(([id, label]) => <button key={id} className={scope === id ? 'active' : ''} aria-pressed={scope === id} onClick={() => setScope(id)}>{t(label)}</button>)}</div>{hints[scope] && <small className="learn-note">{t(hints[scope]!)}</small>}</div>;
  const glossNote = lang !== 'zh' && <small className="learn-note">{t(L.glossNote)}</small>;
  const homeButton = <button className="text-button" onClick={() => setView('home')}>{t(L.overview)}</button>;
  const warning = !state.saveOk && <p className="storage-warning" role="alert">{t(L.storageWarning)}</p>;

  if (view === 'practice' || view === 'review' || view === 'scenario') {
    const items = session.items;
    return <><div className="page-heading"><span className="eyebrow">{t(L.eyebrow)}</span><h1>{t(view === 'review' ? L.review : view === 'scenario' ? L.scenario : L.practice)}</h1></div>{warning}
      {items.length === 0 ? <section className="info-card"><p>{t(L.reviewNo)}</p></section> :
        <QuizRun key={`${view}-${session.key}`} items={items} t={t} onAnswer={(targetId, ok) => { if (view !== 'scenario' && targetId) act((d, day) => applyAnswer(d, day, targetId, ok, view)); }} onAgain={() => start(view)} onExit={() => setView('home')}/>}
      <div className="lesson-actions">{homeButton}</div></>;
  }

  if (view === 'micro') return <><div className="page-heading"><span className="eyebrow">{t(L.eyebrow)}</span><h1>{t(L.micro)}</h1></div><MicroLesson t={t} lang={lang} onExit={() => setView('home')} onScenario={() => start('scenario')}/></>;

  if (view === 'words') {
    const list = scoped.filter(pass[filter]);
    const filters: [Filter, typeof L.all][] = [['all', L.all], ['words', L.wordsFilter], ['phrases', L.phrasesFilter], ['saved', L.savedFilter], ['wrong', L.wrongFilter]];
    return <><div className="page-heading"><span className="eyebrow">{t(L.eyebrow)}</span><h1>{t(L.words)}</h1>{glossNote}</div>{warning}{scopePicker}
      <div className="learn-filters" role="group" aria-label={t(L.words)}>{filters.map(([id, label]) => <button key={id} className={filter === id ? 'active' : ''} aria-pressed={filter === id} onClick={() => setFilter(id)}>{t(label)}</button>)}</div>
      {list.length === 0 ? <p className="learn-empty">{t(L.empty)}</p> : <ul className="flip-list">{list.map((e) => <li key={e.id}><FlipCard entry={e} t={t} saved={store.favorites.includes(e.id)} sayable={!!store.targets[`${e.id}:active`]} onSave={() => act((d) => toggleFavorite(d, e.id))} onSay={() => act((d, day) => toggleActive(d, day, e.id))}/></li>)}</ul>}
      <div className="lesson-actions">{homeButton}</div></>;
  }

  const total = scoped.length;
  return <><div className="page-heading"><span className="eyebrow">{t(L.eyebrow)}</span><h1>{t(L.title)}</h1><p>{t(L.intro)}</p></div>{warning}
    <div className="adult-layout"><section className="lesson-feature"><span className="tag lavender">Teil 1</span>{scopePicker}
      <div className="record-number">{known}<span> / {total}</span></div><p>{t(L.known)}</p>
      <div className="progress-bar"><span style={{width: `${known / total * 100}%`}}/></div>
      <div className="learn-actions"><button className="primary purple" onClick={() => setView('words')}>{t(L.words)}<ArrowRight size={18}/></button><button className="quiet-button" onClick={() => start('practice')}>{t(L.practice)}</button><button className="quiet-button" onClick={() => setView('micro')}>{t(L.micro)}</button><button className="quiet-button" onClick={() => start('scenario')}>{t(L.scenario)}</button><button className="quiet-button" onClick={() => start('review')}>{t(L.review)} · {t(due.length ? L.reviewYes : L.reviewNo)}</button></div>
      <small className="learn-note">{t(L.microHint)}</small><small className="learn-note">{t(L.scenarioHint)}</small><small className="learn-note">{t(L.draft)}</small>{glossNote}</section></div>
    <div className="learn-modules"><section className="info-card learn-soon"><h3>{t(L.part2)}</h3><p>{t(L.soon)}</p></section>
      <section className="info-card"><h3>{t(L.part3)}</h3><p>{p.adult.completed ? t(L.completed) : ''}</p><button className="quiet-button" onClick={() => go('lesson')}>{t(L.open)}</button></section></div></>;
}

function FlipCard({entry, t, saved, sayable, onSave, onSay}: {entry: Entry; t: PageProps['t']; saved: boolean; sayable: boolean; onSave: () => void; onSay: () => void}) {
  const [back, setBack] = useState(false);
  const ex = entry.example;
  return <article className="flip-card">
    <div className="flip-face" hidden={back}><p className="flip-de" lang="de">{entry.front}{entry.plural && <small> – {entry.plural}</small>}</p><div className="flip-row"><SpeakButton text={entry.front} lang="de" label={t(L.listen)}/><button className="quiet-button" onClick={() => setBack(true)}>{t(L.flip)}<RotateCcw size={16}/></button></div></div>
    <div className="flip-face flip-back" hidden={!back}><p className="flip-zh">{entry.zh}</p>
      {entry.note && <p className="flip-meta">{entry.note}</p>}
      {entry.forms && <p className="flip-meta">{t(L.forms)}: <span lang="de">{entry.forms}</span></p>}
      {ex && <p className="flip-example"><b>{t(ex.text.split(/\s+/).length < 3 ? L.fragment : L.example)}</b> <span lang="de">{ex.text}</span><br/><small>{ex.zh} · {ex.scene}</small></p>}
      <div className="flip-row"><button className="quiet-button" aria-pressed={saved} onClick={onSave}><Heart size={16} fill={saved ? 'currentColor' : 'none'}/>{t(saved ? L.saved : L.save)}</button><button className="quiet-button" aria-pressed={sayable} onClick={onSay}><Check size={16}/>{t(L.canSay)}</button><button className="quiet-button" onClick={() => setBack(false)}>{t(L.flipBack)}<RotateCcw size={16}/></button></div></div>
  </article>;
}

function QuizRun({items, t, onAnswer, onAgain, onExit}: {items: RunItem[]; t: PageProps['t']; onAnswer: (targetId: string | undefined, ok: boolean) => void; onAgain: () => void; onExit: () => void}) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  if (i >= items.length) return <section className="finish-card"><h1>{t(L.doneTitle)}</h1><p>{t(L.score)} {right} / {items.length}</p><div className="lesson-actions"><button className="primary purple" onClick={onAgain}>{t(L.again)}</button><button className="text-button" onClick={onExit}>{t(L.overview)}</button></div></section>;
  const q = items[i];
  const answered = picked !== null;
  const pick = (n: number) => {
    if (answered) return;
    setPicked(n);
    const ok = n === q.answerIndex;
    if (ok) setRight((r) => r + 1);
    onAnswer(q.targetId, ok);
  };
  return <section className="quiz-card"><p className="learn-count">{i + 1} / {items.length}</p><h2>{q.prompt}</h2>{q.adapted && <small className="learn-note">{t(L.adapted)}</small>}
    <div className="quiz-options">{q.options.map((o, n) => <button key={o} lang="de" disabled={answered && n !== picked && n !== q.answerIndex} aria-pressed={picked === n} className={`quiz-option ${answered && n === q.answerIndex ? 'right' : ''} ${answered && picked === n && n !== q.answerIndex ? 'incorrect' : ''}`} onClick={() => pick(n)}><span>{String.fromCharCode(65 + n)}</span>{o}</button>)}</div>
    {answered && <p className="quiz-feedback" role="status">{picked === q.answerIndex ? t(L.right) : `${t(L.answerIs)}${q.options[q.answerIndex]}`}</p>}
    {answered && <div className="lesson-actions"><button className="primary purple" onClick={() => { setI(i + 1); setPicked(null); }}>{t(L.next)}<ArrowRight size={18}/></button></div>}</section>;
}
