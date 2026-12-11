import type {Region,BubbleAnchor} from './sceneLayouts.ts';
// Source: S01E01_Complete_Script_Draft_v2.2.md, SC03A (READY_FOR_AI since 2026-12-11). DE/ZH lines are verbatim.
// Page n shows Hub art n.png; recordings are numbered by page (a character's 2nd+ line on a page carries 2, 3…).
// Keywords are a Lead Developer proposal pending PO confirmation.
export const keywords = ['Papier','Heft','Wunsch','Papiertonne','Zeitung','Linien'];
const img = (n:number) => `/picturebook/s01e01-sc03a/S01E01_SC03A_p0${n}.png`;
const line = (speaker:string,hotspotId:string) => (id:string,de:string,zh:string) => ({speaker,de,zh,audioId:`S01E01_SC03A_${id}.mp3`,hotspotId});
const S = line('SONATA','Sonata'), K = line('孩子','孩子'), P = line('纸张','纸张'), W = line('工作人员','工作人员');
export const pages = [
  {id:1,image:img(1),narration:false,lines:[
    K('p01_child_01','Wer bist du?','你是谁呀？'),
  ],hotspots:['孩子']},
  // Past story: the exercise book (the child's hand is the drawing hand)
  {id:2,image:img(2),narration:false,lines:[
    P('p02_papier_01','Ich war mal ein Blatt in einem Heft.','我以前是一本练习本里的一页纸。'),
    K('p02_child_01','In einem Heft?','练习本里？'),
  ],hotspots:['纸张','孩子']},
  // Silent: the paper unfolds in the wind (4:3 art)
  {id:3,image:img(3),narration:false,lines:[],hotspots:[]},
  {id:4,image:img(4),narration:false,lines:[
    K('p04_child_01','Und jetzt?','那现在呢？'),
    P('p04_papier_01','Jetzt liege ich hier. Aber ich habe noch einen Wunsch!','现在我就躺在这里啦。不过我还有一个愿望！'),
    K('p04_child_02','Einen Wunsch?','一个愿望？'),
    P('p04_papier_02','Ich möchte wieder zu neuem Papier werden. Vielleicht zu einer Seite in einem Buch!','我想重新变成新的纸。说不定还能成为一本书里的一页呢！'),
    K('p04_child_03','Geht das?','这也可以吗？'),
  ],hotspots:['孩子','纸张']},
  {id:5,image:img(5),narration:false,lines:[
    K('p05_child_01','Kann man aus altem Papier neues Papier machen?','可以用旧纸做出新的纸吗？'),
    W('p05_staff_01','Ja, natürlich! Aus altem Papier kann man neues Papier machen.','当然可以呀！旧纸可以用来制作新的纸。'),
    W('p05_staff_02','Dafür gibt es die Papiertonne.','所以我们才有纸类回收桶呀。'),
  ],hotspots:['孩子','工作人员']},
  {id:6,image:img(6),narration:false,lines:[
    K('p06_child_01','Eine Zeitung! Das ist auch Papier!','一份报纸！这个也是纸！'),
  ],hotspots:['孩子']},
  {id:7,image:img(7),narration:false,lines:[
    K('p07_child_01','Und das hier auch!','还有这个也是！'),
  ],hotspots:['孩子']},
  {id:8,image:img(8),narration:false,lines:[
    K('p08_child_01','Sonata! Schau mal!','Sonata！快看！'),
    S('p08_sonata_01','Was denn?','看什么呀？'),
    K('p08_child_02','Die Linien! Siehst du sie?','那些细线！你看见了吗？'),
    S('p08_sonata_02','Welche Linien?','什么线呀？'),
    K('p08_child_03','Hier! Zwischen dem Papier und der Zeitung!','这里！纸和报纸之间！'),
    S('p08_sonata_03','Ich sehe nichts.','我什么也没看见。'),
    K('p08_child_04','Aber sie sind da …','可是它们就在那里呀……'),
  ],hotspots:['孩子','Sonata']},
];
// Percent boxes measured on the illustrations. Child hotspots on pages 5–7 are widened so they stay a finger-sized target on phones.
type Layout = {hotspots:Record<string,Region>;bubbles:Record<string,BubbleAnchor>};
export const layouts: Layout[] = [
  {hotspots:{孩子:{left:31,top:12,width:31,height:69}},bubbles:{孩子:{left:53,top:12,targetX:46,targetY:30}}},
  {hotspots:{纸张:{left:42,top:21,width:36,height:48},孩子:{left:63,top:55,width:20,height:45}},bubbles:{纸张:{left:57,top:10,targetX:60,targetY:40},孩子:{left:66,top:38,targetX:73,targetY:66}}},
  {hotspots:{},bubbles:{}},
  {hotspots:{孩子:{left:39,top:8,width:32,height:75},纸张:{left:24,top:60,width:27,height:32}},bubbles:{孩子:{left:64,top:6,targetX:52,targetY:30},纸张:{left:26,top:46,targetX:36,targetY:70}}},
  {hotspots:{孩子:{left:33,top:38,width:17,height:55},工作人员:{left:50,top:7,width:24,height:82}},bubbles:{孩子:{left:30,top:26,targetX:42,targetY:48},工作人员:{left:62,top:4,targetX:65,targetY:20}}},
  {hotspots:{孩子:{left:20,top:19,width:16,height:56}},bubbles:{孩子:{left:37,top:12,targetX:28,targetY:36}}},
  {hotspots:{孩子:{left:19,top:18,width:17,height:64}},bubbles:{孩子:{left:37,top:10,targetX:26,targetY:36}}},
  {hotspots:{孩子:{left:18,top:8,width:30,height:88},Sonata:{left:51,top:34,width:34,height:64}},bubbles:{孩子:{left:36,top:4,targetX:28,targetY:25},SONATA:{left:56,top:18,targetX:69,targetY:50}}},
];