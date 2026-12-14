import type {Region,BubbleAnchor} from './sceneLayouts.ts';
// Source: S01E01_Complete_Script_Draft_v2.2.md, SC06 (READY_FOR_AI since 2026-12-11). DE/ZH lines are verbatim.
// Page n shows Hub art n.png; recordings are numbered by page (a character's 2nd+ line on a page carries 2, 3…).
// Hub names are mapped to ASCII here: 老人→oldman, 护工 (the script's 陪护者)→carer.
// All 19 script lines are recorded; the old man's late recording "Gern geschehen!" is the Hub's 补录：老人.mp3, stored here as 8oldman2.mp3 (last line of page 8).
// Hub art 9 is the same picture as art 2 and art 8 the same as art 6; arts 4 and 5 are the same as SC05's pages 4 and 5. The art is used as supplied.
// Pages without a line for a visible character (the carer on pages 1 and 8, Sonata on pages 1–6 and 8, the child on page 3) get no hotspot for them.
// Keywords are a Lead Developer proposal pending PO confirmation.
export const keywords = ['Zug','Straßenbahn','Bus','Schienen','Rätsel','Hinweis'];
const img = (n:number) => `/picturebook/s01e01-sc06/S01E01_SC06_p${String(n).padStart(2,'0')}.png`;
const line = (speaker:string,hotspotId:string) => (id:string,de:string,zh:string) => ({speaker,de,zh,audioId:`S01E01_SC06_${id}.mp3`,hotspotId});
const S = line('SONATA','Sonata'), K = line('孩子','孩子'), O = line('老人','老人'), C = line('陪护者','陪护者');
export const pages = [
  {id:1,image:img(1),narration:false,lines:[
    K('p01_child_01','Entschuldigung! Können Sie uns bitte helfen?','打扰一下！您能帮帮我们吗？'),
    O('p01_oldman_01','Klar. Was gibt’s?','当然。怎么啦？'),
  ],hotspots:['孩子','老人']},
  {id:2,image:img(2),narration:false,lines:[
    K('p02_child_01','Da sind Linien. Eine ist lang und schnell. Sie sieht aus wie viele Wagen hintereinander.','那里有几条线。一条又长又快，看起来像许多车厢连在一起。'),
    K('p02_child_02','Eine andere fährt auf Schienen mitten auf der Straße.','另一条沿着马路中间的轨道走。'),
  ],hotspots:['孩子']},
  {id:3,image:img(3),narration:false,lines:[
    O('p03_oldman_01','Linien? Ich kann sie nicht sehen. Aber ich rate gern. Ein Zug und eine Straßenbahn?','线条？我看不见它们。不过我喜欢猜谜。是火车和有轨电车吗？'),
  ],hotspots:['老人']},
  {id:4,image:img(4),narration:false,lines:[
    K('p04_child_01','Ja, das passt! Die nächste fährt ohne Schienen. Sie hält an einem Schild mit einem H.','对，这说得通！下一条没有轨道。它在一个写着 H 的牌子旁停下。'),
  ],hotspots:['孩子']},
  {id:5,image:img(5),narration:false,lines:[
    K('p05_child_01','Und die letzte fährt nach unten. Da sehe ich ein großes U.','最后一条往下面走。那里有一个大大的 U。'),
  ],hotspots:['孩子']},
  {id:6,image:img(6),narration:false,lines:[
    O('p06_oldman_01','Das klingt nach einem Bus und der U-Bahn!','听起来像是公交车和地铁！'),
    C('p06_carer_01','Er war früher Ingenieur. Solche Rätsel mag er.','他以前是工程师。他喜欢这种谜语。'),
  ],hotspots:['老人','陪护者']},
  {id:7,image:img(7),narration:false,lines:[
    K('p07_child_01','Ein Zug, eine Straßenbahn, ein Bus und die U-Bahn!','火车、有轨电车、公交车，还有地铁！'),
    S('p07_sonata_01','Da ist der nächste Hinweis!','下一条线索在那里！'),
  ],hotspots:['孩子','Sonata']},
  {id:8,image:img(8),narration:false,lines:[
    K('p08_child_01','Wo ist die Bushaltestelle?','公交车站在哪儿？'),
    O('p08_oldman_01','Da vorn. Gleich rechts.','就在前面。出门往右。'),
    K('p08_child_02','Danke für Ihre Hilfe!','谢谢您的帮助！'),
    O('p08_oldman_02','Gern geschehen!','不客气！'),
  ],hotspots:['孩子','老人']},
  {id:9,image:img(9),narration:false,lines:[
    S('p09_sonata_01','Danke, Lin Ming. Ohne dich hätte ich das nicht verstanden.','谢谢你，林明。没有你，我就看不懂这个谜语了。'),
    K('p09_child_01','Und ohne dich hätte ich die Linien nicht entdeckt.','没有你，我也不会发现这些线。'),
  ],hotspots:['孩子','Sonata']},
  {id:10,image:img(10),narration:false,lines:[
    S('p10_sonata_01','Ich suche weiter!','我接着去找啦！'),
    K('p10_child_01','Viel Glück, Sonata! Bis bald!','祝你顺利，Sonata！回头见！'),
  ],hotspots:['孩子','Sonata']},
];
// Percent boxes measured on the illustrations. Page 10 is a wide shot: the child and the cat are widened so they stay finger-sized on phones.
type Layout = {hotspots:Record<string,Region>;bubbles:Record<string,BubbleAnchor>};
export const layouts: Layout[] = [
  {hotspots:{孩子:{left:29,top:41,width:14,height:45},老人:{left:50,top:23,width:17,height:65}},bubbles:{孩子:{left:14,top:12,targetX:35,targetY:44},老人:{left:48,top:3,targetX:58,targetY:27}}},
  {hotspots:{孩子:{left:18,top:32,width:13,height:60}},bubbles:{孩子:{left:4,top:8,targetX:24,targetY:36}}},
  {hotspots:{老人:{left:50,top:10,width:50,height:88}},bubbles:{老人:{left:22,top:4,targetX:62,targetY:30}}},
  {hotspots:{孩子:{left:18,top:39,width:14,height:45}},bubbles:{孩子:{left:4,top:12,targetX:24,targetY:44}}},
  {hotspots:{孩子:{left:14,top:37,width:13,height:46}},bubbles:{孩子:{left:3,top:8,targetX:20,targetY:42}}},
  {hotspots:{老人:{left:46,top:13,width:23,height:76},陪护者:{left:69,top:17,width:11,height:70}},bubbles:{老人:{left:26,top:3,targetX:56,targetY:22},陪护者:{left:62,top:3,targetX:73,targetY:26}}},
  {hotspots:{孩子:{left:15,top:38,width:13,height:50},Sonata:{left:28,top:59,width:17,height:28}},bubbles:{孩子:{left:4,top:12,targetX:20,targetY:42},SONATA:{left:46,top:62,targetX:38,targetY:68}}},
  {hotspots:{孩子:{left:26,top:41,width:13,height:50},老人:{left:46,top:13,width:23,height:76}},bubbles:{孩子:{left:6,top:12,targetX:31,targetY:46},老人:{left:28,top:2,targetX:56,targetY:22}}},
  {hotspots:{孩子:{left:18,top:32,width:13,height:60},Sonata:{left:63,top:60,width:21,height:33}},bubbles:{孩子:{left:4,top:8,targetX:24,targetY:38},SONATA:{left:56,top:40,targetX:72,targetY:66}}},
  {hotspots:{孩子:{left:66,top:39,width:10,height:28},Sonata:{left:15,top:64,width:18,height:28}},bubbles:{孩子:{left:44,top:14,targetX:70,targetY:42},SONATA:{left:6,top:40,targetX:22,targetY:68}}},
];
