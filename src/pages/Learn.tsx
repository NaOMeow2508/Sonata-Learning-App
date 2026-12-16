import './AdultLearning.css';
import './Learn.css';
import {useEffect, useMemo, useRef, useState} from 'react';
import {ArrowRight} from 'lucide-react';
import {L} from '../data/learnText';
import {REGISTRY} from '../data/learning/registry.ts';
import type {Source, Tier} from '../data/learning/types.ts';
import MicroLesson from './MicroLesson';
import {VARIANTS, buildScenario} from '../data/learning/S01E01/scenario.ts';
import SpeakButton from '../components/SpeakButton';
import LearningRecordView from '../components/LearningRecordView';
import WordDeck from '../components/WordDeck';
import QuizRun from '../components/QuizRun';
import type {RunItem} from '../components/QuizRun';
import {loadStore, updateStore} from '../services/learningStore.ts';
import type {LearningStore} from '../services/learningStore.ts';
import {storage} from '../services/learningStorage.ts';
import {applyAnswer, isLearned, learnedQuizzes, markDone, pickExample, practiceRound, reviewItems, toggleActive, toggleFavorite} from '../services/learnActions.ts';
import {chime} from '../services/sfx.ts';
import {backGuard} from '../services/backGuard.ts';
import {teachingText} from '../services/learningRegistry.ts';
import {tz, tzPrompt} from '../data/learning/S01E01/teil1Tr.ts';
import {localToday} from '../services/review.ts';
import type {PageProps} from '../types';

type Scope = Tier | 'all';
type Entry = {id: string; tier: Tier; front: string; plural: string; zh: string; note: string; forms: string; example?: Source; scene: string; isPattern: boolean};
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

export default function Learn({t, lang}: PageProps) {
  const [state, setState] = useState(() => loadStore(storage(), new Date()));
  const [view, setView] = useState<View>('home');
  // The top "Back" button leaves a sub-screen (word book, lesson, practice) for this overview before it leaves the page.
  useEffect(() => {
    backGuard.current = view === 'home' ? null : () => { setView('home'); return true; };
    return () => { backGuard.current = null; };
  }, [view]);
  const seen = useRef(new Set<string>()); // targets shown in practice rounds this visit, so rounds do not repeat
  const missed = useRef(new Set<string>()); // targets answered wrong in practice and not yet answered right: asked first in the next round
  const [filter, setFilter] = useState<Filter>('all');
  const [scope, setScope] = useState<Scope>('core');
  const [session, setSession] = useState<{items: RunItem[]; key: number}>({items: [], key: 0});
  const store = state.store;
  // Meanings, hints and example translations follow the interface language (Chinese is the source text).
  const entries = useMemo(() => ENTRIES.map((e) => ({...e, zh: tz(e.zh, lang), note: tz(e.note, lang), example: e.example && {...e.example, zh: tz(e.example.zh, lang)}})), [lang]);
  const today = localToday(new Date());
  const act = (fn: (d: LearningStore, today: string) => void) => setState(updateStore(storage(), new Date(), fn));

  // The round's questions are fixed when it starts, so answering does not reshuffle what is left.
  const inScope = (tier: Tier) => scope === 'all' || tier === scope;
  const scoped = entries.filter((e) => inScope(e.tier));
  const scopedQuizzes = REGISTRY.quizzes.filter((q) => inScope(TIER_OF.get(q.targetId.replace(/:passive$/, ''))!));
  const start = (v: Run) => {
    const items: RunItem[] = v === 'review' ? reviewItems(REGISTRY.quizzes, store, today) : v === 'practice' ? practiceRound(learnedQuizzes(scopedQuizzes, store), store, seen.current, undefined, undefined, missed.current) : buildScenario(VARIANTS[Math.floor(Math.random() * VARIANTS.length)]);
    setSession((s) => ({items, key: s.key + 1}));
    setView(v);
  };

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
  const glossNote = lang === 'de' && <small className="learn-note">{t(L.glossNote)}</small>;
  const homeButton = <button className="text-button" onClick={() => setView('home')}>{t(L.overview)}</button>;
  const warning = !state.saveOk && <p className="storage-warning" role="alert">{t(L.storageWarning)}</p>;

  if (view === 'practice' || view === 'review' || view === 'scenario') {
    const items = session.items;
    return <><div className="page-heading"><span className="eyebrow">{t(L.eyebrow)}</span><h1>{t(view === 'review' ? L.review : view === 'scenario' ? L.scenario : L.practice)}</h1></div>{warning}
      {items.length === 0 ? <section className="info-card"><p>{t(view === 'practice' ? L.practiceEmpty : L.reviewNo)}</p></section> :
        <QuizRun key={`${view}-${session.key}`} items={items} t={t} tp={(s) => tzPrompt(s, lang)} onAnswer={(targetId, ok) => { if (view !== 'scenario' && targetId) { if (view === 'practice') { if (ok) missed.current.delete(targetId); else missed.current.add(targetId); } act((d, day) => applyAnswer(d, day, targetId, ok, view)); } }} onDone={view === 'scenario' ? () => act((d) => markDone(d, 'scenario')) : undefined} next={view === 'scenario' ? {label: L.scenarioDone, run: () => start('practice')} : undefined} onAgain={() => start(view)} onExit={() => setView('home')}/>}
      <div className="lesson-actions">{homeButton}</div></>;
  }

  if (view === 'micro') return <><div className="page-heading"><span className="eyebrow">{t(L.eyebrow)}</span><h1>{t(L.micro)}</h1></div>{warning}<MicroLesson t={t} lang={lang} onDone={() => act((d) => markDone(d, 'micro'))} onExit={() => setView('home')} onScenario={() => start('scenario')}/></>;

  if (view === 'words') {
    const list = scoped.filter(pass[filter]);
    const filters: [Filter, typeof L.all][] = [['all', L.all], ['words', L.wordsFilter], ['phrases', L.phrasesFilter], ['saved', L.savedFilter], ['wrong', L.wrongFilter]];
    const learnedNow = scoped.filter((e) => isLearned(store, e.id)).length;
    const allLearned = scoped.length > 0 && learnedNow === scoped.length;
    return <><div className="page-heading"><span className="eyebrow">{t(L.eyebrow)}</span><h1>{t(L.words)}</h1>{glossNote}</div>{warning}{scopePicker}
      <div className="learn-filters" role="group" aria-label={t(L.words)}>{filters.map(([id, label]) => <button key={id} className={filter === id ? 'active' : ''} aria-pressed={filter === id} onClick={() => setFilter(id)}>{t(label)}</button>)}</div>
      <p className="learn-count" role="status">{t(L.learnedCount)} <bdi dir="ltr">{learnedNow} / {scoped.length}</bdi></p>
      {list.length === 0 ? <p className="learn-empty">{t(L.empty)}</p> : <WordDeck key={`${scope}-${filter}`} list={list} t={t} rtl={lang === 'ar' || lang === 'fa'} isSaved={(id) => store.favorites.includes(id)} isLearned={(id) => isLearned(store, id)} onSave={(id) => act((d) => toggleFavorite(d, id))} onSay={(id) => { if (!isLearned(store, id)) chime(); act((d, day) => toggleActive(d, day, id)); }}/>}
      {allLearned && <section className="info-card learn-ready" role="status"><p>{t(L.allLearned)}</p><button className="primary purple" onClick={() => setView('micro')}>{t(L.startLesson)}<ArrowRight size={18}/></button></section>}
      <div className="lesson-actions">{homeButton}</div></>;
  }

  return <><div className="page-heading"><span className="eyebrow">{t(L.eyebrow)}</span><h1>{t(L.title)}</h1><p>{t(L.intro)}</p></div>{warning}
    <div className="adult-layout"><section className="lesson-feature"><span className="tag lavender">Teil 2</span>{scopePicker}
      <LearningRecordView store={store} t={t}/>
      <div className="learn-actions"><button className="primary purple" onClick={() => setView('words')}>{t(L.words)}<ArrowRight size={18}/></button><button className="quiet-button" onClick={() => start('practice')}>{t(L.practice)}</button><button className="quiet-button" onClick={() => setView('micro')}>{t(L.micro)}</button><button className="quiet-button" onClick={() => start('scenario')}>{t(L.scenario)}</button><button className="quiet-button" onClick={() => start('review')}>{t(L.review)} · {t(due.length ? L.reviewYes : L.reviewNo)}</button></div>
      <small className="learn-note">{t(L.microHint)}</small><small className="learn-note">{t(L.scenarioHint)}</small><small className="learn-note">{t(L.draft)}</small>{glossNote}</section></div>
</>
}
