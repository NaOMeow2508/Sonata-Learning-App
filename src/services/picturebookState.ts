export const picturebookKey = 'kleine-welten-picturebook-v1';
export const noVoiceMessage = '本机暂无可用的德语语音，请阅读字幕。';
export type ReadingState = {page:number; subtitles:'parallel'|'reveal'; configured:boolean; portraitDismissed:boolean};
export function parseReadingState(raw:string|null):ReadingState {
  const defaults:ReadingState = {page:0,subtitles:'parallel',configured:false,portraitDismissed:false};
  try {
    const value = JSON.parse(raw || 'null');
    if (!value || typeof value !== 'object') return defaults;
    return {page:validPage(value.page),subtitles:value.subtitles==='reveal'?'reveal':'parallel',configured:value.configured===true,portraitDismissed:value.portraitDismissed===true};
  } catch {return defaults;}
}
const validPage=(page:unknown):number=>typeof page==='number' && Number.isInteger(page) && page>=0 && page<9 ? page:0;
// pageKey: later scenes keep their own page; subtitle and portrait settings stay shared in picturebookKey.
export function loadReadingState(pageKey?:string):ReadingState {
  try {
    const state=parseReadingState(localStorage.getItem(picturebookKey));
    return pageKey?{...state,page:validPage(Number(localStorage.getItem(pageKey)))}:state;
  } catch {return parseReadingState(null);}
}
export function saveReadingState(state:ReadingState,pageKey?:string):boolean {
  try {
    if(!pageKey){localStorage.setItem(picturebookKey,JSON.stringify(state));return true;}
    const {page,...settings}=state;
    localStorage.setItem(picturebookKey,JSON.stringify({...parseReadingState(localStorage.getItem(picturebookKey)),...settings}));
    localStorage.setItem(pageKey,String(page));return true;
  } catch {return false;}
}
export function selectLocalVoice(voices:SpeechSynthesisVoice[],speaker:string):SpeechSynthesisVoice|undefined {
  const local = voices.filter(voice=>voice.localService && voice.lang.startsWith('de'));
  const index = speaker==='孩子'?1:speaker==='工作人员'?2:0;
  return local[index % local.length];
}
