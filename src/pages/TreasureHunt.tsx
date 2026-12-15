import {useState} from 'react';
import type {MouseEvent} from 'react';
import {Download,Lightbulb,Check,RotateCcw,Star} from 'lucide-react';
import {FT} from '../data/familyText';
import {HUNT_TARGETS,answerDe,askDe,isHit,nextOpen} from '../services/familyTasks';
import type {HuntGroup} from '../services/familyTasks';
import {chime} from '../services/sfx';
import SpeakButton from '../components/SpeakButton';
import type {Lang} from '../i18n';
import type {PageProps} from '../types';

const GROUPS:{id:HuntGroup;title:typeof FT.groupThings}[]=[{id:'things',title:FT.groupThings},{id:'bins',title:FT.groupBins},{id:'park',title:FT.groupPark}];

export default function TreasureHunt({t,lang}:{t:PageProps['t'];lang:Lang}){
 const [found,setFound]=useState<ReadonlySet<string>>(new Set());
 const [currentId,setCurrentId]=useState(HUNT_TARGETS[0].id);
 const [role,setRole]=useState<'adult'|'child'>('adult');
 const [hint,setHint]=useState(false);
 const [msg,setMsg]=useState<'hit'|'miss'|null>(null);
 const current=HUNT_TARGETS.find(x=>x.id===currentId)!;
 const finished=found.size===HUNT_TARGETS.length;
 function select(id:string){setCurrentId(id);setHint(false);setMsg(null);}
 function markFound(id:string){
  if(found.has(id))return;
  const next=new Set(found);next.add(id);setFound(next);chime();setHint(false);setMsg('hit');
  const after=nextOpen(next,id);if(after)setCurrentId(after.id);
 }
 function tap(e:MouseEvent<HTMLDivElement>){
  if(finished||found.has(current.id))return;
  const r=e.currentTarget.getBoundingClientRect();
  const px=(e.clientX-r.left)/r.width*100,py=(e.clientY-r.top)/r.height*100;
  if(isHit(current,px,py,r.width/r.height))markFound(current.id);else setMsg('miss');
 }
 function again(){setFound(new Set());setCurrentId(HUNT_TARGETS[0].id);setHint(false);setMsg(null);}
 return <>
  <section className="task-banner hunt-banner"><span aria-hidden="true">🔎</span><div><span className="tag">10–15 {t(FT.minutes)}</span><h2>{t(FT.huntTitle)}</h2><p>{t(FT.huntSub)}</p></div></section>
  <section className="hunt-how"><h3>{t(FT.howTitle)}</h3><ol><li>{t(FT.how1)}</li><li>{t(FT.how2)}</li><li>{t(FT.how3)}</li></ol></section>
  <div className="hunt-roles" role="group" aria-label={t(FT.howTitle)}>{(['adult','child'] as const).map(r=><button key={r} className={`hunt-role ${role===r?'active':''}`} aria-pressed={role===r} onClick={()=>setRole(r)}>{t(r==='adult'?FT.roleAdult:FT.roleChild)}</button>)}</div>
  <section className="hunt-card" aria-live="polite">
   {finished?<><p className="hunt-done"><Star size={22}/>{t(FT.done)}</p><button className="primary" onClick={again}><RotateCcw size={18}/>{t(FT.again)}</button></>
   :<>
    <span className="tag">{t(FT.wanted)} · <bdi dir="ltr">{found.size+1} / {HUNT_TARGETS.length}</bdi></span>
    <p className="hunt-tell">{t(role==='adult'?FT.tellAdult:FT.tellChild)}</p>
    <p className="hunt-ask" lang="de">{askDe(current)}</p>
    {lang!=='de'&&<p className="hunt-tr">{t(current.label)}</p>}
    <div className="hunt-actions"><SpeakButton text={askDe(current)} lang="de" label={t(FT.listen)}/><button className="secondary" onClick={()=>setHint(h=>!h)} aria-pressed={hint}><Lightbulb size={18}/>{t(FT.hint)}</button><button className="secondary" onClick={()=>select(nextOpen(found,current.id)!.id)}>{t(FT.skip)}</button></div>
    <p className="hunt-answer"><span>{t(FT.answerIs)}</span> <strong lang="de">{answerDe(current)}</strong></p>
    <button className="primary" onClick={()=>markFound(current.id)}><Check size={18}/>{t(FT.foundBtn)}</button>
   </>}
   <p className={`hunt-msg ${msg??''}`} role="status">{msg==='hit'?t(FT.hit):msg==='miss'?t(FT.miss):''}</p>
  </section>
  <div className="hunt-image" onClick={tap}>
   <img src="/treasure/park.jpg" alt={t(FT.imageAlt)} width={1600} height={900} draggable={false}/>
   {HUNT_TARGETS.filter(x=>found.has(x.id)).map(x=><span key={x.id} className="hunt-star" aria-hidden="true" style={{left:`${x.x}%`,top:`${x.y}%`}}>⭐</span>)}
   {hint&&!finished&&<span className="hunt-ring" aria-hidden="true" style={{left:`${current.x}%`,top:`${current.y}%`,width:`${current.r*2}%`}}/>}
  </div>
  <section className="hunt-list"><h3>{t(FT.listTitle)}</h3>{GROUPS.map(g=><div key={g.id}><h4>{t(g.title)}</h4><ul>{HUNT_TARGETS.filter(x=>x.group===g.id).map(x=><li key={x.id}><button className={`hunt-chip ${found.has(x.id)?'found':''} ${x.id===currentId&&!finished?'current':''}`} aria-label={`${x.de} – ${t(x.label)}${found.has(x.id)?` – ${t(FT.found)}`:''}`} onClick={()=>!found.has(x.id)&&select(x.id)}><span lang="de">{x.de}</span>{lang!=='de'&&<small>{t(x.label)}</small>}{found.has(x.id)&&<Check size={16} aria-hidden="true"/>}</button></li>)}</ul></div>)}</section>
  <section className="hunt-download"><h3>{t(FT.dlTitle)}</h3><p>{t(FT.dlText)}</p><div className="hunt-dl-row"><a className="primary" href="/printables/schatzsuche-farbe.jpg" download="schatzsuche-farbe.jpg"><Download size={18}/>{t(FT.dlColor)}</a><a className="primary" href="/printables/schatzsuche-umriss.png" download="schatzsuche-umriss.png"><Download size={18}/>{t(FT.dlLine)}</a></div><p className="hunt-tip">{t(FT.colourTip)}</p></section>
  <p className="soft-note">{t(FT.huntNote)}</p>
 </>;
}
