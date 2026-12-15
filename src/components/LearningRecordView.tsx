import {Check, Medal} from 'lucide-react';
import {W} from '../data/worldText';
import {L} from '../data/learnText';
import {REGISTRY} from '../data/learning/registry.ts';
import {learningRecord} from '../services/learningRecord.ts';
import type {LearningStore} from '../services/learningStore.ts';
import type {PageProps} from '../types';

const WORD_IDS = [...REGISTRY.lexemes, ...REGISTRY.patterns].map((x) => x.id);

// "My learning record": one percentage and the four parts it is made of (shared by the Learn page and the mother's page).
export default function LearningRecordView({store, t, medal}: {store: LearningStore; t: PageProps['t']; medal?: boolean}) {
  const r = learningRecord(store, WORD_IDS);
  const rate = r.accuracy.answered ? <bdi dir="ltr">{`${Math.round((r.accuracy.correct / r.accuracy.answered) * 100)}% (${r.accuracy.correct}/${r.accuracy.answered})`}</bdi> : t(L.recordNoAnswers);
  const flag = (ok: boolean) => <span className={`record-mark ${ok ? 'checked' : ''}`} aria-hidden="true">{ok ? <Check size={13}/> : '·'}</span>;
  return <div className="learning-record">
    <h2>{t(L.recordTitle)}</h2>
    <div className="record-number">{r.percent}<span> %</span></div>
    <div className="progress-bar" role="progressbar" aria-label={t(L.recordTitle)} aria-valuemin={0} aria-valuemax={100} aria-valuenow={r.percent}><span style={{width: `${r.percent}%`}}/></div>
    <ul className="record-parts">
      <li>{flag(r.words.total > 0 && r.words.done === r.words.total)}<em className="record-label">{t(L.recordWords)}</em><b><bdi dir="ltr">{r.words.done} / {r.words.total}</bdi></b></li>
      <li>{flag(r.micro)}<em className="record-label">{t(L.micro)}</em><b>{t(r.micro ? L.recordDone : L.recordTodo)}</b></li>
      <li>{flag(r.scenario)}<em className="record-label">{t(L.scenario)}</em><b>{t(r.scenario ? L.recordDone : L.recordTodo)}</b></li>
      <li>{flag(r.accuracy.answered > 0 && r.accuracy.correct === r.accuracy.answered)}<em className="record-label">{t(L.recordAccuracy)}</em><b>{rate}</b></li>
    </ul>
    {medal !== undefined && <p className={`record-medal ${medal ? 'earned' : ''}`}><Medal size={16}/><span>{t(W.medal)} · {t(medal ? W.gotIt : W.notYet)}<small> {t(W.medalState)}</small></span></p>}
  </div>;
}
