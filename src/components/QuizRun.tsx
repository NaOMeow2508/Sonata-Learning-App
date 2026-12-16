import {useEffect, useState} from 'react';
import {ArrowRight} from 'lucide-react';
import {L} from '../data/learnText';
import type {PageProps} from '../types';

export type RunItem = {id: string; targetId?: string; prompt: string; options: string[]; answerIndex: number; adapted?: boolean};
export default function QuizRun({items, t, tp, onAnswer, onDone, next, onAgain, onExit}: {items: RunItem[]; t: PageProps['t']; tp?: (prompt: string) => string; onAnswer: (targetId: string | undefined, ok: boolean) => void; onDone?: () => void; next?: {label: typeof L.all; run: () => void}; onAgain: () => void; onExit: () => void}) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const finished = i >= items.length;
  useEffect(() => { if (finished) onDone?.(); }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps -- once per finished run
  if (finished) return <section className="finish-card"><h1>{t(L.doneTitle)}</h1><p>{t(L.score)} <bdi dir="ltr">{right} / {items.length}</bdi></p><div className="lesson-actions">{next && <button className="primary purple" onClick={next.run}>{t(next.label)}<ArrowRight size={18}/></button>}<button className={next ? 'quiet-button' : 'primary purple'} onClick={onAgain}>{t(L.again)}</button><button className="text-button" onClick={onExit}>{t(L.overview)}</button></div></section>;
  const q = items[i];
  const answered = picked !== null;
  const pick = (n: number) => {
    if (answered) return;
    setPicked(n);
    const ok = n === q.answerIndex;
    if (ok) setRight((r) => r + 1);
    onAnswer(q.targetId, ok);
  };
  return <section className="quiz-card"><p className="learn-count"><bdi dir="ltr">{i + 1} / {items.length}</bdi></p><h2>{tp ? tp(q.prompt) : q.prompt}</h2>{q.adapted && <small className="learn-note">{t(L.adapted)}</small>}
    <div className="quiz-options">{q.options.map((o, n) => <button key={o} lang="de" disabled={answered && n !== picked && n !== q.answerIndex} aria-pressed={picked === n} className={`quiz-option ${answered && n === q.answerIndex ? 'right' : ''} ${answered && picked === n && n !== q.answerIndex ? 'incorrect' : ''}`} onClick={() => pick(n)}><span>{String.fromCharCode(65 + n)}</span>{o}</button>)}</div>
    {answered && <p className="quiz-feedback" role="status">{picked === q.answerIndex ? t(L.right) : `${t(L.answerIs)}${q.options[q.answerIndex]}`}</p>}
    {answered && <div className="lesson-actions"><button className="primary purple" onClick={() => { setI(i + 1); setPicked(null); }}>{t(L.next)}<ArrowRight size={18}/></button></div>}</section>;
}
