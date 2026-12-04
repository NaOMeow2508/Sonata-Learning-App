import {useEffect,useRef,useState} from 'react';
import {picturebookText} from '../data/picturebook/interfaceText';
import {copy as c} from '../data/content';
import type {PageProps} from '../types';
import {recordingUrl} from '../data/picturebook/recordedVoices';
import {lineSubtitle} from '../data/picturebook/lineText.ts';

import {scenes,endHint} from '../data/picturebook/scenes';
import {loadReadingState,saveReadingState,selectLocalVoice,noVoiceMessage} from '../services/picturebookState';
import './Picturebook.css';
import {dialogueOrder,availableLine} from '../services/picturebookInteraction';
export default function Picturebook({t,lang}:PageProps){
  const ui=(text:string)=>t(picturebookText[text] ?? {zh:text,de:text});
  const [scene] = useState(()=>scenes.find(value=>location.hash==='#/'+value.route) ?? scenes[0]);
  const {keywords,pages,layouts:sceneLayouts}=scene;
  const last=pages.length-1;
  const keywordPattern=new RegExp('\\b('+keywords.join('|')+')\\b','g');
  const [saved,setSaved] = useState(()=>loadReadingState(scene.pageKey));
  const pg=scene.legacy?saved.page:-1; // page index for SC01-only effects
  const guided=(pageIndex:number,count:number)=>scene.legacy?dialogueOrder(pageIndex,count):Array.from({length:count},(_,index)=>index);
  const [portrait,setPortrait] = useState(()=>innerHeight>innerWidth && !saved.portraitDismissed);
  const [settings,setSettings] = useState(!saved.configured);
  const [visible,setVisible] = useState(0);
  const [ready,setReady] = useState(false);
  const [translation,setTranslation] = useState(false);
  const [hidden,setHidden] = useState(false);
  const [notice,setNotice] = useState('');
  const [storageOk,setStorageOk] = useState(true);
  const [heardEffects,setHeardEffects] = useState<string[]>([]);
  const effectSource = useRef<AudioBufferSourceNode|null>(null);
  const [heard,setHeard] = useState<number[]>([]);
  const [heardPage,setHeardPage] = useState(saved.page);
  const [playing,setPlaying] = useState<string|null>(null);

  const [focusedLine,setFocusedLine] = useState<number|null>(null);


  const startX = useRef<number|null>(null);

  const recordedAudio = useRef<HTMLAudioElement|null>(null);
  const audioContext = useRef<AudioContext|null>(null);
  const page = pages[saved.page];
  const pageHeard = heardPage===saved.page ? heard : [];
  const pageHeardEffects = heardPage===saved.page ? heardEffects : [];
  useEffect(()=>{setStorageOk(saveReadingState(saved,scene.pageKey));},[saved]);
  useEffect(()=>()=>{recordedAudio.current?.pause();audioContext.current?.close();},[]);
  function stopRecording(){
    const audio=recordedAudio.current;
    if(audio){audio.onended=null;audio.onerror=null;audio.pause();recordedAudio.current=null;}
  }
  function playRecording(audioId:string,done:()=>void,failed:()=>void){
    stopRecording();
    const audio=new Audio(recordingUrl(audioId));
    recordedAudio.current=audio;
    let settled=false;
    const finish=(callback:()=>void)=>{if(settled||recordedAudio.current!==audio)return;settled=true;callback();};
    audio.onplaying=()=>setNotice('正在播放德语对白…');
    audio.onended=()=>finish(()=>{setNotice('');done();});
    audio.onerror=()=>finish(failed);
    setNotice('');
    void audio.play().catch(()=>finish(failed));
  }
  useEffect(()=>{
    stopRecording();
    if('speechSynthesis' in window)window.speechSynthesis.cancel();
    setHeardEffects([]);setHeard([]);setHeardPage(saved.page);setPlaying(null);setFocusedLine(null);
    setVisible(0);setReady(true);setTranslation(false);setHidden(saved.subtitles==='reveal');setNotice('点击闪光或气泡，听听角色说什么。');
    return ()=>{if(effectSource.current){effectSource.current.onended=null;effectSource.current.stop();effectSource.current=null;}stopRecording();if('speechSynthesis' in window)window.speechSynthesis.cancel();};
  },[saved.page,portrait,settings]);
  function speakText(text:string,speaker:string,index?:number){
    if(index!==undefined)setFocusedLine(index);

    const recording=page.lines.find(line=>line.de===text);
    if(recording){playRecording(recording.audioId,()=>{},()=>setNotice('音频加载失败，请刷新后再点一次。'));return;}
    const voice='speechSynthesis' in window && selectLocalVoice(speechSynthesis.getVoices(),speaker);
    if(!voice){setNotice(noVoiceMessage);return;}
    speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.voice=voice;utterance.lang='de-DE';utterance.rate=.85;
    utterance.onerror=()=>setNotice(noVoiceMessage);speechSynthesis.speak(utterance);
  }
  function sound(kind:string){
    try {
      const context=audioContext.current || new AudioContext();audioContext.current=context;void context.resume();
      const buffer=context.createBuffer(1,context.sampleRate*.65,context.sampleRate);
      const channel=buffer.getChannelData(0);for(let i=0;i<channel.length;i++)channel[i]=(Math.random()*2-1)*.13*(1-i/channel.length);
      const source=context.createBufferSource();source.buffer=buffer;
      const filter=context.createBiquadFilter();filter.type='bandpass';filter.frequency.value=kind==='落叶'?1700:650;
      if(effectSource.current){effectSource.current.onended=null;effectSource.current.stop();}
      effectSource.current=source;setPlaying(kind);
      source.onended=()=>{effectSource.current=null;setPlaying(null);setHeardEffects(value=>value.includes(kind)?value:[...value,kind]);};
      source.connect(filter);filter.connect(context.destination);source.start();
    }catch {setNotice('本机无法播放音效，请观察画面。');}
  }
  const sceneEffect=(name:string)=>scene.effects?.[saved.page]?.[name];
  const isFx=(name:string)=>pg===2||pg===1&&name==='垃圾桶'||!!sceneEffect(name);
  function hotspot(name:string){

    if(saved.subtitles==='parallel')setHidden(false);
    const effect=pg===1&&name==='垃圾桶'?'magic.wav':pg===2&&name==='垃圾桶'?'meow.wav':sceneEffect(name) ?? null;
    if(effect){
      setPlaying(name);
      playRecording(effect,()=>{setPlaying(null);setHeardEffects(value=>value.includes(name)?value:[...value,name]);},()=>{setPlaying(null);setNotice('音效加载失败，请重新点击。');});
      return;
    }
    if(pg===2){sound(name);return;}
    const role=name==='Sonata'?'SONATA':name;
    const roleLines=page.lines.flatMap((line,index)=>line.speaker===role||page.narration?[index]:[]);
    const index=availableLine(guided(saved.page,page.lines.length),pageHeard,roleLines);
    if(index===undefined)return;
    const line=page.lines[index];
    if('speechSynthesis' in window)window.speechSynthesis.cancel();
    if(saved.subtitles==='reveal'&&index!==focusedLine)setHidden(true);
    setFocusedLine(index);setVisible(value=>Math.max(value,index+1));setPlaying(name);
    const finish=()=>{setPlaying(null);setHeard(value=>value.includes(index)?value:[...value,index]);};
    playRecording(line.audioId,finish,()=>{
      const voice='speechSynthesis' in window && selectLocalVoice(speechSynthesis.getVoices(),line.speaker);
      if(!voice){setPlaying(null);setNotice('音频加载失败，请重新点击。');return;}
      const utterance=new SpeechSynthesisUtterance(line.de);
      utterance.voice=voice;utterance.lang='de-DE';utterance.rate=.85;
      utterance.onend=finish;
      utterance.onerror=()=>{setPlaying(null);setNotice('播放失败，请重新点击。');};
      speechSynthesis.speak(utterance);
    });
  }
  const requiredEffects=pg===1?['垃圾桶']:pg===2?['垃圾桶','落叶']:[];
  const pageComplete=pageHeard.length===page.lines.length&&requiredEffects.every(name=>pageHeardEffects.includes(name))&&!playing;
  const order=guided(saved.page,page.lines.length);
  const nextLine=order.find(index=>!pageHeard.includes(index));
  const interactiveNames=page.hotspots.filter(name=>{
    if(!page.lines.length||page.narration||sceneEffect(name))return true;
    const role=name==='Sonata'?'SONATA':name;
    return page.lines.some((line,index)=>line.speaker===role&&(index===nextLine||pageHeard.includes(index)));
  });
  function isNext(name:string){return page.narration||(!!sceneEffect(name)&&!pageHeardEffects.includes(name))||!page.lines.length||page.lines[nextLine ?? -1]?.speaker===(name==='Sonata'?'SONATA':name);}

  function turn(next:number){if(!ready || next<0 || next>=pages.length)return;setSaved(value=>({...value,page:next}));}
  const layout=sceneLayouts[saved.page];
  const activeIndex=focusedLine ?? Math.max(0,visible-1);
  const activeLine=page.lines[activeIndex];

  function renderLine(line:typeof page.lines[number],index:number){
    return <article key={line.audioId} className="pb-line"><small>{ui(line.speaker)}</small><p lang="de" dir="ltr">{saved.subtitles==='parallel'?line.de.split(keywordPattern).map((part,i)=>keywords.includes(part)?<button className="pb-word" key={i} onClick={()=>speakText(part,line.speaker)}>{part}</button>:part):line.de}</p>{lang!=='de'&&<button className="pb-translation" aria-label={t(c(`第 ${index+1} 句中文翻译`,`Chinesische Übersetzung von Satz ${index+1}`,{en:`Translation of sentence ${index+1}`,uk:`Переклад речення ${index+1}`,tr:`${index+1}. cümlenin çevirisi`,ru:`Перевод предложения ${index+1}`,ar:`ترجمة الجملة ${index+1}`,fa:`ترجمه جمله ${index+1}`}))} onClick={()=>setTranslation(value=>!value)}>{saved.subtitles==='parallel'||translation?<span lang={lang}>{lineSubtitle(line,lang)}</span>:ui('点击显示中文')}</button>}</article>;
  }
  return <section className="picturebook" aria-label={t(scene.title)}>
    <header className="pb-toolbar"><h1>{t(scene.title)}</h1><button onClick={()=>setSettings(true)}>{ui("家长字幕设置")}</button>{saved.subtitles==='parallel'&&<button onClick={()=>setHidden(value=>!value)}>{ui(hidden?'显示字幕':'隐藏字幕')}</button>}</header>
    {!storageOk&&<p role="alert">{ui("浏览器无法保存绘本进度，本次仍可阅读。")}</p>}
    {portrait?<div className="pb-dialog" role="dialog" aria-modal="true" aria-label={ui("横屏阅读提示")}><p>{ui("推荐横屏阅读，获得更好的画面效果。")}</p><button autoFocus onClick={()=>{setSaved(value=>({...value,portraitDismissed:true}));setPortrait(false);}}>{ui("继续阅读")}</button><button onClick={()=>setPortrait(false)}>{ui("我知道了")}</button></div>:settings?<div className="pb-dialog" role="dialog" aria-modal="true" aria-label={ui("家长字幕形式")}><h2>{ui("请选择字幕形式")}</h2><button autoFocus onClick={()=>{setSaved(value=>({...value,subtitles:'parallel',configured:true}));setSettings(false);}}>{ui("A · 中德对照，标记重点词汇")}</button><button onClick={()=>{setSaved(value=>({...value,subtitles:'reveal',configured:true}));setSettings(false);}}>{ui("B · 默认关闭字幕，点击显示")}</button></div>:<>
    <div className="pb-scene" dir="ltr">
    <div className="pb-art" onTouchStart={event=>{startX.current=event.touches[0].clientX;}} onTouchEnd={event=>{if(startX.current===null)return;const distance=event.changedTouches[0].clientX-startX.current;if(Math.abs(distance)>60)turn(saved.page+(distance<0?1:-1));startX.current=null;}}>
      <img src={page.image} alt={t(c(`Sonata 绘本第 ${saved.page+1} 页`,`Sonata-Bilderbuch, Seite ${saved.page+1}`,{en:`Sonata picturebook, page ${saved.page+1}`,uk:`Книжка Sonata, сторінка ${saved.page+1}`,tr:`Sonata resimli kitabı, sayfa ${saved.page+1}`,ru:`Книжка Sonata, страница ${saved.page+1}`,ar:`كتاب سوناتا المصوّر، الصفحة ${saved.page+1}`,fa:`کتاب تصویری سوناتا، صفحه ${saved.page+1}`}))}/>
      {interactiveNames.map(name=>{const {left,top,width,height}=layout.hotspots[name];return <button key={name} className="pb-hotspot" aria-label={`${ui(name)} · ${ui(isFx(name)?'播放音效':'重播对白')}`} style={{left:`${left}%`,top:`${top}%`,width:`${width}%`,height:`${height}%`}} onClick={()=>hotspot(name)}>{isNext(name)&&<span className="pb-sparkle" aria-hidden="true">✦<span>✧</span></span>}</button>;})}
      {interactiveNames.map(name=><button key={name} className={playing===name?'pb-mini-bubble pb-speaking':'pb-mini-bubble'} aria-label={ui(name)+' · '+ui('播放对白气泡')} onClick={()=>hotspot(name)} style={{left:Math.min(88,Math.max(12,layout.hotspots[name].left+layout.hotspots[name].width/2))+'%',top:Math.max(4,layout.hotspots[name].top-5)+'%'}}>...</button>)}

    </div>
    </div>
    <div className="pb-hotspot-labels" dir="ltr">{interactiveNames.map(name=><button key={name} onClick={()=>hotspot(name)}>{ui(name)} · {ui(isFx(name)?'听音效':'重播')}</button>)}</div>
    {notice&&<p role="status">{ui(notice)}</p>}
    {saved.subtitles==='reveal'&&visible>0&&activeLine&&<button className="pb-reveal-subtitle" onClick={()=>setHidden(value=>!value)}>{t(hidden?c('显示该句字幕','Untertitel für diesen Satz anzeigen',{en:'Show subtitles for this sentence',uk:'Показати субтитри для цього речення',tr:'Bu cümlenin altyazısını göster',ru:'Показать субтитры для этой фразы',ar:'إظهار ترجمة هذه الجملة',fa:'نمایش زیرنویس این جمله'}):c('隐藏该句字幕','Untertitel für diesen Satz ausblenden',{en:'Hide subtitles for this sentence',uk:'Приховати субтитри для цього речення',tr:'Bu cümlenin altyazısını gizle',ru:'Скрыть субтитры для этой фразы',ar:'إخفاء ترجمة هذه الجملة',fa:'پنهان کردن زیرنویس این جمله'}))}</button>}
    {!hidden&&!page.narration&&visible>0&&activeLine&&<div className="pb-click-subtitle" aria-live="polite">{renderLine(activeLine,activeIndex)}</div>}
    {!hidden&&page.narration&&<div className="pb-narration" aria-live="polite">{page.lines.slice(0,visible).map(renderLine)}</div>}
    {saved.subtitles==='parallel'&&!hidden&&!page.narration&&pageHeard.length>1&&<details className="pb-history"><summary>{t(c(`已读对白（${pageHeard.length}）`,`Gehörte Dialoge (${pageHeard.length})`,{en:`Dialogues heard (${pageHeard.length})`,uk:`Прослухані репліки (${pageHeard.length})`,tr:`Dinlenen diyaloglar (${pageHeard.length})`,ru:`Прослушанные реплики (${pageHeard.length})`,ar:`الحوارات المسموعة (${pageHeard.length})`,fa:`گفتگوهای شنیده‌شده (${pageHeard.length})`}))}</summary>{pageHeard.map(index=>renderLine(page.lines[index],index))}</details>}
    {pageComplete&&<div className="pb-turn-hint" role="status">{t(saved.page===last?(scene.next?endHint.next:endHint.last):c('本页已听完！点击右箭头或左右滑动，继续故事。','Du hast diese Seite zu Ende gehört! Tippe auf den rechten Pfeil oder wische nach links oder rechts, um weiterzublättern.',{en:'You heard this whole page! Tap the right arrow or swipe left or right to continue the story.',uk:'Ви послухали всю сторінку! Натисніть праву стрілку або проведіть пальцем, щоб продовжити історію.',tr:'Bu sayfanın tamamını dinlediniz! Hikâyeye devam etmek için sağ oka dokunun ya da sola veya sağa kaydırın.',ru:'Вы прослушали всю страницу! Нажмите правую стрелку или проведите влево или вправо, чтобы продолжить историю.',ar:'استمعتِ إلى الصفحة كاملة! اضغطي السهم الأيمن أو اسحبي يمينًا أو يسارًا لمتابعة القصة.',fa:'کل این صفحه را گوش دادی! برای ادامهٔ داستان روی فلش راست بزن یا به چپ و راست بکش.'}))}</div>}
    <nav className="pb-pagination" dir="ltr" aria-label={ui("绘本翻页")}><button disabled={!ready||saved.page===0} onClick={()=>turn(saved.page-1)} aria-label={ui("上一页")}>←</button><span dir="ltr">{saved.page+1} / {pages.length}{pageComplete&&saved.page===last?t(c(' · 完成',' · Geschafft',{en:' · Done',uk:' · Готово',tr:' · Tamam',ru:' · Готово',ar:' · تم',fa:' · تمام شد'})):''}</span><button className={pageComplete?'pb-next-ready':undefined} disabled={!ready||saved.page===last} onClick={()=>turn(saved.page+1)} aria-label={ui("下一页")}>→</button></nav>
    <div className="pb-dots" dir="ltr">{pages.map((_,index)=><button aria-label={t(c(`第 ${index+1} 页`,`Seite ${index+1}`,{en:`Page ${index+1}`,uk:`Сторінка ${index+1}`,tr:`Sayfa ${index+1}`,ru:`Страница ${index+1}`,ar:`الصفحة ${index+1}`,fa:`صفحه ${index+1}`}))} aria-current={index===saved.page?'page':undefined} disabled={!ready} key={index} onClick={()=>turn(index)}>{index===saved.page?'●':'○'}</button>)}</div>

    {heard.length===page.lines.length&&saved.page===last&&<div className="pb-end">{scene.next&&<a href={'#/'+scene.next} onClick={()=>{const key=scenes.find(value=>value.route===scene.next)?.pageKey;try{if(key)localStorage.removeItem(key);}catch{/* storage blocked: reading still works */}}}>{t(endHint.nextLabel)}</a>}<button onClick={()=>turn(0)}>{t(c('再读一遍','Noch einmal lesen',{en:'Read again',uk:'Почитати ще раз',tr:'Tekrar oku',ru:'Прочитать ещё раз',ar:'اقرئي مرة أخرى',fa:'دوباره بخوان'}))}</button><a href="#/picturebooks/season-1">{t(c('返回目录','Zur Folgenübersicht',{en:'Back to episodes',uk:'Назад до списку епізодів',tr:'Bölüm listesine dön',ru:'Назад к списку серий',ar:'العودة إلى قائمة الحلقات',fa:'بازگشت به فهرست قسمت‌ها'}))}</a></div>}
    </>}
  </section>;
}









