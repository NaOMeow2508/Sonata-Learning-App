import {useEffect,useState} from 'react';
import {Volume2,Square} from 'lucide-react';
import {copy,resolveText} from '../i18n';
import type {Lang} from '../i18n';
export default function SpeakButton({text,lang,label}:{text:string;lang:Lang;label:string}) {
 const [state,setState]=useState<'idle'|'speaking'|'unavailable'>('idle');
 useEffect(()=>()=>{if('speechSynthesis' in window)window.speechSynthesis.cancel();},[text]);
 function speak(){
  if(!('speechSynthesis' in window)){setState('unavailable');return;}
  if(state==='speaking'){window.speechSynthesis.cancel();setState('idle');return;}
  const voice=window.speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith(lang));
  if(!voice){setState('unavailable');return;}
  window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.voice=voice;utterance.lang=voice.lang;utterance.rate=.85;
  utterance.onend=()=>setState('idle');utterance.onerror=()=>setState('unavailable');setState('speaking');window.speechSynthesis.speak(utterance);
 }
 const stopLabel=resolveText(copy('停止朗读','Vorlesen stoppen',{en:'Stop reading',uk:'Зупинити читання',tr:'Okumayı durdur',ru:'Остановить чтение',ar:'إيقاف القراءة',fa:'توقف خواندن'}),lang);
 const unavailableText=resolveText(copy('未找到本机语音，请一起读文字。','Keine lokale Stimme verfügbar. Bitte gemeinsam lesen.',{en:'No local voice found on this device. Please read the text together.',uk:'На цьому пристрої не знайдено голосу. Читайте текст разом.',tr:'Bu cihazda yerel ses bulunamadı. Lütfen metni birlikte okuyun.',ru:'На этом устройстве не найден голос. Читайте текст вместе.',ar:'لم يُعثر على صوت محلي على هذا الجهاز. اقرؤوا النص معًا.',fa:'صدای محلی روی این دستگاه پیدا نشد. متن را با هم بخوانید.'}),lang);
 return <div className="speech"><button className="audio-button" onClick={speak} aria-label={state==='speaking'?stopLabel:label}>{state==='speaking'?<Square size={18}/>:<Volume2 size={20}/>}<span>{label}</span></button>{state==='unavailable'&&<small role="status">{unavailableText}</small>}</div>;
}
