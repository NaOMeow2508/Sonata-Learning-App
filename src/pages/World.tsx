import {useEffect, useRef, useState} from 'react';
import type {FormEvent} from 'react';
import {ArrowRight, Check, Medal, Trash2} from 'lucide-react';
import {L} from '../data/learnText';
import {W} from '../data/worldText';
import WordDeck from '../components/WordDeck';
import type {DeckEntry} from '../components/WordDeck';
import QuizRun from '../components/QuizRun';
import type {RunItem} from '../components/QuizRun';
import {storage} from '../services/learningStorage.ts';
import {backGuard} from '../services/backGuard.ts';
import {chime} from '../services/sfx.ts';
import {ARTICLES, MEDAL_MIN, POS_LIST, PRONOUNS, addWord, buildQuestions, finishPractice, loadWorld, makeWord, removeWord, saveWorld, shown, toggleLearned, worldRound} from '../services/worldStore.ts';
import type {Article, OwnWord, Pos, WordError, WorldStore} from '../services/worldStore.ts';
import type {PageProps} from '../types';

type View = 'home' | 'add' | 'cards' | 'practice';
const blank = {de: '', tr: '', article: '' as Article | '', plural: '', noPlural: false, forms: PRONOUNS.map(() => '')};
const newId = () => (Date.now().toString(36) + Math.random().toString(36).slice(2, 7)).slice(0, 24);

export default function World({t, lang}: PageProps) {
  const [loaded] = useState(() => loadWorld(storage()));
  const [world, setWorld] = useState<WorldStore>(loaded.world);
  const [saveOk, setSaveOk] = useState(loaded.saveOk); // false again when the book could not be read or was broken, or an earlier save is still only in memory
  const [view, setView] = useState<View>('home');
  const [pos, setPos] = useState<Pos>('noun');
  const [form, setForm] = useState(blank);
  const [error, setError] = useState<WordError | null>(null);
  const [added, setAdded] = useState(false);
  const [sure, setSure] = useState<string | null>(null);
  const [run, setRun] = useState<{key: number; items: RunItem[]}>({key: 0, items: []});
  const [finished, setFinished] = useState(false);
  const seen = useRef(new Set<string>());
  const missed = useRef(new Set<string>());
  const rtl = lang === 'ar' || lang === 'fa';

  useEffect(() => {
    backGuard.current = view === 'home' ? null : () => { setView('home'); return true; };
    return () => { backGuard.current = null; };
  }, [view]);

  const change = (fn: (s: WorldStore) => WorldStore) => {
    const next = fn(world);
    setSaveOk(saveWorld(storage(), next));
    setWorld(next);
  };
  const warning = !saveOk && <p className="storage-warning" role="alert">{t(W.saveWarning)}</p>;
  const homeButton = <button className="text-button" onClick={() => setView('home')}>{t(L.overview)}</button>;
  const head = (title: Parameters<typeof t>[0]) => <div className="page-heading"><span className="eyebrow">{t(W.eyebrow)}</span><h1>{t(title)}</h1></div>;
  const set = <K extends keyof typeof blank>(k: K, v: (typeof blank)[K]) => { setForm((f) => ({...f, [k]: v})); setError(null); setAdded(false); };

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    const r = makeWord({pos, ...form}, world.words, newId());
    if (!r.ok) { setError(r.error); setAdded(false); return; }
    change((s) => addWord(s, r.word));
    setForm(blank); setError(null); setAdded(true);
  };

  const startPractice = () => {
    const items = worldRound(world.words, seen.current, missed.current);
    if (!items.length) return;
    setRun((r) => ({items, key: r.key + 1}));
    setFinished(false);
    setView('practice');
  };

  if (view === 'practice') return <>{head(W.practiceTitle)}{warning}
    <p className="learn-note">{t(W.practiceHint)}</p>
    {finished && world.medal && <section className="info-card world-medal" role="status"><Medal size={22}/><p>{t(W.medalGot)}</p></section>}
    <QuizRun key={run.key} items={run.items} t={t} onDone={() => { setFinished(true); change(finishPractice); }}
      onAnswer={(id, ok) => { if (id) { if (ok) missed.current.delete(id); else missed.current.add(id); } }}
      onAgain={() => { const items = worldRound(world.words, seen.current, missed.current); if (!items.length) { setView('home'); return; } setRun((r) => ({items, key: r.key + 1})); setFinished(false); }}
      onExit={() => setView('home')}/>
    <small className="learn-note">{t(W.notCounted)}</small></>;

  if (view === 'cards') {
    const list: DeckEntry[] = world.words.map((w) => ({
      id: w.id, front: shown(w), plural: w.pos === 'noun' && w.plural ? `die ${w.plural}` : '', zh: w.tr, note: t(W.pos[w.pos]),
      forms: w.forms ? PRONOUNS.map((p, i) => `${p} ${w.forms![i]}`).join(' · ') : '', scene: '',
    }));
    return <>{head(W.cards)}{warning}
      {list.length === 0 ? <p className="learn-empty">{t(W.cardsEmpty)}</p> : <WordDeck key={list.length} list={list} t={t} rtl={rtl} isLearned={(id) => !!world.words.find((w) => w.id === id)?.learned}
        onSay={(id) => { if (!world.words.find((w) => w.id === id)?.learned) chime(); change((s) => toggleLearned(s, id)); }}/>}
      <div className="lesson-actions">{homeButton}</div></>;
  }

  if (view === 'add') {
    const err = error && <p className="form-error" role="alert">{t(W.errors[error])}</p>;
    return <>{head(W.add)}{warning}
      <form className="world-form info-card" onSubmit={submit} noValidate>
        <fieldset className="world-pos"><legend>{t(W.posLabel)}</legend>
          {POS_LIST.map((p) => <label key={p} className={pos === p ? 'active' : ''}><input type="radio" name="pos" checked={pos === p} onChange={() => { setPos(p); setError(null); setAdded(false); }}/>{t(W.pos[p])}</label>)}</fieldset>
        <label className="world-field">{t(pos === 'verb' ? W.deVerb : pos === 'noun' ? W.deNoun : W.deLabel)}
          <input lang="de" autoComplete="off" maxLength={40} value={form.de} onChange={(e) => set('de', e.target.value)}/></label>
        {pos === 'noun' && <>
          <fieldset className="world-pos"><legend>{t(W.article)}</legend>
            {ARTICLES.map((a) => <label key={a} className={form.article === a ? 'active' : ''}><input type="radio" name="article" checked={form.article === a} onChange={() => set('article', a)}/>{a}</label>)}</fieldset>
          <label className="world-field">{t(W.plural)}
            <input lang="de" autoComplete="off" maxLength={40} disabled={form.noPlural} value={form.plural} onChange={(e) => set('plural', e.target.value)}/></label>
          <label className="world-check"><input type="checkbox" checked={form.noPlural} onChange={(e) => set('noPlural', e.target.checked)}/>{t(W.noPlural)}</label></>}
        {pos === 'verb' && <fieldset className="world-forms"><legend>{t(W.forms)}</legend>
          {PRONOUNS.map((p, i) => <label key={p}><span lang="de">{p}</span><input lang="de" autoComplete="off" maxLength={40} value={form.forms[i]} onChange={(e) => set('forms', form.forms.map((f, j) => (j === i ? e.target.value : f)))}/></label>)}</fieldset>}
        <label className="world-field">{t(W.trLabel)}
          <input autoComplete="off" maxLength={40} value={form.tr} onChange={(e) => set('tr', e.target.value)}/></label>
        {err}{added && <p className="form-ok" role="status"><Check size={14}/>{t(W.done)}</p>}
        <button className="primary purple" type="submit">{t(W.submit)}<ArrowRight size={18}/></button>
        <small className="learn-note">{t(W.checkNote)}</small>
      </form>
      <h2 className="world-list-title">{t(W.added)} · {world.words.length}</h2>
      {world.words.length === 0 ? <p className="learn-empty">{t(W.empty)}</p> : <ul className="world-list">{world.words.map((w: OwnWord) => <li key={w.id}>
        <span><b lang="de">{shown(w)}</b>{w.plural ? <small lang="de"> – die {w.plural}</small> : null} <em>{w.tr}</em><small> · {t(W.pos[w.pos])}</small></span>
        {sure === w.id
          ? <button className="quiet-button" onClick={() => { change((s) => removeWord(s, w.id)); setSure(null); }}>{t(W.removeSure)}</button>
          : <button className="icon-button" aria-label={`${t(W.remove)} ${w.de}`} onClick={() => setSure(w.id)}><Trash2 size={16}/></button>}
      </li>)}</ul>}
      <div className="lesson-actions">{homeButton}</div></>;
  }

  const learnedN = world.words.filter((w) => w.learned).length;
  const canPractice = buildQuestions(world.words).length > 0;
  const enough = world.words.length >= 3 && learnedN > 0; // enough words marked, but maybe too few different answers to ask
  return <>{head(W.myWords)}{warning}
    <div className="page-heading"><p>{t(W.intro)}</p></div>
    <div className="adult-layout"><section className="lesson-feature"><span className="tag lavender">Teil 3</span>
      <h3>{t(W.ideasTitle)}</h3><ul className="world-ideas"><li>{t(W.idea1)}</li><li>{t(W.idea2)}</li><li>{t(W.idea3)}</li></ul>
      <p className="learn-count" role="status">{t(W.added)} {world.words.length} · {t(L.learnedCount)} <bdi dir="ltr">{learnedN} / {world.words.length}</bdi></p>
      <div className="learn-actions"><button className="primary purple" onClick={() => setView('add')}>{t(W.add)}<ArrowRight size={18}/></button>
        <button className="quiet-button" disabled={!world.words.length} onClick={() => setView('cards')}>{t(W.cards)}</button>
        <button className="quiet-button" disabled={!canPractice} onClick={startPractice}>{t(W.practice)}</button></div>
      {!canPractice && <small className="learn-note">{t(enough ? W.needDifferent : W.needMore)}</small>}
      <section className="world-medal-state"><Medal size={20}/><div><b>{t(W.medal)}</b> · {t(world.medal ? W.gotIt : W.notYet)}<br/><small>{t(world.medal ? W.medalState : W.medalHint)}</small></div></section>
      <small className="learn-note">{t(W.notCounted)}</small><small className="learn-note">{t(W.checkNote)}</small></section></div></>;
}
