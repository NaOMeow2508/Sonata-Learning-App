import type {Region,BubbleAnchor} from './sceneLayouts.ts';
// Source: S01E01_Complete_Script_Draft_v2.2.md, SC02 (READY_FOR_AI since 2026-12-11). DE/ZH lines are verbatim.
// Page n shows Hub art n.png; recordings are numbered by page (a character's 2nd+ line on a page carries 2, 3…).
// Keywords are a Lead Developer proposal pending PO confirmation.
export const keywords = ['Bruder','suche','leuchtet','Magie','zuhören','leise'];
const img = (n:number) => `/picturebook/s01e01-sc02/S01E01_SC02_p0${n}.png`;
const S = (id:string,de:string,zh:string) => ({speaker:'SONATA',de,zh,audioId:`S01E01_SC02_${id}.mp3`,hotspotId:'Sonata'});
const K = (id:string,de:string,zh:string) => ({speaker:'孩子',de,zh,audioId:`S01E01_SC02_${id}.mp3`,hotspotId:'孩子'});
const M = (id:string,de:string,zh:string) => ({speaker:'神秘声音',de,zh,audioId:`S01E01_SC02_${id}.mp3`,hotspotId:'神秘声音'});
export const pages = [
  {id:1,image:img(1),narration:false,lines:[
    S('p01_sonata_01','Nein. Nur du.','不，只有你。'),
  ],hotspots:['Sonata']},
  {id:2,image:img(2),narration:false,lines:[
    S('p02_sonata_01','Ich heiße Sonata. Und du?','我叫 Sonata。你呢？'),
    K('p02_child_01','Ich heiße Lin Ming.','我叫林明。'),
  ],hotspots:['Sonata','孩子']},
  {id:3,image:img(3),narration:false,lines:[
    S('p03_sonata_01','Hallo, Lin Ming! Ich suche meinen Bruder. Er heißt Marzipan.','你好，林明！我在找我的弟弟。他叫 Marzipan。'),
    K('p03_child_01','Wo ist er?','他在哪儿？'),
    S('p03_sonata_02','Das weiß ich nicht.','我不知道。'),
    K('p03_child_02','Vermisst du ihn?','你想他吗？'),
  ],hotspots:['Sonata','孩子']},
  // Marzipan flashback: Sonata is the large Siamese cat
  {id:4,image:img(4),narration:false,lines:[
    S('p04_sonata_01','Ja. Sehr.','嗯。非常想。'),
  ],hotspots:['Sonata']},
  {id:5,image:img(5),narration:false,lines:[
    S('p05_sonata_01','Schau! Da leuchtet etwas! Das ist sein Zeichen. Er war hier!','快看！那里有东西在发光！那是他的记号。他来过这儿！'),
    K('p05_child_01','Kannst du ihn jetzt finden?','那你现在可以找到他了吗？'),
  ],hotspots:['Sonata','孩子','垃圾桶']},
  {id:6,image:img(6),narration:false,lines:[
    S('p06_sonata_01','Warte mal!','等一下！'),
  ],hotspots:['Sonata']},
  {id:7,image:img(7),narration:false,lines:[
    S('p07_sonata_01','Oh nein! Schon wieder …','哦不！又是这样……'),
    K('p07_child_01','Was ist los?','怎么啦？'),
  ],hotspots:['Sonata','孩子']},
  {id:8,image:img(8),narration:false,lines:[
    S('p08_sonata_01','Meine Magie ist zu schwach. Ich finde seine Spur nicht.','我的魔法太弱了。我找不到他的踪迹。'),
    K('p08_child_01','Warum?','为什么呀？'),
    M('p08_mystery_01','Hallo? Ist da jemand?','喂？有人吗？'),
  ],hotspots:['Sonata','孩子','神秘声音']},
  {id:9,image:img(9),narration:false,lines:[
    K('p09_child_01','Wer spricht da?','谁在说话？'),
    S('p09_sonata_01','Erst mal zuhören. Ganz leise.','先听一听。安安静静的。'),
    M('p09_mystery_01','Ich. Hier unten!','我呀。在下面！'),
  ],hotspots:['孩子','Sonata','神秘声音']},
];
// Percent boxes measured on the illustrations. The mystery voice sits on the bin (page 8) and the paper on the ground (page 9).
type Layout = {hotspots:Record<string,Region>;bubbles:Record<string,BubbleAnchor>};
export const layouts: Layout[] = [
  {hotspots:{Sonata:{left:7,top:50,width:32,height:48}},bubbles:{SONATA:{left:3,top:3,targetX:20,targetY:62}}},
  {hotspots:{Sonata:{left:54,top:41,width:26,height:54},孩子:{left:19,top:6,width:27,height:87}},bubbles:{SONATA:{left:60,top:3,targetX:66,targetY:55},孩子:{left:3,top:3,targetX:32,targetY:30}}},
  {hotspots:{Sonata:{left:58,top:35,width:34,height:63},孩子:{left:20,top:5,width:18,height:92}},bubbles:{SONATA:{left:40,top:3,targetX:74,targetY:50},孩子:{left:60,top:3,targetX:29,targetY:30}}},
  {hotspots:{Sonata:{left:48,top:15,width:48,height:60}},bubbles:{SONATA:{left:3,top:3,targetX:70,targetY:40}}},
  {hotspots:{Sonata:{left:25,top:43,width:20,height:50},孩子:{left:15,top:0,width:27,height:60},垃圾桶:{left:55,top:38,width:10,height:16}},bubbles:{SONATA:{left:60,top:3,targetX:35,targetY:60},孩子:{left:60,top:20,targetX:28,targetY:30}}},
  {hotspots:{Sonata:{left:26,top:29,width:41,height:64}},bubbles:{SONATA:{left:3,top:3,targetX:46,targetY:45}}},
  {hotspots:{Sonata:{left:9,top:28,width:41,height:66},孩子:{left:51,top:4,width:27,height:90}},bubbles:{SONATA:{left:3,top:3,targetX:30,targetY:50},孩子:{left:60,top:3,targetX:62,targetY:25}}},
  {hotspots:{Sonata:{left:46,top:49,width:24,height:42},孩子:{left:21,top:20,width:26,height:70},神秘声音:{left:63,top:23,width:19,height:55}},bubbles:{SONATA:{left:60,top:3,targetX:58,targetY:65},孩子:{left:3,top:3,targetX:33,targetY:35},神秘声音:{left:60,top:20,targetX:72,targetY:40}}},
  {hotspots:{孩子:{left:15,top:3,width:28,height:94},Sonata:{left:57,top:33,width:37,height:63},神秘声音:{left:36,top:66,width:32,height:34}},bubbles:{孩子:{left:45,top:3,targetX:30,targetY:35},SONATA:{left:3,top:3,targetX:75,targetY:50},神秘声音:{left:3,top:20,targetX:50,targetY:85}}},
];
