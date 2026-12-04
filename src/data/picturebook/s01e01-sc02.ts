import type {Region,BubbleAnchor} from './sceneLayouts.ts';
// Source: S01E01_SC02_READY_FOR_AI_v1.2.md. DE/ZH lines are verbatim from the published script.
// Page-to-line assignment and keywords are Lead Developer proposals pending PO confirmation.
export const keywords = ['Bruder','suche','leuchtet','Müll','zuhören','leise'];
const img = (n:number) => `/picturebook/s01e01-sc02/S01E01_SC02_p0${n}.png`;
export const pages = [
  {id:1,image:img(1),narration:false,lines:[
    {speaker:'SONATA',de:'Nein. Nur du.',zh:'不，只有你。',audioId:'S01E01_SC02_p01_sonata_01.mp3',hotspotId:'Sonata'},
  ],hotspots:['Sonata']},
  {id:2,image:img(2),narration:false,lines:[
    {speaker:'SONATA',de:'Ich heiße Sonata. Und du?',zh:'我叫 Sonata。你呢？',audioId:'S01E01_SC02_p02_sonata_01.mp3',hotspotId:'Sonata'},
  ],hotspots:['Sonata']},
  {id:3,image:img(3),narration:false,lines:[
    {speaker:'孩子',de:'Ich heiße Lin Ming.',zh:'我叫林明。',audioId:'S01E01_SC02_p03_child_01.mp3',hotspotId:'孩子'},
  ],hotspots:['孩子']},
  {id:4,image:img(4),narration:false,lines:[
    {speaker:'SONATA',de:'Hallo, Lin Ming! Ich suche meinen Bruder. Er heißt Marzipan.',zh:'你好，林明！我在找我的弟弟。他叫 Marzipan。',audioId:'S01E01_SC02_p04_sonata_01.mp3',hotspotId:'Sonata'},
  ],hotspots:['Sonata']},
  {id:5,image:img(5),narration:false,lines:[
    {speaker:'孩子',de:'Wo ist er?',zh:'他在哪儿？',audioId:'S01E01_SC02_p05_child_01.mp3',hotspotId:'孩子'},
  ],hotspots:['孩子']},
  {id:6,image:img(6),narration:false,lines:[
    {speaker:'SONATA',de:'Das weiß ich nicht.',zh:'我不知道。',audioId:'S01E01_SC02_p06_sonata_01.mp3',hotspotId:'Sonata'},
  ],hotspots:['Sonata']},
  {id:7,image:img(7),narration:false,lines:[
    {speaker:'SONATA',de:'Schau! Da leuchtet etwas! Das ist sein Zeichen. Er war hier!',zh:'看！那里有东西在发光！那是他的记号。他来过这儿！',audioId:'S01E01_SC02_p07_sonata_01.mp3',hotspotId:'Sonata'},
  ],hotspots:['Sonata']},
  {id:8,image:img(8),narration:false,lines:[
    {speaker:'SONATA',de:'Hier liegt so viel Müll. Ich finde seine Spur nicht.',zh:'这里垃圾好多。我找不到他的线索。',audioId:'S01E01_SC02_p08_sonata_01.mp3',hotspotId:'Sonata'},
    {speaker:'孩子',de:'Was machen wir jetzt?',zh:'我们现在怎么办？',audioId:'S01E01_SC02_p08_child_01.mp3',hotspotId:'孩子'},
  ],hotspots:['Sonata','孩子','纸张']},
  {id:9,image:img(9),narration:false,lines:[
    {speaker:'SONATA',de:'Erst mal zuhören. Ganz leise.',zh:'先听一听。安安静静的。',audioId:'S01E01_SC02_p09_sonata_01.mp3',hotspotId:'Sonata'},
  ],hotspots:['Sonata','纸张']},
];
// Percent boxes measured on the 1920×1080 illustrations. Speaking characters and the sound objects (纸张, see scenes.ts) are tappable.
type Layout = {hotspots:Record<string,Region>;bubbles:Record<string,BubbleAnchor>};
export const layouts: Layout[] = [
  {hotspots:{Sonata:{left:7,top:50,width:32,height:48}},bubbles:{SONATA:{left:3,top:3,targetX:20,targetY:62}}},
  {hotspots:{Sonata:{left:58,top:35,width:34,height:63}},bubbles:{SONATA:{left:3,top:3,targetX:74,targetY:50}}},
  {hotspots:{孩子:{left:19,top:6,width:27,height:87}},bubbles:{孩子:{left:60,top:3,targetX:32,targetY:30}}},
  {hotspots:{Sonata:{left:9,top:33,width:41,height:63}},bubbles:{SONATA:{left:3,top:3,targetX:30,targetY:50}}},
  {hotspots:{孩子:{left:18,top:7,width:30,height:88}},bubbles:{孩子:{left:60,top:3,targetX:32,targetY:30}}},
  {hotspots:{Sonata:{left:9,top:28,width:41,height:66}},bubbles:{SONATA:{left:60,top:3,targetX:28,targetY:50}}},
  {hotspots:{Sonata:{left:8,top:15,width:47,height:72}},bubbles:{SONATA:{left:60,top:3,targetX:40,targetY:40}}},
  {hotspots:{Sonata:{left:10,top:42,width:40,height:50},孩子:{left:53,top:4,width:30,height:90},纸张:{left:44,top:64,width:16,height:24}},bubbles:{SONATA:{left:3,top:3,targetX:30,targetY:58},孩子:{left:60,top:3,targetX:68,targetY:28}}},
  {hotspots:{Sonata:{left:57,top:33,width:37,height:63},纸张:{left:38,top:80,width:26,height:19}},bubbles:{SONATA:{left:3,top:3,targetX:75,targetY:50}}},
];
