import type {Region,BubbleAnchor} from './sceneLayouts.ts';
// Source: S01E01_Complete_Script_Draft_v2.2.md, SC03B (READY_FOR_AI since 2026-12-11). DE/ZH lines are verbatim.
// Page n shows Hub art n.png; recordings are numbered by page (a character's 2nd+ line on a page carries 2, 3…).
// Pages 1, 6 and 9 use the same illustration (the Hub's 1.png, 6.png and 9.png are identical files).
// Keywords are a Lead Developer proposal pending PO confirmation.
export const keywords = ['Karton','Kunststoff','Plastik','Plastiktüte','Joghurtbecher','Milchkarton'];
const img = (n:number) => `/picturebook/s01e01-sc03b/S01E01_SC03B_p0${n}.png`;
const line = (speaker:string,hotspotId:string) => (id:string,de:string,zh:string) => ({speaker,de,zh,audioId:`S01E01_SC03B_${id}.mp3`,hotspotId});
const S = line('SONATA','Sonata'), K = line('孩子','孩子'), J = line('果汁盒','果汁盒');
export const pages = [
  {id:1,image:img(1),narration:false,lines:[
    J('p01_juice_01','Hallo! Ich bin auch noch da!','喂！我也在这里呢！'),
    K('p01_child_01','Wer bist du?','你是谁呀？'),
  ],hotspots:['果汁盒','孩子']},
  // Memory: the carton when it still held juice
  {id:2,image:img(2),narration:false,lines:[
    J('p02_juice_01','In mir war mal Apfelsaft. Jetzt bin ich leer.','我以前装过苹果汁。现在我空啦。'),
  ],hotspots:['果汁盒']},
  {id:3,image:img(3),narration:false,lines:[
    K('p03_child_01','Du hast auch Papier!','你身上也有纸！'),
    J('p03_juice_01','Ja! Ein Teil von mir ist aus Papier!','是呀，我的一部分是纸做的！'),
    K('p03_child_02','Ein Teil?','一部分？'),
    J('p03_juice_02','Schau mal genauer!','再仔细看看嘛！'),
  ],hotspots:['孩子','果汁盒']},
  // The staff member shows the opened carton with a grabber; the child does not touch it
  {id:4,image:img(4),narration:false,lines:[
    K('p04_child_01','Können Sie mir das bitte zeigen?','您能给我看看这个吗？'),
  ],hotspots:['孩子']},
  // Simplified cross-section of this sample only (cardboard outside, plastic inside)
  {id:5,image:img(5),narration:false,lines:[
    J('p05_juice_01','Außen bin ich aus Karton. Innen ist Kunststoff.','我的外面是纸板，里面是塑料。'),
  ],hotspots:['果汁盒']},
  {id:6,image:img(6),narration:false,lines:[
    K('p06_child_01','Kunststoff?','塑料？'),
    K('p06_child_02','Ah! Plastik!','啊！塑料！'),
    J('p06_juice_01','Genau!','对啦！'),
  ],hotspots:['孩子','果汁盒']},
  {id:7,image:img(7),narration:false,lines:[
    K('p07_child_01','Eine Plastiktüte! Und ein Joghurtbecher!','一个塑料袋！还有一个酸奶杯！'),
    K('p07_child_02','Und ein Milchkarton!','还有一个牛奶盒！'),
    J('p07_juice_01','Der Milchkarton ist so ähnlich wie ich!','牛奶盒和我很像呢！'),
    K('p07_child_03','Du hast Papier und Plastik!','你身上既有纸，又有塑料！'),
    J('p07_juice_02','Ja! Beides!','对呀！两种都有！'),
    S('p07_sonata_01','Siehst du wieder Linien?','你又看见那些细线了吗？'),
  ],hotspots:['孩子','果汁盒','Sonata']},
  {id:8,image:img(8),narration:false,lines:[
    K('p08_child_01','Ja! Jetzt sind es noch mehr!','是呀！现在更多啦！'),
    K('p08_child_02','Aber wohin gehörst du?','可是你应该去哪儿呢？'),
    K('p08_child_03','Zum Papier oder zum Plastik?','去纸那边，还是塑料那边？'),
    J('p08_juice_01','Das weiß ich auch nicht.','这个我也不知道呀。'),
  ],hotspots:['孩子','果汁盒']},
  {id:9,image:img(9),narration:false,lines:[
    S('p09_sonata_01','Hm … Das ist gar nicht so einfach.','嗯……这可没有那么简单。'),
    K('p09_child_01','Ich dachte, du bist nur aus Papier.','我刚才还以为你只是纸做的。'),
    J('p09_juice_01','Du hast ja Papier gesehen!','可是你的确看到了纸呀！'),
    J('p09_juice_02','Jetzt kennst du mich ein bisschen besser.','现在你又多了解我一点啦。'),
  ],hotspots:['孩子','果汁盒','Sonata']},
];
// Percent boxes measured on the illustrations. The small juice carton and the child on the network page are widened so they stay a finger-sized target on phones.
type Layout = {hotspots:Record<string,Region>;bubbles:Record<string,BubbleAnchor>};
const parkChild: Region = {left:17,top:8,width:24,height:74}, parkBox: Region = {left:40,top:66,width:19,height:28}, parkCat: Region = {left:58,top:26,width:28,height:56};
const parkBubbles: Record<string,BubbleAnchor> = {孩子:{left:38,top:6,targetX:32,targetY:30},果汁盒:{left:44,top:44,targetX:50,targetY:72},SONATA:{left:60,top:8,targetX:68,targetY:32}};
export const layouts: Layout[] = [
  {hotspots:{果汁盒:parkBox,孩子:parkChild},bubbles:parkBubbles},
  {hotspots:{果汁盒:{left:60,top:17,width:23,height:27}},bubbles:{果汁盒:{left:36,top:8,targetX:66,targetY:30}}},
  {hotspots:{孩子:{left:24,top:7,width:17,height:56},果汁盒:{left:49,top:64,width:18,height:24}},bubbles:{孩子:{left:40,top:6,targetX:33,targetY:25},果汁盒:{left:56,top:44,targetX:56,targetY:73}}},
  {hotspots:{孩子:{left:24,top:40,width:16,height:58}},bubbles:{孩子:{left:6,top:14,targetX:31,targetY:50}}},
  {hotspots:{果汁盒:{left:25,top:4,width:58,height:90}},bubbles:{果汁盒:{left:3,top:8,targetX:30,targetY:40}}},
  {hotspots:{孩子:parkChild,果汁盒:parkBox},bubbles:parkBubbles},
  {hotspots:{孩子:{left:20,top:17,width:23,height:50},果汁盒:{left:40,top:68,width:18,height:26},Sonata:{left:51,top:46,width:32,height:42}},bubbles:{孩子:{left:20,top:4,targetX:32,targetY:30},果汁盒:{left:36,top:52,targetX:46,targetY:72},SONATA:{left:56,top:22,targetX:62,targetY:50}}},
  {hotspots:{孩子:{left:15,top:54,width:14,height:36},果汁盒:{left:34,top:56,width:14,height:26}},bubbles:{孩子:{left:6,top:34,targetX:21,targetY:62},果汁盒:{left:30,top:36,targetX:40,targetY:60}}},
  {hotspots:{孩子:parkChild,果汁盒:parkBox,Sonata:parkCat},bubbles:parkBubbles},
];
