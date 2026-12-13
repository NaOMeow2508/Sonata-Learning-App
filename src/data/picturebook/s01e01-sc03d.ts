import type {Region,BubbleAnchor} from './sceneLayouts.ts';
// Source: S01E01_Complete_Script_Draft_v2.2.md, SC03D (READY_FOR_AI since 2026-12-11). DE/ZH lines are verbatim.
// Page n shows Hub art n.png; recordings are numbered by page (a character's 2nd+ line on a page carries 2, 3…).
// All 26 script lines are recorded; Sonata's late recording "Wenn etwas Altes einen neuen Platz findet." is the Hub's sonata补录.mp3,
// stored here as 5sonata2.mp3 (page 5, after the repair/old-book line).
// Pages 7 and 9 use the same illustration (the Hub's 7.png and 9.png are identical files).
// Keywords are a Lead Developer proposal pending PO confirmation.
export const keywords = ['Magie','Dinge','repariert','Buch','Windrad','Geschichte'];
const img = (n:number) => `/picturebook/s01e01-sc03d/S01E01_SC03D_p0${n}.png`;
const line = (speaker:string,hotspotId:string) => (id:string,de:string,zh:string) => ({speaker,de,zh,audioId:`S01E01_SC03D_${id}.mp3`,hotspotId});
const S = line('SONATA','Sonata'), K = line('孩子','孩子'), P = line('纸张','纸张');
export const pages = [
  {id:1,image:img(1),narration:false,lines:[
    K('p01_child_01','Sonata?','Sonata？'),
    S('p01_sonata_01','Ja?','嗯？'),
    K('p01_child_02','Warum ist deine Magie so schwach?','为什么你的魔法那么弱呀？'),
    S('p01_sonata_02','Als ich hierherkam, hatte ich noch viel Magie.','我刚来到这里的时候，还有很多魔法。'),
    S('p01_sonata_03','Aber jetzt ist es anders. Seit ich hier bin, habe ich immer weniger Magie.','可是现在不一样了。自从来到这里，我的魔法就越来越少了。'),
    K('p01_child_03','Hier? Bei den Menschen?','这里？在人类世界吗？'),
  ],hotspots:['孩子','Sonata']},
  // Sonata's memory: walking through the grey city streets
  {id:2,image:img(2),narration:false,lines:[
    S('p02_sonata_01','Hier gibt es so viele Dinge. Viele werden nur kurz benutzt.','这里有好多好多东西。很多东西只被使用了很短的时间。'),
    S('p02_sonata_02','Viele Dinge werden schnell weggeworfen. Dann liegen sie einfach da.','很多东西很快就被扔掉了。然后就那样躺在那里。'),
  ],hotspots:['Sonata']},
  {id:3,image:img(3),narration:false,lines:[
    S('p03_sonata_01','An solchen Orten spüre ich oft nur wenig Magie.','在这样的地方，我常常只能感受到很少的魔法。'),
  ],hotspots:['Sonata']},
  {id:4,image:img(4),narration:false,lines:[
    K('p04_child_01','Aber warum?','可是为什么呢？'),
    S('p04_sonata_01','Das weiß ich noch nicht genau. Aber ich habe etwas entdeckt!','我还不完全明白。不过，我发现了一件事情！'),
    S('p04_sonata_02','Manchmal spüre ich plötzlich wieder Magie.','有时候，我会突然重新感受到魔法。'),
    K('p04_child_02','Wann?','什么时候呀？'),
  ],hotspots:['孩子','Sonata']},
  // Memory: a man repairs an old bicycle; a child gives an old storybook to another child (the glowing wheel carries Sonata's voice)
  {id:5,image:img(5),narration:false,lines:[
    S('p05_sonata_01','Wenn jemand etwas repariert. Oder wenn jemand ein altes Buch verschenkt.','当有人修好一件东西的时候。或者，当有人把旧书送给别人的时候。'),
    S('p05_sonata_02','Wenn etwas Altes einen neuen Platz findet.','当旧东西找到一个新的归属的时候。'),
  ],hotspots:['Sonata']},
  // Close-up of Sonata's paw with a tiny spark (the child's hotspot sits on the spark he asks about)
  {id:6,image:img(6),narration:false,lines:[
    K('p06_child_01','Dann kommt deine Magie zurück?','然后你的魔法就回来了吗？'),
    S('p06_sonata_01','Ja. Ein kleines bisschen.','是呀。一点点。'),
  ],hotspots:['孩子','Sonata']},
  {id:7,image:img(7),narration:false,lines:[
    K('p07_child_01','Du möchtest doch wieder Papier sein, oder?','你不是想重新变成纸吗？'),
    P('p07_papier_01','Ja! Sehr gerne!','是呀！我可想啦！'),
    K('p07_child_02','Was möchtest du denn werden?','那你想变成什么呢？'),
  ],hotspots:['孩子','纸张']},
  // Imagined futures of the paper: a new notebook, a picture book, a paper pinwheel (three panels, one paper voice)
  {id:8,image:img(8),narration:false,lines:[
    P('p08_papier_01','Hm … Vielleicht ein neues Heft.','嗯……也许是一本新的练习本。'),
    P('p08_papier_02','Oder ein Buch mit vielen Bildern!','或者一本有好多图片的书！'),
    P('p08_papier_03','Oder ein Windrad aus Papier!','或者一个纸风车！'),
  ],hotspots:['纸张']},
  {id:9,image:img(9),narration:false,lines:[
    P('p09_papier_01','Vielleicht wartet irgendwo eine neue Geschichte auf mich!','也许在某个地方，正有一个新的故事等着我呢！'),
    K('p09_child_01','Dann ist deine Geschichte noch nicht zu Ende!','那你的故事还没有结束呀！'),
    S('p09_sonata_01','Noch nicht zu Ende …','还没有结束……'),
  ],hotspots:['纸张','孩子','Sonata']},
];
// Percent boxes measured on the illustrations. Small targets (Sonata on page 2, the paper on pages 7/9) are widened so they stay finger-sized on phones.
type Layout = {hotspots:Record<string,Region>;bubbles:Record<string,BubbleAnchor>};
const parkChild: Region = {left:38,top:8,width:34,height:76}, parkCat: Region = {left:75,top:28,width:20,height:42}, parkPaper: Region = {left:24,top:58,width:29,height:34};
export const layouts: Layout[] = [
  {hotspots:{孩子:{left:20,top:12,width:28,height:75},Sonata:{left:51,top:28,width:36,height:58}},bubbles:{孩子:{left:20,top:4,targetX:36,targetY:26},SONATA:{left:58,top:12,targetX:66,targetY:38}}},
  {hotspots:{Sonata:{left:40,top:58,width:20,height:32}},bubbles:{SONATA:{left:30,top:36,targetX:49,targetY:66}}},
  {hotspots:{Sonata:{left:28,top:5,width:48,height:80}},bubbles:{SONATA:{left:4,top:12,targetX:38,targetY:32}}},
  {hotspots:{孩子:{left:22,top:5,width:29,height:85},Sonata:{left:50,top:30,width:36,height:66}},bubbles:{孩子:{left:6,top:8,targetX:35,targetY:28},SONATA:{left:56,top:10,targetX:62,targetY:42}}},
  {hotspots:{Sonata:{left:24,top:42,width:22,height:46}},bubbles:{SONATA:{left:36,top:10,targetX:34,targetY:55}}},
  {hotspots:{孩子:{left:16,top:40,width:22,height:38},Sonata:{left:40,top:5,width:45,height:60}},bubbles:{孩子:{left:6,top:20,targetX:24,targetY:46},SONATA:{left:42,top:4,targetX:54,targetY:30}}},
  {hotspots:{孩子:parkChild,纸张:parkPaper},bubbles:{孩子:{left:20,top:4,targetX:46,targetY:22},纸张:{left:26,top:40,targetX:34,targetY:62}}},
  {hotspots:{纸张:{left:5,top:35,width:90,height:55}},bubbles:{纸张:{left:30,top:12,targetX:50,targetY:42}}},
  {hotspots:{纸张:parkPaper,孩子:parkChild,Sonata:parkCat},bubbles:{纸张:{left:26,top:40,targetX:34,targetY:62},孩子:{left:20,top:4,targetX:46,targetY:22},SONATA:{left:60,top:6,targetX:84,targetY:34}}},
];
