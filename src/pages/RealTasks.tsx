import './RealTasks.css';
import {copy as c} from '../data/content';
import type {PageProps} from '../types';
import {useState} from 'react';
import {FT} from '../data/familyText';
import {WM} from '../data/windmillText';
import TreasureHunt from './TreasureHunt';
import TidyUp from './TidyUp';
import Windmill from './Windmill';

type View='list'|'windmill'|'hunt'|'tidy';
export default function RealTasks(props:PageProps){
 const {t}=props;const [view,setView]=useState<View>('list');
 const cards:{id:Exclude<View,'list'>;icon:string;title:typeof FT.huntTitle;sub:typeof FT.huntSub;min:string}[]=[
  {id:'windmill',icon:'🌬️',title:WM.title,sub:WM.sub,min:WM.min},
  {id:'hunt',icon:'🔎',title:FT.huntTitle,sub:FT.huntSub,min:'10–15'},
  {id:'tidy',icon:'🧸',title:FT.tidyTitle,sub:FT.tidySub,min:'10'},
 ];
 return <><div className="page-heading"><span className="eyebrow">{t(c('ZUSAMMEN IM ECHTEN LEBEN','ZUSAMMEN IM ECHTEN LEBEN',{en:'TOGETHER IN REAL LIFE',uk:'РАЗОМ У РЕАЛЬНОМУ ЖИТТІ',tr:'GERÇEK HAYATTA BİRLİKTE',ru:'ВМЕСТЕ В РЕАЛЬНОЙ ЖИЗНИ',ar:'معًا في الحياة الواقعية',fa:'با هم در زندگی واقعی'}))}</span><h1>{t(c('小小任务，大大的陪伴。','Kleine Aufgabe. Große gemeinsame Zeit.',{en:'A small task, a big time together.',uk:'Маленьке завдання, велика спільна мить.',tr:'Küçük bir görev, büyük bir birlikte zaman.',ru:'Маленькое задание, большое время вместе.',ar:'مهمة صغيرة، ووقت كبير معًا.',fa:'یک کار کوچک، وقت بزرگ با هم.'}))}</h1><p>{t(c('看完步骤，放下手机。完成后再回来记录就好。','Lest die Schritte und legt das Handy weg. Hakt sie später in Ruhe ab.',{en:'Read the steps, then put the phone away. Check them off later.',uk:'Прочитайте кроки і відкладіть телефон. Відмітьте їх пізніше.',tr:'Adımları okuyun, sonra telefonu bırakın. Daha sonra işaretleyin.',ru:'Прочитайте шаги и отложите телефон. Отметьте их позже.',ar:'اقرؤوا الخطوات ثم ضعوا الهاتف جانبًا. علّموها لاحقًا.',fa:'مراحل را بخوانید، سپس گوشی را کنار بگذارید. بعداً علامت بزنید.'}))}</p></div>{view==='list'?<><h2 className="task-hub-title">{t(FT.pick)}</h2><div className="task-hub">{cards.map(k=><button key={k.id} className="task-card" onClick={()=>setView(k.id)}><span className="task-card-icon" aria-hidden="true">{k.icon}</span><span className="task-card-body"><span className="tag">{k.min} {t(FT.minutes)}</span><strong>{t(k.title)}</strong><span>{t(k.sub)}</span></span><span className="task-card-open">{t(FT.open)}</span></button>)}</div></>:<button className="text-button task-back" onClick={()=>setView('list')}>← {t(FT.back)}</button>}
 {view==='windmill'&&<Windmill t={t}/>}{view==='hunt'&&<TreasureHunt t={t} lang={props.lang}/>}{view==='tidy'&&<TidyUp t={t} lang={props.lang}/>}</>;
}
