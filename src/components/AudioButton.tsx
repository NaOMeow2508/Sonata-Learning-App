import {useEffect,useRef,useState} from 'react';
import {Volume2,Square} from 'lucide-react';
import {copy,resolveText} from '../i18n';
import type {Lang} from '../i18n';

// Plays one recorded sound file (no speech synthesis). Same look as SpeakButton; a second click stops it.
export default function AudioButton({src,lang,label}:{src:string;lang:Lang;label:string}) {
 const [state,setState]=useState<'idle'|'playing'|'unavailable'>('idle');
 const audio=useRef<HTMLAudioElement|null>(null);
 useEffect(()=>()=>{audio.current?.pause();},[src]);
 function toggle(){
  if(state==='playing'){audio.current?.pause();audio.current=null;setState('idle');return;}
  audio.current?.pause();
  const a=new Audio(src);audio.current=a;
  const current=()=>audio.current===a; // a stopped or replaced player must not change the button any more
  a.onended=()=>{if(current())setState('idle');};a.onerror=()=>{if(current())setState('unavailable');};
  setState('playing');
  a.play().catch(()=>{if(current())setState('unavailable');});
 }
 const stopLabel=resolveText(copy('停止播放','Wiedergabe stoppen',{en:'Stop playing',uk:'Зупинити відтворення',tr:'Oynatmayı durdur',ru:'Остановить воспроизведение',ar:'إيقاف التشغيل',fa:'توقف پخش'}),lang);
 const unavailableText=resolveText(copy('这段声音暂时播放不了，请一起读文字。','Der Ton lässt sich gerade nicht abspielen. Bitte gemeinsam lesen.',{en:'This sound cannot be played right now. Please read the text together.',uk:'Цей звук зараз неможливо відтворити. Читайте текст разом.',tr:'Bu ses şu anda oynatılamıyor. Lütfen metni birlikte okuyun.',ru:'Этот звук сейчас не воспроизводится. Читайте текст вместе.',ar:'تعذّر تشغيل هذا الصوت الآن. اقرؤوا النص معًا.',fa:'این صدا اکنون پخش نمی‌شود. متن را با هم بخوانید.'}),lang);
 return <div className="speech"><button className="audio-button" onClick={toggle} aria-label={state==='playing'?stopLabel:label}>{state==='playing'?<Square size={18}/>:<Volume2 size={20}/>}<span>{label}</span></button>{state==='unavailable'&&<small role="status">{unavailableText}</small>}</div>;
}