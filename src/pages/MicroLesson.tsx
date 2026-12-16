import {useEffect, useState} from 'react';
import {ArrowRight, Eye} from 'lucide-react';
import {L} from '../data/learnText';
import {BINS, VARIANTS, buildScenario} from '../data/learning/S01E01/scenario.ts';
import {MICRO_LESSON} from '../data/learning/S01E01/microlesson.ts';
import {tz, tzPrompt} from '../data/learning/S01E01/teil1Tr.ts';
import SpeakButton from '../components/SpeakButton';
import type {PageProps} from '../types';

// One short lesson: read/listen, then one question per step. Only finishing the lesson is recorded (learning record).
export default function MicroLesson({t, lang, onDone, onExit, onScenario}: {t: PageProps['t']; lang: PageProps['lang']; onDone: () => void; onExit: () => void; onScenario: () => void}) {
  const steps = MICRO_LESSON.steps;
  const [i, setI] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [chain] = useState(() => buildScenario(VARIANTS[0])); // options are shuffled once per visit
  const finished = i >= steps.length;
  useEffect(() => { if (finished) onDone(); }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps -- once per finished lesson
  const go = (n: number) => { setI(n); setRevealed(false); setPicked(null); };

  if (i >= steps.length) return <section className="finish-card"><h1>{t(L.doneTitle)}</h1><p>{t(L.microDone)}</p><small className="learn-note">{t(L.recordNote)}</small>
    <div className="lesson-actions"><button className="primary purple" onClick={onScenario}>{t(L.scenario)}</button><button className="quiet-button" onClick={() => go(0)}>{t(L.again)}</button><button className="text-button" onClick={onExit}>{t(L.overview)}</button></div></section>;

  const s = steps[i];
  const q = s.tryStep === undefined ? undefined : chain[s.tryStep];
  const hide = !!s.listenFirst && !revealed;
  const answered = picked !== null;
  return <section className="quiz-card micro-card"><p className="learn-count"><bdi dir="ltr">{i + 1} / {steps.length}</bdi></p>
    <h2>{tz(s.title, lang)}</h2><p>{tz(s.intro, lang)}</p>{i === 0 && <small className="learn-note">{t(L.recordNote)}</small>}
    <ul className="micro-lines">{s.lines.map((l, k) => <li key={l.de}>
      {l.speaker && <b>{tz(l.speaker, lang)}</b>}
      {hide ? <span className="micro-hidden">{t(L.reply)} {k + 1}</span> : <p lang="de" className="flip-de micro-de">{l.de}</p>}
      <div className="flip-row"><SpeakButton text={l.de} lang="de" label={t(L.listen)}/>{hide && <button className="quiet-button" onClick={() => setRevealed(true)}><Eye size={16}/>{t(L.showText)}</button>}</div>
      {!hide && <small>{tz(l.zh, lang)}</small>}
      {l.adapted && <small className="learn-note">{t(L.adapted)}</small>}
    </li>)}</ul>
    {s.tip && <p className="flip-meta micro-tip"><b>{t(L.tipLabel)}</b> {tz(s.tip, lang)}</p>}
    {s.table && <table className="micro-table"><caption>{t(L.itemsTitle)}</caption><thead><tr><th scope="col">{t(L.colQuestion)}</th><th scope="col">{t(L.colAnswer)}</th><th scope="col">{t(L.colNote)}</th></tr></thead><tbody>{VARIANTS.map((v) => <tr key={v.id}><td lang="de">Wohin kommt {v.de}?</td><td lang="de">{BINS[v.bin].reply}</td><td>{tz(v.zh, lang)}{v.published ? '' : ` · ${t(L.adapted)}`}</td></tr>)}</tbody></table>}
    {lang === 'de' && <small className="learn-note">{t(L.glossNote)}</small>}
    {q && <div className="micro-try"><h3>{t(L.tryIt)}</h3><p>{tzPrompt(s.tryPrompt ?? q.prompt, lang)}</p>
      <div className="quiz-options">{q.options.map((o, n) => <button key={o} lang="de" disabled={answered && n !== picked && n !== q.answerIndex} aria-pressed={picked === n} className={`quiz-option ${answered && n === q.answerIndex ? 'right' : ''} ${answered && picked === n && n !== q.answerIndex ? 'incorrect' : ''}`} onClick={() => !answered && setPicked(n)}><span>{String.fromCharCode(65 + n)}</span>{o}</button>)}</div>
      {answered && <p className="quiz-feedback" role="status">{picked === q.answerIndex ? t(L.right) : `${t(L.answerIs)}${q.options[q.answerIndex]}`}</p>}</div>}
    <div className="lesson-actions">{(!q || answered) && <button className="primary purple" onClick={() => go(i + 1)}>{t(L.next)}<ArrowRight size={18}/></button>}<button className="text-button" onClick={onExit}>{t(L.overview)}</button></div></section>;
}
