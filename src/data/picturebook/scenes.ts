import {copy} from '../content.ts';
import {picturebookSeason} from '../picturebookCatalog.ts';
import * as sc01 from './s01e01-sc01.ts';
import * as sc02 from './s01e01-sc02.ts';
import * as sc03a from './s01e01-sc03a.ts';
import * as sc03b from './s01e01-sc03b.ts';
import * as sc03c from './s01e01-sc03c.ts';
import * as sc03d from './s01e01-sc03d.ts';
import * as sc03e from './s01e01-sc03e.ts';
import * as sc04 from './s01e01-sc04.ts';
import * as sc05 from './s01e01-sc05.ts';
import * as sc06 from './s01e01-sc06.ts';
import {sceneLayouts} from './sceneLayouts.ts';
import type {Region,BubbleAnchor} from './sceneLayouts.ts';

type Line = {speaker:string;de:string;zh:string;audioId:string;hotspotId:string};
type Page = {id:number;image:string;narration:boolean;lines:Line[];hotspots:string[]};
type Layout = {hotspots:Record<string,Region>;bubbles:Record<string,BubbleAnchor>};
export type Scene = {
  route:string; title:(typeof picturebookSeason)['episodes'][number]['title']; keywords:string[]; pages:Page[]; layouts:Layout[];
  legacy:boolean; // SC01-only rules keyed by page index 0–8 (magic/meow effects on pages 2–3, page-9 guided order); later pages are unaffected
};
type Part = {pages:Page[];layouts:Layout[];keywords:string[]};

// One episode = one continuous story. To add the next scene: create its data file (pages, layouts, keywords)
// and append it to the end of `parts`; its pages are numbered after the existing ones, so earlier page numbers never move.
const parts: Part[] = [
  {pages:sc01.pages,layouts:sceneLayouts,keywords:sc01.keywords},
  {pages:sc02.pages,layouts:sc02.layouts,keywords:sc02.keywords},
  {pages:sc03a.pages,layouts:sc03a.layouts,keywords:sc03a.keywords},
  {pages:sc03b.pages,layouts:sc03b.layouts,keywords:sc03b.keywords},
  {pages:sc03c.pages,layouts:sc03c.layouts,keywords:sc03c.keywords},
  {pages:sc03d.pages,layouts:sc03d.layouts,keywords:sc03d.keywords},
  {pages:sc03e.pages,layouts:sc03e.layouts,keywords:sc03e.keywords},
  {pages:sc04.pages,layouts:sc04.layouts,keywords:sc04.keywords},
  {pages:sc05.pages,layouts:sc05.layouts,keywords:sc05.keywords},
  {pages:sc06.pages,layouts:sc06.layouts,keywords:sc06.keywords},
];
const episode = (id:string,route:string) => ({
  route,
  title:picturebookSeason.episodes.find(value=>value.id===id)!.title,
  keywords:[...new Set(parts.flatMap(part=>part.keywords))],
  pages:parts.flatMap(part=>part.pages).map((page,index)=>({...page,id:index+1})),
  layouts:parts.flatMap(part=>part.layouts),
  legacy:true,
});

export const scenes: Scene[] = [episode('s01e01','picturebook/s01e01')];

export const endHint = {
  last: copy('目前的故事已听完！后面的故事还在准备中，可以再读一遍，或返回剧集目录。','Du hast die Geschichte bis hierher gehört! Wie es weitergeht, wird noch vorbereitet. Lies sie noch einmal oder kehre zur Folgenübersicht zurück.',{en:'You have heard the story so far! The rest is still being prepared. Read it again, or go back to the episode list.',uk:'Ви прослухали історію до цього місця! Продовження ще готується. Прочитайте її ще раз або поверніться до списку епізодів.',tr:'Hikâyenin şimdiye kadarki kısmını dinlediniz! Devamı hazırlanıyor. Bir kez daha okuyun ya da bölüm listesine dönün.',ru:'Вы прослушали историю до этого места! Продолжение ещё готовится. Прочитайте её ещё раз или вернитесь к списку серий.',ar:'استمعتِ إلى القصة حتى هنا! بقية القصة قيد الإعداد. اقرئيها مرة أخرى أو عودي إلى قائمة الحلقات.',fa:'داستان را تا اینجا گوش دادی! ادامه هنوز در حال آماده‌سازی است. دوباره بخوانش یا به فهرست قسمت‌ها برگرد.'}),
};