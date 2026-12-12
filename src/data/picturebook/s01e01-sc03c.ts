import type {Region,BubbleAnchor} from './sceneLayouts.ts';
// Source: S01E01_Complete_Script_Draft_v2.2.md, SC03C (READY_FOR_AI since 2026-12-11). DE/ZH lines are verbatim.
// Page n shows Hub art n.png; recordings are numbered by page (a character's 2nd+ line on a page carries 2, 3…).
// Page 2 is the child's memory (a kitchen counter), so the child's hotspot sits on the remembered apple core and orange peel.
// Keywords are a Lead Developer proposal pending PO confirmation.
export const keywords = ['Banane','Schale','gelb','Apfelrest','Orangenschale','Obst'];
const img = (n:number) => `/picturebook/s01e01-sc03c/S01E01_SC03C_p0${n}.png`;
const line = (speaker:string,hotspotId:string) => (id:string,de:string,zh:string) => ({speaker,de,zh,audioId:`S01E01_SC03C_${id}.mp3`,hotspotId});
const K = line('孩子','孩子'), B = line('香蕉皮','香蕉皮');
export const pages = [
  {id:1,image:img(1),narration:false,lines:[
    B('p01_banana_01','Hallo?! Habt ihr mich vergessen?','喂？！你们是不是把我忘啦？'),
    K('p01_child_01','Eine Banane!','一根香蕉！'),
    B('p01_banana_02','Nur die Schale! Die Banane hat schon jemand gegessen.','就剩皮啦！香蕉早就被人吃掉了。'),
    K('p01_child_02','Ihr seid beide gelb!','你们两个都是黄色的！'),
    B('p01_banana_03','Ja! Aber ich bin keine Verpackung.','对呀！不过我可不是包装盒。'),
    K('p01_child_03','Du bist eine Schale.','你是果皮。'),
  ],hotspots:['香蕉皮','孩子']},
  // Memory: apple core and orange peel on a kitchen counter
  {id:2,image:img(2),narration:false,lines:[
    K('p02_child_01','Ein Apfelrest! Eine Orangenschale!','苹果核！橘子皮！'),
  ],hotspots:['孩子']},
  {id:3,image:img(3),narration:false,lines:[
    B('p03_banana_01','Genau! Wir sind Reste von Obst.','对啦！我们都是吃水果后剩下的东西。'),
    K('p03_child_01','Die gleiche Farbe … aber nicht das Gleiche.','一样的颜色……但不是一样的东西。'),
    B('p03_banana_02','Richtig!','没错！'),
  ],hotspots:['香蕉皮','孩子']},
];
// Percent boxes measured on the illustrations. The banana peel on page 1 and the child are widened so they stay finger-sized targets on phones.
type Layout = {hotspots:Record<string,Region>;bubbles:Record<string,BubbleAnchor>};
export const layouts: Layout[] = [
  {hotspots:{香蕉皮:{left:28,top:60,width:17,height:28},孩子:{left:15,top:32,width:15,height:52}},bubbles:{香蕉皮:{left:34,top:42,targetX:36,targetY:68},孩子:{left:20,top:14,targetX:23,targetY:38}}},
  {hotspots:{孩子:{left:43,top:32,width:42,height:42}},bubbles:{孩子:{left:40,top:8,targetX:55,targetY:36}}},
  {hotspots:{香蕉皮:{left:36,top:60,width:25,height:30},孩子:{left:13,top:8,width:33,height:72}},bubbles:{香蕉皮:{left:57,top:52,targetX:50,targetY:70},孩子:{left:46,top:5,targetX:40,targetY:22}}},
];
