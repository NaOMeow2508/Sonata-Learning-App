import {useState} from 'react';
import {Check,Heart} from 'lucide-react';
import {L} from '../data/learnText';
import {FT,TIDY} from '../data/familyText';
import type {TidyKind} from '../data/familyText';
import {loadTidy,saveTidy} from '../services/familyTasks';
import type {TidyChecks} from '../services/familyTasks';
import {storage} from '../services/learningStorage';
import SpeakButton from '../components/SpeakButton';
import type {Lang} from '../i18n';
import type {PageProps} from '../types';

const KINDS:TidyKind[]=['toys','clothes'];

export default function TidyUp({t,lang}:{t:PageProps['t'];lang:Lang}){
 const [kind,setKind]=useState<TidyKind>('toys');
 const [checks,setChecks]=useState<TidyChecks>(()=>loadTidy(storage()));
 const a=TIDY[kind],done=checks[kind].every(Boolean);
 const [saveOk,setSaveOk]=useState(true);
 function toggle(i:number){const next={...checks,[kind]:checks[kind].map((v,j)=>j===i?!v:v)} as TidyChecks;setChecks(next);setSaveOk(saveTidy(storage(),next));}
 return <>
  <section className="task-banner tidy-banner"><span aria-hidden="true">🧸</span><div><span className="tag">10 {t(FT.minutes)}</span><h2>{t(FT.tidyTitle)}</h2><p>{t(FT.tidyIntro)}</p></div></section>
  <div className="hunt-roles" role="group" aria-label={t(FT.tidyTitle)}>{KINDS.map(k=><button key={k} className={`hunt-role ${kind===k?'active':''}`} aria-pressed={kind===k} onClick={()=>setKind(k)}><span aria-hidden="true">{TIDY[k].icon} </span>{t(TIDY[k].title)}</button>)}</div>
  <section className="tidy-block"><p><strong>{t(FT.need)}:</strong> {t(a.need)}</p></section>
  <section className="tidy-block"><h3>{t(FT.wordsTitle)}</h3><ul className="tidy-words">{a.words.map(w=><li key={w.de}><strong lang="de">{w.de}</strong><span>{t(w.tr)}</span></li>)}</ul></section>
  <section className="tidy-block"><h3>{t(FT.sentencesTitle)}</h3><ul className="tidy-sentences">{a.sentences.map(s=><li key={s.de}><div><strong lang="de">{s.de}</strong><span>{t(s.tr)}</span></div><SpeakButton text={s.de} lang="de" label={t(FT.listen)}/></li>)}</ul></section>
  <h3 className="tidy-steps-title">{t(FT.stepsTitle)}</h3>
  <div className="task-list">{a.steps.map((step,i)=><label className={`task-step ${checks[kind][i]?'complete':''}`} key={`${kind}-${i}`}><input type="checkbox" checked={checks[kind][i]} onChange={()=>toggle(i)}/><span className="task-number">{checks[kind][i]?<Check size={20}/>:`0${i+1}`}</span><span>{t(step)}</span></label>)}</div>
  <div className="task-result" role="status">{done?<><Heart size={21}/>{t(FT.tidyDone)}</>:<>{checks[kind].filter(Boolean).length} / {checks[kind].length}</>}</div>
  {!saveOk&&<p className="storage-warning" role="alert">{t(L.storageWarning)}</p>}
  <p className="soft-note">{t(FT.tidyNote)}</p>
 </>;
}
