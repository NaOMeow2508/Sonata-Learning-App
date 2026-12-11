export const picturebookKey = 'kleine-welten-picturebook-v1';
export const noVoiceMessage = '本机暂无可用的德语语音，请阅读字幕。';
export type ReadingState = {page:number; subtitles:'parallel'|'reveal'; configured:boolean; portraitDismissed:boolean};
export function parseReadingState(raw:string|null,pageCount:number):ReadingState {
  const defaults:ReadingState = {page:0,subtitles:'parallel',configured:false,portraitDismissed:false};
  try {
    const value = JSON.parse(raw || 'null');
    if (!value || typeof value !== 'object') return defaults;
    return {page:validPage(value.page,pageCount),subtitles:value.subtitles==='reveal'?'reveal':'parallel',configured:value.configured===true,portraitDismissed:value.portraitDismissed===true};
  } catch {return defaults;}
}
const validPage=(page:unknown,pageCount:number):number=>typeof page==='number' && Number.isInteger(page) && page>=0 && page<pageCount ? page:0;
// Before SC02 joined the episode as pages 10–18, its page was stored separately under this key (0–8).
const sc02PageKey='kleine-welten-picturebook-v1-sc02-page';
export function loadReadingState(pageCount:number):ReadingState {
  try {
    const state=parseReadingState(localStorage.getItem(picturebookKey),pageCount);
    const old=localStorage.getItem(sc02PageKey);
    if(old===null)return state;
    try{localStorage.removeItem(sc02PageKey);}catch{/* storage blocked: reading still works */}
    const page=9+Number(old);
    return Number.isInteger(page)&&page>=9&&page<18&&page<pageCount?{...state,page}:state;
  } catch {return parseReadingState(null,pageCount);}
}
export function saveReadingState(state:ReadingState):boolean {
  try {localStorage.setItem(picturebookKey,JSON.stringify(state));return true;} catch {return false;}
}
export function selectLocalVoice(voices:SpeechSynthesisVoice[],speaker:string):SpeechSynthesisVoice|undefined {
  const local = voices.filter(voice=>voice.localService && voice.lang.startsWith('de'));
  const index = speaker==='孩子'?1:speaker==='工作人员'?2:0;
  return local[index % local.length];
}
