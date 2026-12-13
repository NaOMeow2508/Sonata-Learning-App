import type {Region,BubbleAnchor} from './sceneLayouts.ts';
// Source: S01E01_Complete_Script_Draft_v2.2.md, SC03E (READY_FOR_AI since 2026-12-11). DE/ZH lines are verbatim.
// Page n shows Hub art n.png; recordings are numbered by page (a character's 2nd+ line on a page carries 2, 3…).
// Pages 4 and 8 use the same illustration (the Hub's 4.png and 8.png are identical files).
// Page 5 is the memory of the net (Sonata sits in the net); page 6 shows no Sonata, so her hotspot sits on the glowing line.
// Keywords are a Lead Developer proposal pending PO confirmation.
export const keywords = ['Papiertonne','Magie','Linie','Marzipan','Wunsch','Zusammen'];
const img = (n:number) => `/picturebook/s01e01-sc03e/S01E01_SC03E_p${String(n).padStart(2,'0')}.png`;
const line = (speaker:string,hotspotId:string) => (id:string,de:string,zh:string) => ({speaker,de,zh,audioId:`S01E01_SC03E_${id}.mp3`,hotspotId});
const S = line('SONATA','Sonata'), K = line('孩子','孩子'), P = line('纸张','纸张'), W = line('工作人员','工作人员'), J = line('果汁盒','果汁盒'), B = line('香蕉皮','香蕉皮');
export const pages = [
  {id:1,image:img(1),narration:false,lines:[
    K('p01_child_01','Können wir dir helfen?','我们可以帮助你吗？'),
    P('p01_papier_01','Oh ja! Bitte!','哦，当然！拜托啦！'),
    K('p01_child_02','Da! Die Papiertonne!','那里！纸类回收桶！'),
  ],hotspots:['孩子','纸张']},
  {id:2,image:img(2),narration:false,lines:[
    K('p02_child_01','Kann das Papier da hinein?','这张纸可以放进去吗？'),
    W('p02_staff_01','Ja. Genau da gehört es hin.','可以。它就应该放在那里。'),
    P('p02_papier_01','Danke! Auf Wiedersehen!','谢谢你们！再见啦！'),
    K('p02_child_02','Tschüss! Viel Glück!','再见！祝你好运！'),
  ],hotspots:['孩子','工作人员','纸张']},
  {id:3,image:img(3),narration:false,lines:[
    S('p03_sonata_01','Oh! Da ist es wieder!','哦！那种感觉又来了！'),
  ],hotspots:['Sonata']},
  {id:4,image:img(4),narration:false,lines:[
    K('p04_child_01','Was denn?','什么感觉呀？'),
    S('p04_sonata_01','Meine Magie!','我的魔法！'),
    K('p04_child_02','Ist sie wieder da?','它回来了吗？'),
    S('p04_sonata_02','Ein kleines bisschen!','回来了一点点！'),
    S('p04_sonata_03','Vielleicht war es vorhin auch so.','也许刚才也是这样。'),
    K('p04_child_03','Wann?','什么时候呀？'),
    S('p04_sonata_04','Als du mir geholfen hast.','当你帮助我的时候。'),
  ],hotspots:['孩子','Sonata']},
  // Memory of the first meeting: Sonata caught in the net, the child pointing, the park worker kneeling
  {id:5,image:img(5),narration:false,lines:[
    K('p05_child_01','Als du im Netz warst?','你被网缠住的时候？'),
    S('p05_sonata_01','Ja. Da war mir ganz kurz warm. Vielleicht war das auch Magie.','是呀。那时我突然觉得暖暖的。也许那也是魔法。'),
  ],hotspots:['孩子','Sonata']},
  {id:6,image:img(6),narration:false,lines:[
    K('p06_child_01','Ich habe gerade eine neue Linie gesehen!','我刚才看见了一条新的线！'),
    S('p06_sonata_01','Wo?','在哪里？'),
    K('p06_child_02','Zwischen dem Papier und der Tonne!','纸和回收桶之间！'),
  ],hotspots:['孩子','Sonata']},
  {id:7,image:img(7),narration:false,lines:[
    S('p07_sonata_01','Ich kann die Linie nicht sehen. Aber ich spüre die Magie.','我看不见那条线。可是我能感受到魔法。'),
    K('p07_child_01','Ich kann die Linien sehen. Aber deine Magie kann ich nicht spüren.','我能看见那些线。可是我感受不到你的魔法。'),
    S('p07_sonata_02','Du kannst etwas, was ich nicht kann!','你会做一件我不会做的事情！'),
    K('p07_child_02','Und du kannst etwas, was ich nicht kann!','你也会做一件我不会做的事情呀！'),
  ],hotspots:['孩子','Sonata']},
  {id:8,image:img(8),narration:false,lines:[
    K('p08_child_01','Kannst du Marzipan jetzt finden?','你现在能找到 Marzipan 了吗？'),
    S('p08_sonata_01','Noch nicht. Aber meine Magie ist ein bisschen stärker!','还不能。不过我的魔法变强了一点点！'),
  ],hotspots:['孩子','Sonata']},
  {id:9,image:img(9),narration:false,lines:[
    J('p09_juice_01','Ähm … Hallo?','呃……你们好？'),
    B('p09_banana_01','Wir sind auch noch hier!','我们也还在这里呢！'),
    K('p09_child_01','Oh! Entschuldigung! Wir haben euch nicht vergessen!','哦！对不起！我们没有忘记你们！'),
    K('p09_child_02','Habt ihr auch einen Wunsch?','你们也有自己的愿望吗？'),
    J('p09_juice_02','Natürlich! Ich möchte auch etwas Neues werden!','当然啦！我也想变成新的东西！'),
    B('p09_banana_02','Vielleicht kann ich einmal Pflanzen beim Wachsen helfen!','也许有一天我可以帮助植物长大呢！'),
    K('p09_child_03','Dann finden wir zuerst einen Platz für euch.','那我们先帮你们找到一个合适的地方吧。'),
  ],hotspots:['孩子','香蕉皮','果汁盒']},
  {id:10,image:img(10),narration:false,lines:[
    K('p10_child_01','Und dann suchen wir zusammen nach Marzipan!','然后我们一起去找 Marzipan！'),
    S('p10_sonata_01','Zusammen?','一起？'),
  ],hotspots:['孩子','Sonata']},
  // Closing wide shot: the child and Sonata are small at the bottom left, the lines between the objects glow
  {id:11,image:img(11),narration:false,lines:[
    K('p11_child_01','Ja! Zusammen!','对呀！一起！'),
    S('p11_sonata_01','Danke, Lin Ming.','谢谢你，林明。'),
  ],hotspots:['孩子','Sonata']},
];
// Percent boxes measured on the illustrations. Small targets (the paper, banana peel, juice carton, the child and Sonata on page 11) are widened so they stay finger-sized on phones.
type Layout = {hotspots:Record<string,Region>;bubbles:Record<string,BubbleAnchor>};
const talkChild: Region = {left:15,top:18,width:26,height:66}, talkCat: Region = {left:43,top:40,width:28,height:54};
const talkBubbles: Record<string,BubbleAnchor> = {孩子:{left:8,top:6,targetX:28,targetY:30},SONATA:{left:50,top:16,targetX:54,targetY:48}};
export const layouts: Layout[] = [
  {hotspots:{孩子:{left:54,top:6,width:30,height:86},纸张:{left:38,top:62,width:30,height:34}},bubbles:{孩子:{left:58,top:6,targetX:68,targetY:24},纸张:{left:42,top:42,targetX:52,targetY:68}}},
  {hotspots:{孩子:{left:27,top:40,width:14,height:52},工作人员:{left:48,top:7,width:20,height:84},纸张:{left:63,top:36,width:14,height:20}},bubbles:{孩子:{left:12,top:22,targetX:33,targetY:44},工作人员:{left:36,top:4,targetX:56,targetY:22},纸张:{left:70,top:14,targetX:70,targetY:42}}},
  {hotspots:{Sonata:{left:27,top:8,width:66,height:84}},bubbles:{SONATA:{left:6,top:10,targetX:40,targetY:32}}},
  {hotspots:{孩子:talkChild,Sonata:talkCat},bubbles:talkBubbles},
  {hotspots:{孩子:{left:15,top:8,width:30,height:86},Sonata:{left:54,top:58,width:28,height:38}},bubbles:{孩子:{left:4,top:6,targetX:28,targetY:26},SONATA:{left:58,top:20,targetX:66,targetY:66}}},
  {hotspots:{孩子:{left:19,top:10,width:20,height:84},Sonata:{left:38,top:38,width:30,height:26}},bubbles:{孩子:{left:6,top:4,targetX:28,targetY:26},SONATA:{left:40,top:14,targetX:52,targetY:46}}},
  {hotspots:{孩子:{left:21,top:18,width:27,height:72},Sonata:{left:53,top:34,width:29,height:57}},bubbles:{孩子:{left:12,top:4,targetX:34,targetY:28},SONATA:{left:56,top:6,targetX:66,targetY:42}}},
  {hotspots:{孩子:talkChild,Sonata:talkCat},bubbles:talkBubbles},
  {hotspots:{孩子:{left:26,top:12,width:20,height:66},香蕉皮:{left:38,top:72,width:15,height:21},果汁盒:{left:54,top:73,width:11,height:20}},bubbles:{孩子:{left:16,top:2,targetX:36,targetY:24},香蕉皮:{left:22,top:50,targetX:45,targetY:80},果汁盒:{left:60,top:50,targetX:59,targetY:80}}},
  {hotspots:{孩子:{left:20,top:10,width:27,height:78},Sonata:{left:50,top:26,width:28,height:64}},bubbles:{孩子:{left:8,top:2,targetX:32,targetY:26},SONATA:{left:52,top:6,targetX:62,targetY:36}}},
  {hotspots:{孩子:{left:15,top:40,width:12,height:28},Sonata:{left:26,top:46,width:12,height:26}},bubbles:{孩子:{left:6,top:16,targetX:21,targetY:46},SONATA:{left:30,top:22,targetX:32,targetY:52}}},
];
