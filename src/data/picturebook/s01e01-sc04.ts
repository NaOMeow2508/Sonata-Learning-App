import type {Region,BubbleAnchor} from './sceneLayouts.ts';
// Source: S01E01_Complete_Script_Draft_v2.2.md, SC04 (READY_FOR_AI since 2026-12-11). DE/ZH lines are verbatim.
// Page n shows Hub art n.png; recordings are numbered by page (a character's 2nd+ line on a page carries 2, 3…).
// All 25 script lines are recorded; the park staff's late recording "Gern geschehen!" is the Hub's 补录工作人员.mp3,
// stored here as 5staff3.mp3 (last line of page 5, after the child's "Danke für Ihre Hilfe!").
// The staff's second line on page 2 is a WAV file in the Hub (2工作人员2.wav); it is kept as WAV.
// Page 5 shows the banana peel dropping into the brown bin with two imagined sprouts; page 6 is the walk toward the path bend.
// Keywords are a Lead Developer proposal pending PO confirmation.
export const keywords = ['Papiertonne','Wertstofftonne','Bananenschale','Kompost','Pflanzen','Magie'];
const img = (n:number) => `/picturebook/s01e01-sc04/S01E01_SC04_p${String(n).padStart(2,'0')}.png`;
const line = (speaker:string,hotspotId:string) => (id:string,de:string,zh:string) => ({speaker,de,zh,audioId:`S01E01_SC04_${id}.mp3`,hotspotId});
const S = line('SONATA','Sonata'), K = line('孩子','孩子'), W = line('工作人员','工作人员'), J = line('果汁盒','果汁盒'), B = line('香蕉皮','香蕉皮');
export const pages = [
  {id:1,image:img(1),narration:false,lines:[
    K('p01_child_01','Du hast Papier und Plastik. Wohin gehörst du denn?','你有纸，也有塑料。那你应该去哪里呢？'),
    J('p01_juice_01','Ich weiß es nicht. Aber ich möchte nicht hier liegen bleiben.','我不知道。不过我不想一直躺在这里。'),
  ],hotspots:['孩子','果汁盒']},
  {id:2,image:img(2),narration:false,lines:[
    K('p02_child_01','Entschuldigung! Wohin kommt der Saftkarton?','打扰一下！果汁盒应该放在哪里？'),
    W('p02_staff_01','In die Wertstofftonne. Der Karton besteht aus mehreren Materialien.','放进可回收物桶。这个盒子由几种材料组成。'),
    K('p02_child_02','Also nicht in die Papiertonne?','所以不是放进纸类回收桶？'),
    W('p02_staff_02','Genau. Auch Milchkartons kommen in die Wertstofftonne.','对。牛奶盒也放进可回收物桶。'),
    K('p02_child_03','Und die Plastiktüte und der Joghurtbecher?','那塑料袋和酸奶杯呢？'),
    W('p02_staff_03','Die auch.','它们也是。'),
    J('p02_juice_01','Vielleicht kann man aus mir wieder etwas Neues machen!','也许以后还能用我做出新的东西呢！'),
    K('p02_child_04','Tschüss! Viel Glück!','再见！祝你好运！'),
  ],hotspots:['孩子','工作人员','果汁盒']},
  {id:3,image:img(3),narration:false,lines:[
    B('p03_banana_01','Und ich? Ich möchte den Pflanzen helfen!','那我呢？我想帮助植物！'),
    K('p03_child_01','Du bist gelb, aber du bist keine Verpackung.','你是黄色的，不过你不是包装。'),
  ],hotspots:['孩子','香蕉皮']},
  {id:4,image:img(4),narration:false,lines:[
    K('p04_child_01','Wohin kommt die Bananenschale?','香蕉皮放在哪里呢？'),
    W('p04_staff_01','In die Biogut-Tonne. Da kommen auch andere Obst- und Gemüsereste hinein.','放进有机垃圾桶。其他水果和蔬菜的残余也放在那里。'),
  ],hotspots:['孩子','工作人员']},
  {id:5,image:img(5),narration:false,lines:[
    K('p05_child_01','Auch Apfelreste und Orangenschalen?','苹果残余和橘子皮也是吗？'),
    W('p05_staff_01','Ja. Aus solchen Resten kann zum Beispiel Kompost werden.','是的。比如，这些残余可以用来制成堆肥。'),
    K('p05_child_02','Und damit können Pflanzen besser wachsen?','用它可以帮助植物长得更好吗？'),
    W('p05_staff_02','Ja, Kompost kann dem Boden helfen.','是的，堆肥可以改善土壤。'),
    B('p05_banana_01','Oh! Dann habe ich vielleicht noch viel zu tun!','哦！那我说不定还有好多事情可以做呢！'),
    K('p05_child_03','Auf Wiedersehen!','再见啦！'),
    K('p05_child_04','Danke für Ihre Hilfe!','谢谢您的帮助！'),
    W('p05_staff_03','Gern geschehen!','不客气！'),
  ],hotspots:['孩子','工作人员','香蕉皮']},
  {id:6,image:img(6),narration:false,lines:[
    S('p06_sonata_01','Lin Ming! Ich spüre wieder Magie!','林明！我又感受到魔法啦！'),
    K('p06_child_01','Von Marzipan?','是 Marzipan 的魔法吗？'),
    S('p06_sonata_02','Vielleicht! Komm, da drüben!','也许是！来，在那边！'),
  ],hotspots:['孩子','Sonata']},
];
// Percent boxes measured on the illustrations. Small targets (the juice carton on page 2, the banana peel on pages 3 and 5) are widened so they stay finger-sized on phones.
type Layout = {hotspots:Record<string,Region>;bubbles:Record<string,BubbleAnchor>};
export const layouts: Layout[] = [
  {hotspots:{孩子:{left:17,top:6,width:31,height:78},果汁盒:{left:42,top:68,width:19,height:22}},bubbles:{孩子:{left:20,top:3,targetX:34,targetY:24},果汁盒:{left:50,top:44,targetX:52,targetY:74}}},
  {hotspots:{孩子:{left:26,top:40,width:15,height:52},工作人员:{left:48,top:7,width:27,height:84},果汁盒:{left:38,top:80,width:11,height:16}},bubbles:{孩子:{left:10,top:20,targetX:33,targetY:44},工作人员:{left:34,top:4,targetX:57,targetY:22},果汁盒:{left:44,top:58,targetX:43,targetY:84}}},
  {hotspots:{孩子:{left:15,top:30,width:16,height:50},香蕉皮:{left:28,top:60,width:17,height:28}},bubbles:{孩子:{left:8,top:12,targetX:23,targetY:36},香蕉皮:{left:34,top:36,targetX:36,targetY:66}}},
  {hotspots:{孩子:{left:23,top:38,width:15,height:55},工作人员:{left:52,top:6,width:27,height:86}},bubbles:{孩子:{left:6,top:14,targetX:29,targetY:44},工作人员:{left:34,top:2,targetX:60,targetY:20}}},
  {hotspots:{孩子:{left:22,top:44,width:15,height:50},工作人员:{left:60,top:6,width:22,height:86},香蕉皮:{left:44,top:38,width:16,height:20}},bubbles:{孩子:{left:8,top:20,targetX:29,targetY:54},工作人员:{left:64,top:3,targetX:70,targetY:18},香蕉皮:{left:42,top:60,targetX:52,targetY:52}}},
  {hotspots:{孩子:{left:36,top:28,width:14,height:66},Sonata:{left:7,top:46,width:32,height:50}},bubbles:{孩子:{left:40,top:6,targetX:43,targetY:34},SONATA:{left:6,top:22,targetX:24,targetY:56}}},
];
