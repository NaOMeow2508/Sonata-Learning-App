import type {Region,BubbleAnchor} from './sceneLayouts.ts';
// Source: S01E01_Complete_Script_Draft_v2.2.md, SC05 (READY_FOR_AI since 2026-12-11). DE/ZH lines are verbatim.
// Page n shows Hub art n.png; recordings are numbered by page (a character's 2nd+ line on a page carries 2, 3…).
// Page 1's second line (the child's "Also war er wirklich hier!") is the Hub's 1linming.mp3: the PO confirmed the speaker and replaced the earlier, wrongly named 1sonata2.mp3.
// Pages 3–5 show the colour strokes of the riddle (red/yellow/green/blue) as clue shapes only; the palette and strokes are not hotspots.
// Pages 2 and 4 show a speaker only in the art without a line of their own, so only the speaker of a line gets a hotspot.
// Keywords are a Lead Developer proposal pending PO confirmation.
export const keywords = ['Rot','Gelb','Blau','Grün','Zeichen','Rätsel'];
const img = (n:number) => `/picturebook/s01e01-sc05/S01E01_SC05_p${String(n).padStart(2,'0')}.png`;
const line = (speaker:string,hotspotId:string) => (id:string,de:string,zh:string) => ({speaker,de,zh,audioId:`S01E01_SC05_${id}.mp3`,hotspotId});
const S = line('SONATA','Sonata'), K = line('孩子','孩子');
export const pages = [
  {id:1,image:img(1),narration:false,lines:[
    S('p01_sonata_01','Das Zeichen kenne ich! Das ist Marzipans Magie.','这个符号我认识！这是 Marzipan 的魔法。'),
    K('p01_child_01','Also war er wirklich hier!','所以他真的来过这里！'),
  ],hotspots:['孩子','Sonata','调色盘']},
  {id:2,image:img(2),narration:false,lines:[
    K('p02_child_01','Rot, Gelb, Blau … Schau, jetzt ist da auch Grün!','红色、黄色、蓝色……看，现在还有绿色！'),
  ],hotspots:['孩子']},
  {id:3,image:img(3),narration:false,lines:[
    S('p03_sonata_01','Die lange Linie da! Die ist schnell!','看那条长线！它好快！'),
    K('p03_child_01','Und die kurze ist langsamer. Oh! Jetzt hält sie an.','那条短的慢一些。咦！它现在停下来了。'),
  ],hotspots:['孩子','Sonata']},
  {id:4,image:img(4),narration:false,lines:[
    S('p04_sonata_01','Schnell, langsam, Stopp … Soll das ein Rätsel sein?','快、慢、停……这是个谜语吗？'),
  ],hotspots:['Sonata']},
  {id:5,image:img(5),narration:false,lines:[
    K('p05_child_01','Vielleicht. Das kommt mir bekannt vor. Fragen wir jemanden!','也许吧。这些东西我好像在哪里见过。我们去问问别人吧！'),
  ],hotspots:['孩子']},
];
// Percent boxes measured on the illustrations (1920×1080).
type Layout = {hotspots:Record<string,Region>;bubbles:Record<string,BubbleAnchor>};
export const layouts: Layout[] = [
  {hotspots:{孩子:{left:20,top:36,width:12,height:52},Sonata:{left:36,top:57,width:20,height:31},调色盘:{left:35,top:25,width:20,height:25}},bubbles:{孩子:{left:6,top:10,targetX:25,targetY:42},SONATA:{left:58,top:42,targetX:47,targetY:64}}},
  {hotspots:{孩子:{left:18,top:12,width:15,height:55}},bubbles:{孩子:{left:4,top:3,targetX:26,targetY:24}}},
  {hotspots:{孩子:{left:25,top:37,width:14,height:47},Sonata:{left:44,top:49,width:16,height:33}},bubbles:{孩子:{left:6,top:8,targetX:32,targetY:42},SONATA:{left:64,top:56,targetX:53,targetY:64}}},
  {hotspots:{Sonata:{left:32,top:53,width:12,height:30}},bubbles:{SONATA:{left:28,top:6,targetX:37,targetY:58}}},
  {hotspots:{孩子:{left:14,top:37,width:13,height:46}},bubbles:{孩子:{left:3,top:8,targetX:20,targetY:42}}},
];
