export type Route = 'home' | 'map' | 'story' | 'mother' | 'lesson' | 'learn' | 'world' | 'tasks' | 'picturebook/s01e01' | 'picturebooks' | 'picturebooks/season-1' | 'picturebooks/season-2' | 'picturebooks/season-3' | 'picturebooks/season-4';
import {isLang} from '../i18n/index.ts';
import type {Lang} from '../i18n/index.ts';
import {chapter} from '../data/content.ts';
/** How many things the child sorts in the adventure (the progress counter and the finish screen follow the chapter data). */
export const CHILD_TOTAL = chapter.items.length;
/** The last thing to sort: its button says "finish", every earlier one says "next". */
export const isLastChildItem = (index: number): boolean => index === CHILD_TOTAL - 1;
// appLanguage is the only stored language preference. Interface text, teaching translations and parent help all follow it.
// The learning language is fixed to German and is not stored.
export type Progress = {version:1;appLanguage:Lang;mode:'child'|'mother';child:{index:number;completed:boolean;paused:boolean};adult:{step:number;completed:boolean;paused:boolean};tasks:boolean[]};
export const initialProgress = (): Progress => ({version:1,appLanguage:'zh',mode:'child',child:{index:0,completed:false,paused:false},adult:{step:0,completed:false,paused:false},tasks:[false,false,false]});
export const storageKey = 'kleine-welten-v1';
export function parseProgress(raw:string|null):Progress {
 const fallback=initialProgress();
 try {
  const p=JSON.parse(raw || 'null');if(p?.version!==1)return fallback;
  const bounded=(n:unknown,max:number)=>Number.isInteger(n)&&typeof n==='number'&&n>=0&&n<=max?n:0;
  const index=bounded(p.child?.index,CHILD_TOTAL),step=bounded(p.adult?.step,4);
  // Language preference order: appLanguage (current), then `language` (oldest single-language saves), then `familyLanguage` (dual-selector saves), then zh.
  const appLanguage:Lang=[p.appLanguage,p.language,p.familyLanguage].find(isLang) ?? 'zh';
  return {version:1,appLanguage,mode:p.mode==='mother'?'mother':'child',child:{index,completed:index===CHILD_TOTAL,paused:p.child?.paused===true&&index<CHILD_TOTAL},adult:{step,completed:step===4,paused:p.adult?.paused===true&&step<4},tasks:Array.from({length:3},(_,i)=>p.tasks?.[i]===true)};
 } catch{return fallback;}
}
export function loadProgress():Progress {try{return parseProgress(localStorage.getItem(storageKey));}catch{return initialProgress();}}
export function saveProgress(p:Progress):boolean {try{localStorage.setItem(storageKey,JSON.stringify(p));return true;}catch{return false;}}
export function sortItem(p:Progress,choice:string,correct:string):Progress {
 if(p.child.paused||p.child.completed||choice!==correct)return p;
 const index=Math.min(CHILD_TOTAL,p.child.index+1);return {...p,child:{index,paused:false,completed:index===CHILD_TOTAL}};
}
export function advanceAdult(p:Progress):Progress {
 if(p.adult.paused||p.adult.completed)return p;
 const step=Math.min(4,p.adult.step+1);return {...p,adult:{step,paused:false,completed:step===4}};
}
export function getRoute(hash:string):Route {const value=hash.replace(/^#\/?/,'').split('?')[0].replace(/^(picturebook\/s01e01)-sc0[12]$/,'$1');return ['home','map','story','mother','lesson','learn','world','tasks','picturebook/s01e01','picturebooks','picturebooks/season-1','picturebooks/season-2','picturebooks/season-3','picturebooks/season-4'].includes(value)?value as Route:'home';}
// Episode picker: the home cards open the season list first. `for` remembers which feature the chosen episode should open.
export type PickTarget='map'|'mother'|'tasks';
export const pickTargets:PickTarget[]=['map','mother','tasks'];
export const hashFor=(route:Route,pick?:PickTarget|null)=>`#/${route}${pick?`?for=${pick}`:''}`;
export function getPick(hash:string):PickTarget|null {
 const m=/[?&]for=(map|mother|tasks)(?:&|$)/.exec(hash);const route=getRoute(hash);
 return m&&route.startsWith('picturebooks')?m[1] as PickTarget:null;
}
