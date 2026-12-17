import {useState} from 'react';
import {Check,Heart} from 'lucide-react';
import {FT} from '../data/familyText';
import {WM,wmPicture} from '../data/windmillText';
import type {WmSentence} from '../data/windmillText';
import SpeakButton from '../components/SpeakButton';
import type {PageProps} from '../types';

// Step picture; the file may not exist yet (it is made from the JiMeng prompts), then the step icon is shown instead.
// With cover, the picture sits on top of the page and is skipped when missing.
function StepArt({n,icon,cover}:{n:number;icon:string;cover?:boolean}){
 const [missing,setMissing]=useState(false);
 if(cover&&missing)return null;
 return <div className={cover?'wm-art wm-cover':'wm-art'} aria-hidden="true">{missing?<span>{icon}</span>:<img src={wmPicture(n)} alt="" loading={cover?'eager':'lazy'} onError={()=>setMissing(true)}/>}</div>;
}

export default function Windmill({t}:{t:PageProps['t']}){
 const [checks,setChecks]=useState<boolean[]>(()=>WM.steps.map(()=>false));
 const done=checks.every(Boolean);
 const say=(s:WmSentence)=><div className="wm-say" key={s.de}><div><strong lang="de">{s.de}</strong><span>{t(s.tr)}</span></div><SpeakButton text={s.de} lang="de" label={t(FT.listen)}/></div>;
 return <>
  <StepArt n={6} icon="🌬️" cover/>
  <section className="task-banner tidy-banner"><span aria-hidden="true">🌬️</span><div><span className="tag">{WM.min} {t(FT.minutes)}</span><h2>{t(WM.title)}</h2><p>{t(WM.invite)}</p>{say(WM.inviteSay)}</div></section>
  <section className="tidy-block"><p>♻️ {t(WM.upcycling)}</p></section>
  <section className="tidy-block"><h3>{t(FT.need)}</h3><ul className="wm-list">{WM.materials.map(m=><li key={m.zh}>{t(m)}</li>)}</ul></section>
  <section className="tidy-block"><h3>{t(FT.wordsTitle)}</h3><ul className="tidy-words">{WM.words.map(w=><li key={w.de}><strong lang="de">{w.de}</strong><span>{t(w.tr)}</span></li>)}</ul></section>
  <h3 className="tidy-steps-title">{t(FT.stepsTitle)}</h3>
  <ol className="wm-steps">{WM.steps.map((s,i)=><li className="wm-step" key={i}>
   <StepArt n={i+1} icon={s.icon}/>
   <label className={`task-step ${checks[i]?'complete':''}`}><input type="checkbox" checked={checks[i]} onChange={()=>setChecks(c=>c.map((v,j)=>j===i?!v:v))}/><span className="task-number">{checks[i]?<Check size={20}/>:`0${i+1}`}</span><span>{t(s.text)}</span></label>
   {say(s.say)}
  </li>)}</ol>
  <div className="task-result" role="status">{done?<><Heart size={21}/>{t(WM.done)}</>:<>{checks.filter(Boolean).length} / {checks.length}</>}</div>
  <section className="tidy-block"><h3>{t(WM.showTitle)}</h3><p>{t(WM.showText)}</p>{say(WM.showSay)}</section>
  <section className="tidy-block"><h3>{t(WM.outTitle)}</h3><ul className="wm-list wm-out">{WM.outdoor.map(o=><li key={o.text.zh}><p>{t(o.text)}</p>{o.say.map(say)}</li>)}</ul></section>
  <section className="tidy-block wm-safety"><h3>{t(WM.safetyTitle)}</h3><ul className="wm-list">{WM.safety.map(n=><li key={n.zh}>{t(n)}</li>)}</ul></section>
 </>;
}
