import {copy} from '../content.ts';
import {picturebookText} from './interfaceText.ts';
import * as sc01 from './s01e01-sc01.ts';
import * as sc02 from './s01e01-sc02.ts';
import {sceneLayouts} from './sceneLayouts.ts';
import type {Region,BubbleAnchor} from './sceneLayouts.ts';

type Line = {speaker:string;de:string;zh:string;audioId:string;hotspotId:string};
type Page = {id:number;image:string;narration:boolean;lines:Line[];hotspots:string[]};
export type Scene = {
  route:string; title:typeof picturebookText[string]; keywords:string[]; pages:Page[];
  layouts:{hotspots:Record<string,Region>;bubbles:Record<string,BubbleAnchor>}[];
  legacy:boolean; // SC01-only rules: magic/meow effects on pages 2–3 and the page-9 guided order
  effects?:Record<number,Record<string,string>>; // page index → tappable object → sound file (optional, not required for page completion)
  next?:string; pageKey?:string; // pageKey: storage key for this scene's page (SC01 keeps the original shared key)
};

export const scenes: Scene[] = [
  {route:'picturebook/s01e01-sc01',title:picturebookText['Sonata 的初次相遇'],keywords:sc01.keywords,pages:sc01.pages,layouts:sceneLayouts,legacy:true,next:'picturebook/s01e01-sc02'},
  {route:'picturebook/s01e01-sc02',title:copy('Sonata 在找谁？','Wen sucht Sonata?',{en:'Who Is Sonata Looking For?',uk:'Кого шукає Sonata?',tr:'Sonata kimi arıyor?',ru:'Кого ищет Sonata?',ar:'عمّن تبحث سوناتا؟',fa:'سوناتا دنبال کیست؟'}),keywords:sc02.keywords,pages:sc02.pages,layouts:sc02.layouts,legacy:false,effects:{7:{纸张:'S01E01_SC02_wind.wav'},8:{纸张:'S01E01_SC02_rustle.wav'}},pageKey:'kleine-welten-picturebook-v1-sc02-page'},
];

export const endHint = {
  next: copy('本场已听完！可以再读一遍，或进入下一场。','Du hast diese Szene zu Ende gehört! Lies sie noch einmal oder gehe zur nächsten Szene.',{en:'You have listened to the whole scene! Read it again, or go on to the next scene.',uk:'Ви прослухали всю сцену! Прочитайте її ще раз або перейдіть до наступної сцени.',tr:'Sahnenin tamamını dinlediniz! Bir kez daha okuyun ya da sonraki sahneye geçin.',ru:'Вы прослушали всю сцену! Прочитайте её ещё раз или перейдите к следующей сцене.',ar:'انتهيتِ من الاستماع إلى المشهد كاملًا! اقرئيه مرة أخرى أو انتقلي إلى المشهد التالي.',fa:'کل این صحنه را گوش دادی! دوباره بخوانش یا به صحنه بعدی برو.'}),
  last: copy('本场已听完！后面的故事还在准备中，可以再读一遍，或返回剧集目录。','Du hast diese Szene zu Ende gehört! Die weitere Geschichte wird noch vorbereitet. Lies sie noch einmal oder kehre zur Folgenübersicht zurück.',{en:'You have listened to the whole scene! The rest of the story is still being prepared. Read it again, or go back to the episode list.',uk:'Ви прослухали всю сцену! Далі історія ще готується. Прочитайте її ще раз або поверніться до списку епізодів.',tr:'Sahnenin tamamını dinlediniz! Hikâyenin devamı hazırlanıyor. Bir kez daha okuyun ya da bölüm listesine dönün.',ru:'Вы прослушали всю сцену! Продолжение истории ещё готовится. Прочитайте её ещё раз или вернитесь к списку серий.',ar:'انتهيتِ من الاستماع إلى المشهد كاملًا! بقية القصة قيد الإعداد. اقرئيه مرة أخرى أو عودي إلى قائمة الحلقات.',fa:'کل این صحنه را گوش دادی! ادامهٔ داستان هنوز در حال آماده‌سازی است. دوباره بخوانش یا به فهرست قسمت‌ها برگرد.'}),
  nextLabel: copy('下一场','Nächste Szene',{en:'Next scene',uk:'Наступна сцена',tr:'Sonraki sahne',ru:'Следующая сцена',ar:'المشهد التالي',fa:'صحنه بعدی'}),
};
