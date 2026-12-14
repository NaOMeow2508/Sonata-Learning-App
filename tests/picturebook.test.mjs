import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {pages} from '../src/data/picturebook/s01e01-sc01.ts';
import {parseReadingState,saveReadingState,loadReadingState,selectLocalVoice,noVoiceMessage} from '../src/services/picturebookState.ts';
import {getRoute} from '../src/services/learningProgress.ts';
const source=new URL('../../project-hub/02_Episodes/E01_Waste_Sorting/AI_Release/S01E01_Complete_Script_Draft_v2.2.md',import.meta.url);
// Dialogue of one scene from the v2.2 script: the text between its '## SCxx ·' heading and the next one.
function sceneLines(scene){
 const text=readFileSync(source,'utf8');const start=text.indexOf('## '+scene+' ·');assert.ok(start>=0,scene);
 const end=text.indexOf('\n## ',start+1);
 return [...text.slice(start,end).matchAll(/\*\*([^*]+)\*\*[^\n]*\r?\n\r?\nDE: (.+)\r?\n\r?\nZH: (.+)/g)].map(m=>({speaker:m[1].replace(/（.*）$/,'')==='林明'?'孩子':m[1].replace(/（.*）$/,''),de:m[2].trim(),zh:m[3].trim()}));
}
test('9 页插图存在且均为 1920×1080',()=>{
 assert.equal(pages.length,9);
 for(const page of pages){const path=new URL('../public'+page.image,import.meta.url);assert.ok(existsSync(path));const png=readFileSync(path);assert.equal(png.readUInt32BE(16),1920);assert.equal(png.readUInt32BE(20),1080);}
});
test('第 3–9 页中德对白逐字等于发布剧本且顺序一致',()=>{
 const expected=sceneLines('SC01');
 const actual=pages.slice(2).flatMap(page=>page.lines.map(({speaker,de,zh})=>({speaker,de,zh})));
 assert.equal(expected.length,14);assert.deepEqual(actual,expected);assert.equal(pages[2].lines.length,0);
});
test('家长选择、页码与横屏提示偏好可独立保存和恢复',()=>{
 let value=null;globalThis.localStorage={getItem:()=>value,setItem:(_,v)=>{value=v;}};
 const state={page:5,subtitles:'reveal',configured:true,portraitDismissed:true};assert.equal(saveReadingState(state),true);assert.deepEqual(loadReadingState(9),state);
 assert.equal(parseReadingState('{bad',9).page,0);assert.equal(parseReadingState('{"page":99}',9).page,0);
 globalThis.localStorage={getItem(){throw Error();},setItem(){throw Error();}};assert.equal(saveReadingState(state),false);assert.equal(loadReadingState(9).page,0);
});
test('缺少本机德语语音时可安全退回文字并提供确认文案',()=>{
 assert.equal(selectLocalVoice([],'Sonata'),undefined);
 assert.equal(selectLocalVoice([{lang:'de-DE',localService:false}],'孩子'),undefined);
 assert.equal(noVoiceMessage,'本机暂无可用的德语语音，请阅读字幕。');
 const voices=[0,1,2].map(i=>({name:String(i),lang:'de-DE',localService:true}));
 assert.notEqual(selectLocalVoice(voices,'孩子'),selectLocalVoice(voices,'工作人员'));
});
test('原六路由保留且绘本新路由可解析',()=>{
 for(const route of ['home','map','story','mother','lesson','tasks','picturebook/s01e01'])assert.equal(getRoute('#/'+route),route);
});

import {sceneLayouts} from '../src/data/picturebook/sceneLayouts.ts';
test('每页热点与插画布局一致并保持在画面内',()=>{
 assert.equal(sceneLayouts.length,9);
 pages.forEach((page,index)=>{
  const layout=sceneLayouts[index];
  assert.deepEqual(Object.keys(layout.hotspots).sort(),[...page.hotspots].sort());
  for(const region of Object.values(layout.hotspots)){
   assert.ok(region.left>=0&&region.top>=0&&region.width>0&&region.height>0);
   assert.ok(region.left+region.width<=100&&region.top+region.height<=100);
   if(region.line!==undefined)assert.ok(page.lines[region.line]);
  }
  if(!page.narration)for(const line of page.lines)assert.ok(layout.bubbles[line.speaker]);
 });
});
test('第7至9页角色热点精确重播规格指定的对白',()=>{
 assert.equal(sceneLayouts[6].hotspots.Sonata.line,0);
 assert.equal(sceneLayouts[6].hotspots['工作人员'].line,1);
 assert.equal(sceneLayouts[7].hotspots.Sonata.line,0);
 assert.equal(sceneLayouts[7].hotspots['孩子'].line,1);
 assert.equal(sceneLayouts[8].hotspots['工作人员'].line,0);
 assert.equal(sceneLayouts[8].hotspots.Sonata.line,1);
 assert.equal(sceneLayouts[8].hotspots['孩子'].line,2);
});

test('16段本地德语音频存在、含有效PCM数据且不是静音',()=>{
 const lines=pages.flatMap(page=>page.lines);assert.equal(lines.length,16);
 for(const line of lines){
  const file=new URL('../public/picturebook/s01e01-sc01/audio/'+line.audioId.replace(/\.mp3$/,'.wav'),import.meta.url);
  const wav=readFileSync(file);assert.equal(wav.toString('ascii',0,4),'RIFF');assert.equal(wav.toString('ascii',8,12),'WAVE');
  const dataOffset=wav.indexOf(Buffer.from('data'));assert.ok(dataOffset>=0);
  const length=wav.readUInt32LE(dataOffset+4);assert.ok(length>10000);
  assert.ok(wav.subarray(dataOffset+8,dataOffset+8+length).some(sample=>sample!==0));
 }
});

import {dialogueOrder,availableLine,interactiveHotspots} from '../src/services/picturebookInteraction.ts';
test('第5页按孩子、Sonata、孩子、Sonata逐句引导且只重播点击角色',()=>{
 const order=dialogueOrder(4,4);
 assert.deepEqual(order,[0,1,2,3]);
 assert.equal(availableLine(order,[],[0,2]),0);
 assert.equal(availableLine(order,[],[1,3]),undefined);
 assert.equal(availableLine(order,[0],[0,2]),0);
 assert.equal(availableLine(order,[0],[1,3]),1);
 assert.equal(availableLine(order,[0,1],[0,2]),2);
 assert.equal(availableLine(order,[0,1,2],[0,2]),2);
 assert.equal(availableLine(order,[0,1,2],[1,3]),3);
 assert.equal(availableLine(order,[0,1,2,3],[1,3]),3);
});
test('第9页引导顺序为Sonata、小孩、工作人员，不改动原文数据顺序',()=>{
 const order=dialogueOrder(8,3);assert.deepEqual(order,[1,2,0]);
 assert.equal(availableLine(order,[],[1]),1);
 assert.equal(availableLine(order,[1],[2]),2);
 assert.equal(availableLine(order,[1,2],[0]),0);
 assert.equal(availableLine(order,[1,2],[1]),1);
});

import {recordingSources} from '../src/data/picturebook/recordingSources.ts';
test('16段新角色配音映射完整并与提供的MP3逐字节相同',()=>{
 const lines=pages.flatMap(page=>page.lines);assert.equal(Object.keys(recordingSources).filter(id=>id.includes('_SC01_')).length,16);
 for(const line of lines){const relative=recordingSources[line.audioId];assert.ok(relative);const filename=relative.split('/').pop();const role=line.speaker==='SONATA'?'sonata':line.speaker==='孩子'?'kind':'mann';assert.ok(filename.toLowerCase().includes(role));const actual=readFileSync(new URL('../public/picturebook/s01e01-sc01/audio/'+relative,import.meta.url));const original=readFileSync(new URL('../../project-hub/02_Episodes/E01_Waste_Sorting/Voice/C01/'+filename,import.meta.url));assert.ok(actual.equals(original));}
 assert.equal(recordingSources[pages[8].lines[1].audioId],'voices/14Sonata.mp3');
 assert.equal(recordingSources[pages[8].lines[2].audioId],'voices/15Kind.mp3');
 assert.equal(recordingSources[pages[8].lines[0].audioId],'voices/16Mann.mp3');
 assert.equal(recordingSources['magic.wav'],undefined);assert.equal(recordingSources['meow.wav'],undefined);
});

import {recordingUrl} from '../src/data/picturebook/recordedVoices.ts';
test('播放器实际URL使用第8页13Kind和第9页15Kind配音',()=>{
 assert.equal(recordingUrl(pages[7].lines[1].audioId),'/picturebook/s01e01-sc01/audio/voices/13Kind.mp3');
 assert.equal(recordingUrl(pages[8].lines[2].audioId),'/picturebook/s01e01-sc01/audio/voices/15Kind.mp3');
 assert.equal(recordingUrl(pages[8].lines[0].audioId),'/picturebook/s01e01-sc01/audio/voices/16Mann.mp3');
 assert.equal(recordingUrl('magic.wav'),'/picturebook/s01e01-sc01/audio/magic.wav');
 assert.equal(recordingUrl('meow.wav'),'/picturebook/s01e01-sc01/audio/meow.wav');
});

// ---- SC02 ----
import {pages as pages2,layouts as layouts2,keywords as keywords2} from '../src/data/picturebook/s01e01-sc02.ts';
import {scenes} from '../src/data/picturebook/scenes.ts';
import {pages as pages3,layouts as layouts3,keywords as keywords3} from '../src/data/picturebook/s01e01-sc03a.ts';
import {pages as pages4,layouts as layouts4,keywords as keywords4} from '../src/data/picturebook/s01e01-sc03b.ts';
import {pages as pages5,layouts as layouts5,keywords as keywords5} from '../src/data/picturebook/s01e01-sc03c.ts';
import {pages as pages6,layouts as layouts6,keywords as keywords6} from '../src/data/picturebook/s01e01-sc03d.ts';
import {pages as pages7,layouts as layouts7,keywords as keywords7} from '../src/data/picturebook/s01e01-sc03e.ts';
import {pages as pages8,layouts as layouts8,keywords as keywords8} from '../src/data/picturebook/s01e01-sc04.ts';
import {pages as pages9,layouts as layouts9,keywords as keywords9} from '../src/data/picturebook/s01e01-sc05.ts';
import {pages as pages10,layouts as layouts10,keywords as keywords10} from '../src/data/picturebook/s01e01-sc06.ts';
const hubArt=new URL('../../project-hub/03_Visual_Assets/绘本插图/S01E01/SC02/',import.meta.url);
const hubVoice=new URL('../../project-hub/02_Episodes/E01_Waste_Sorting/Voice/C02/',import.meta.url);
test('SC02：9 页插图存在、16:9，并与 Hub 原图逐字节相同',()=>{
 assert.equal(pages2.length,9);
 pages2.forEach((page,index)=>{const path=new URL('../public'+page.image,import.meta.url);assert.ok(existsSync(path));const png=readFileSync(path);assert.equal(png.readUInt32BE(16)*9,png.readUInt32BE(20)*16);assert.ok(png.equals(readFileSync(new URL(`${index+1}.png`,hubArt))));});
});
test('SC02：19 句中德对白逐字等于 v2.2 剧本 SC02 且顺序一致',()=>{
 const expected=sceneLines('SC02');
 const actual=pages2.flatMap(page=>page.lines.map(({speaker,de,zh})=>({speaker,de,zh})));
 assert.equal(expected.length,19);assert.deepEqual(actual,expected);
});
test('SC02：热点、气泡与页面一致并在画面内；重点词都出现在对白中',()=>{
 assert.equal(layouts2.length,9);
 pages2.forEach((page,index)=>{
  const layout=layouts2[index];
  assert.deepEqual(Object.keys(layout.hotspots).sort(),[...page.hotspots].sort());
  for(const r of Object.values(layout.hotspots)){assert.ok(r.left>=0&&r.top>=0&&r.width>0&&r.height>0&&r.left+r.width<=100&&r.top+r.height<=100);}
  for(const line of page.lines){assert.ok(layout.bubbles[line.speaker]);assert.ok(layout.hotspots[line.speaker==='SONATA'?'Sonata':line.speaker]);}
 });
 const text=pages2.flatMap(p=>p.lines.map(l=>l.de)).join(' ');
 for(const word of keywords2)assert.ok(new RegExp('\\b'+word+'\\b').test(text),word);
});
test('第14页垃圾桶保留热点，整集第14页触发 magic.wav',()=>{
 assert.ok(pages2[4].hotspots.includes('垃圾桶'));
 assert.ok(layouts2[4].hotspots.垃圾桶);
 assert.equal(recordingUrl('magic.wav'),'/picturebook/s01e01-sc01/audio/magic.wav');
});
test('一集一个完整故事：SC02 接在 SC01 之后（第 10–18 页）、SC03A（第 19–26 页）、SC03B（第 27–35 页）、SC03C（第 36–38 页）、SC03D（第 39–47 页）、SC03E（第 48–58 页）、SC04（第 59–64 页）、SC05（第 65–69 页）、SC06（第 70–79 页）依次接在后面，页码连续且热点与页面一一对应',()=>{
 assert.equal(scenes.length,1);
 const [episode]=scenes;assert.equal(episode.route,'picturebook/s01e01');
 assert.equal(episode.pages.length,79);assert.equal(episode.layouts.length,79);
 assert.deepEqual(episode.pages.map(page=>page.id),Array.from({length:79},(_,index)=>index+1));
 assert.deepEqual(episode.pages.slice(0,9).map(page=>page.image),pages.map(page=>page.image)); // SC01 pages keep their position
 assert.deepEqual(episode.pages.slice(9,18).map(page=>page.image),pages2.map(page=>page.image));
 assert.deepEqual(episode.pages.slice(9,18).map(page=>page.lines),pages2.map(page=>page.lines));
 assert.deepEqual(episode.layouts.slice(9,18),layouts2);
 assert.deepEqual(episode.pages.slice(18,26).map(page=>page.lines),pages3.map(page=>page.lines));
 assert.deepEqual(episode.layouts.slice(18,26),layouts3);
 assert.deepEqual(episode.pages.slice(26,35).map(page=>page.image),pages4.map(page=>page.image));
 assert.deepEqual(episode.pages.slice(26,35).map(page=>page.lines),pages4.map(page=>page.lines));
 assert.deepEqual(episode.layouts.slice(26,35),layouts4);
 assert.deepEqual(episode.pages.slice(35,38).map(page=>page.image),pages5.map(page=>page.image));
 assert.deepEqual(episode.pages.slice(35,38).map(page=>page.lines),pages5.map(page=>page.lines));
 assert.deepEqual(episode.layouts.slice(35,38),layouts5);
 assert.deepEqual(episode.pages.slice(38,47).map(page=>page.image),pages6.map(page=>page.image));
 assert.deepEqual(episode.pages.slice(38,47).map(page=>page.lines),pages6.map(page=>page.lines));
 assert.deepEqual(episode.layouts.slice(38,47),layouts6);
 assert.deepEqual(episode.pages.slice(47,58).map(page=>page.image),pages7.map(page=>page.image));
 assert.deepEqual(episode.pages.slice(47,58).map(page=>page.lines),pages7.map(page=>page.lines));
 assert.deepEqual(episode.layouts.slice(47,58),layouts7);
 assert.deepEqual(episode.pages.slice(58,64).map(page=>page.image),pages8.map(page=>page.image));
 assert.deepEqual(episode.pages.slice(58,64).map(page=>page.lines),pages8.map(page=>page.lines));
 assert.deepEqual(episode.layouts.slice(58,64),layouts8);
 assert.deepEqual(episode.pages.slice(64,69).map(page=>page.image),pages9.map(page=>page.image));
 assert.deepEqual(episode.pages.slice(64,69).map(page=>page.lines),pages9.map(page=>page.lines));
 assert.deepEqual(episode.layouts.slice(64,69),layouts9);
 assert.deepEqual(episode.pages.slice(69).map(page=>page.image),pages10.map(page=>page.image));
 assert.deepEqual(episode.pages.slice(69).map(page=>page.lines),pages10.map(page=>page.lines));
 assert.deepEqual(episode.layouts.slice(69),layouts10);
 for(const word of [...keywords2,...keywords3,...keywords4,...keywords5,...keywords6,...keywords7,...keywords8,...keywords9,...keywords10])assert.ok(episode.keywords.includes(word),word);
 episode.pages.forEach((page,index)=>assert.deepEqual(Object.keys(episode.layouts[index].hotspots).sort(),[...page.hotspots].sort(),`page ${index+1}`));
});
test('旧版 SC02 单独保存的页码迁移为整集第 10–18 页，且只迁移一次',()=>{
 let store={};globalThis.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}};
 store['kleine-welten-picturebook-v1-sc02-page']='3';
 assert.equal(loadReadingState(18).page,12);assert.equal(store['kleine-welten-picturebook-v1-sc02-page'],undefined);
 store['kleine-welten-picturebook-v1-sc02-page']='99';assert.equal(loadReadingState(18).page,0);
});
test('同一集共用一个页码：第 10–18 页可保存和恢复，越界页码回到第 1 页',()=>{
 let store={};globalThis.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}};
 saveReadingState({page:12,subtitles:'reveal',configured:true,portraitDismissed:false});
 assert.equal(loadReadingState(18).page,12);assert.equal(loadReadingState(18).subtitles,'reveal');
 assert.equal(loadReadingState(9).page,0);
 saveReadingState({page:99,subtitles:'reveal',configured:true,portraitDismissed:false});assert.equal(loadReadingState(18).page,0);
});
test('SC02：19 段角色配音映射完整，与 Hub Voice/C02 逐字节相同，播放 URL 指向 SC02 目录',()=>{
 const lines=pages2.flatMap(page=>page.lines);assert.equal(lines.length,19);
 const seen=new Set();
 for(const line of lines){
  const relative=recordingSources[line.audioId];assert.ok(relative,line.audioId);
  const filename=relative.split('/').pop();assert.ok(!seen.has(filename));seen.add(filename);
  assert.ok(filename.toLowerCase().includes(line.speaker==='SONATA'?'sonata':line.speaker==='孩子'?'linming':'mystery'),filename);
  assert.equal(filename[0],line.audioId.match(/_p0(\d)_/)[1],filename); // recording number = page number
  const actual=readFileSync(new URL('../public/picturebook/s01e01-sc02/audio/'+relative,import.meta.url));
  assert.ok(actual.length>10000);
  assert.ok(actual.equals(readFileSync(new URL(filename.replace('mystery','神秘声音'),hubVoice))));
  assert.equal(recordingUrl(line.audioId),'/picturebook/s01e01-sc02/audio/'+relative);
 }
 assert.equal(recordingUrl('magic.wav'),'/picturebook/s01e01-sc01/audio/magic.wav');
});
// ---- SC03A ----
const hubArt3=new URL('../../project-hub/03_Visual_Assets/绘本插图/S01E01/SC03A/',import.meta.url);
const hubVoice3=new URL('../../project-hub/02_Episodes/E01_Waste_Sorting/Voice/C03A/',import.meta.url);
test('SC03A：8 页插图存在，并与 Hub 原图逐字节相同（第 3 页为 4:3，其余 16:9）',()=>{
 assert.equal(pages3.length,8);
 pages3.forEach((page,index)=>{const path=new URL('../public'+page.image,import.meta.url);assert.ok(existsSync(path));const png=readFileSync(path);
  const [w,h]=index===2?[4,3]:[16,9];assert.equal(png.readUInt32BE(16)*h,png.readUInt32BE(20)*w,`page ${index+1}`);
  assert.ok(png.equals(readFileSync(new URL(`${index+1}.png`,hubArt3))));});
});
test('SC03A：20 句中德对白逐字等于 v2.2 剧本 SC03A 且顺序一致；第 3 页为无台词画面',()=>{
 const expected=sceneLines('SC03A');
 const actual=pages3.flatMap(page=>page.lines.map(({speaker,de,zh})=>({speaker,de,zh})));
 assert.equal(expected.length,20);assert.deepEqual(actual,expected);
 assert.equal(pages3[2].lines.length,0);assert.equal(pages3[2].hotspots.length,0);
});
test('SC03A：热点、气泡与页面一致并在画面内；重点词都出现在对白中',()=>{
 assert.equal(layouts3.length,8);
 pages3.forEach((page,index)=>{
  const layout=layouts3[index];
  assert.deepEqual(Object.keys(layout.hotspots).sort(),[...page.hotspots].sort());
  for(const r of Object.values(layout.hotspots)){assert.ok(r.left>=0&&r.top>=0&&r.width>0&&r.height>0&&r.left+r.width<=100&&r.top+r.height<=100);}
  for(const line of page.lines){assert.ok(layout.bubbles[line.speaker]);assert.ok(layout.hotspots[line.speaker==='SONATA'?'Sonata':line.speaker]);}
 });
 const text=pages3.flatMap(p=>p.lines.map(l=>l.de)).join(' ');
 for(const word of keywords3)assert.ok(new RegExp('\\b'+word+'\\b').test(text),word);
});
test('SC03A：20 段配音映射完整，与 Hub Voice/C03A 逐字节相同，录音号 = 页号，播放 URL 指向 sc03a 目录',()=>{
 const lines=pages3.flatMap(page=>page.lines);assert.equal(lines.length,20);
 const seen=new Set();
 // App file names are ASCII: 工作人员→staff, and the hub's 4lining3.mp3 (typo) is 4linming3.mp3
 const hubName=filename=>filename.replace('staff','工作人员').replace('4linming3','4lining3');
 for(const line of lines){
  const relative=recordingSources[line.audioId];assert.ok(relative,line.audioId);
  const filename=relative.split('/').pop();assert.ok(!seen.has(filename));seen.add(filename);
  const who=line.speaker==='SONATA'?'sonata':line.speaker==='孩子'?'linming':line.speaker==='纸张'?'papier':'staff';
  assert.ok(filename.includes(who),filename);
  assert.equal(filename[0],line.audioId.match(/_p0(\d)_/)[1],filename);
  const actual=readFileSync(new URL('../public/picturebook/s01e01-sc03a/audio/'+relative,import.meta.url));
  assert.ok(actual.length>10000);
  assert.ok(actual.equals(readFileSync(new URL(hubName(filename),hubVoice3))));
  assert.equal(recordingUrl(line.audioId),'/picturebook/s01e01-sc03a/audio/'+relative);
 }
});
// ---- SC03B ----
const hubArt4=new URL('../../project-hub/03_Visual_Assets/绘本插图/S01E01/SC03B/',import.meta.url);
const hubVoice4=new URL('../../project-hub/02_Episodes/E01_Waste_Sorting/Voice/C03B/',import.meta.url);
test('SC03B：9 页插图存在、16:9，并与 Hub 原图逐字节相同',()=>{
 assert.equal(pages4.length,9);
 pages4.forEach((page,index)=>{const path=new URL('../public'+page.image,import.meta.url);assert.ok(existsSync(path));const png=readFileSync(path);
  assert.equal(png.readUInt32BE(16)*9,png.readUInt32BE(20)*16,`page ${index+1}`);
  assert.ok(png.equals(readFileSync(new URL(`${index+1}.png`,hubArt4))));});
});
test('SC03B：26 句中德对白逐字等于 v2.2 剧本 SC03B 且顺序一致',()=>{
 const expected=sceneLines('SC03B');
 const actual=pages4.flatMap(page=>page.lines.map(({speaker,de,zh})=>({speaker,de,zh})));
 assert.equal(expected.length,26);assert.deepEqual(actual,expected);
});
test('SC03B：热点、气泡与页面一致并在画面内；重点词都出现在对白中',()=>{
 assert.equal(layouts4.length,9);
 pages4.forEach((page,index)=>{
  const layout=layouts4[index];
  assert.deepEqual(Object.keys(layout.hotspots).sort(),[...page.hotspots].sort());
  for(const r of Object.values(layout.hotspots)){assert.ok(r.left>=0&&r.top>=0&&r.width>0&&r.height>0&&r.left+r.width<=100&&r.top+r.height<=100);}
  for(const line of page.lines){assert.ok(layout.bubbles[line.speaker]);assert.ok(layout.hotspots[line.speaker==='SONATA'?'Sonata':line.speaker]);}
 });
 const text=pages4.flatMap(p=>p.lines.map(l=>l.de)).join(' ');
 for(const word of keywords4)assert.ok(new RegExp('\\b'+word+'\\b').test(text),word);
});
test('SC03B：26 段配音映射完整，与 Hub Voice/C03B 逐字节相同，录音号 = 页号，播放 URL 指向 sc03b 目录',()=>{
 const lines=pages4.flatMap(page=>page.lines);assert.equal(lines.length,26);
 const seen=new Set();
 // Page 6: the Hub's 6packung.mp3 is a stale child-voice copy of 6linming.mp3; the carton's "Genau!" is 6packung2.mp3,
 // so the app stores it as 6packung.mp3. 6linming2.mp3 is the re-recorded child "Ah! Plastik!".
 const hubName={'6packung.mp3':'6packung2.mp3'};
 for(const line of lines){
  const relative=recordingSources[line.audioId];assert.ok(relative,line.audioId);
  const filename=relative.split('/').pop();assert.ok(!seen.has(filename));seen.add(filename);
  const who=line.speaker==='SONATA'?'sonata':line.speaker==='孩子'?'linming':'packung';
  assert.ok(filename.includes(who),filename);
  assert.equal(filename[0],line.audioId.match(/_p0(\d)_/)[1],filename);
  const actual=readFileSync(new URL('../public/picturebook/s01e01-sc03b/audio/'+relative,import.meta.url));
  assert.ok(actual.length>10000);
  assert.ok(actual.equals(readFileSync(new URL(hubName[filename]??filename,hubVoice4))));
  assert.equal(recordingUrl(line.audioId),'/picturebook/s01e01-sc03b/audio/'+relative);
 }
});
// ---- SC03C ----
const hubArt5=new URL('../../project-hub/03_Visual_Assets/绘本插图/S01E01/SC03C/',import.meta.url);
const hubVoice5=new URL('../../project-hub/02_Episodes/E01_Waste_Sorting/Voice/C03C/',import.meta.url);
test('SC03C：3 页插图存在、16:9，并与 Hub 原图逐字节相同',()=>{
 assert.equal(pages5.length,3);
 pages5.forEach((page,index)=>{const path=new URL('../public'+page.image,import.meta.url);assert.ok(existsSync(path));const png=readFileSync(path);
  assert.equal(png.readUInt32BE(16)*9,png.readUInt32BE(20)*16,`page ${index+1}`);
  assert.ok(png.equals(readFileSync(new URL(`${index+1}.png`,hubArt5))));});
});
test('SC03C：10 句中德对白逐字等于 v2.2 剧本 SC03C 且顺序一致',()=>{
 const expected=sceneLines('SC03C');
 const actual=pages5.flatMap(page=>page.lines.map(({speaker,de,zh})=>({speaker,de,zh})));
 assert.equal(expected.length,10);assert.deepEqual(actual,expected);
});
test('SC03C：热点、气泡与页面一致并在画面内；重点词都出现在对白中',()=>{
 assert.equal(layouts5.length,3);
 pages5.forEach((page,index)=>{
  const layout=layouts5[index];
  assert.deepEqual(Object.keys(layout.hotspots).sort(),[...page.hotspots].sort());
  for(const r of Object.values(layout.hotspots)){assert.ok(r.left>=0&&r.top>=0&&r.width>0&&r.height>0&&r.left+r.width<=100&&r.top+r.height<=100);}
  for(const line of page.lines){assert.ok(layout.bubbles[line.speaker]);assert.ok(layout.hotspots[line.hotspotId]);}
 });
 const text=pages5.flatMap(p=>p.lines.map(l=>l.de)).join(' ');
 for(const word of keywords5)assert.ok(new RegExp('\\b'+word+'\\b').test(text),word);
});
test('SC03C：10 段配音映射完整，与 Hub Voice/C03C 逐字节相同，录音号 = 页号，播放 URL 指向 sc03c 目录',()=>{
 const lines=pages5.flatMap(page=>page.lines);assert.equal(lines.length,10);
 const seen=new Set();
 // App file names are ASCII: the Hub's 香蕉皮 recordings are banana
 for(const line of lines){
  const relative=recordingSources[line.audioId];assert.ok(relative,line.audioId);
  const filename=relative.split('/').pop();assert.ok(!seen.has(filename));seen.add(filename);
  assert.ok(filename.includes(line.speaker==='孩子'?'linming':'banana'),filename);
  assert.equal(filename[0],line.audioId.match(/_p0(\d)_/)[1],filename);
  const actual=readFileSync(new URL('../public/picturebook/s01e01-sc03c/audio/'+relative,import.meta.url));
  assert.ok(actual.length>10000);
  assert.ok(actual.equals(readFileSync(new URL(filename.replace('banana','香蕉皮'),hubVoice5))));
  assert.equal(recordingUrl(line.audioId),'/picturebook/s01e01-sc03c/audio/'+relative);
 }
});
// ---- SC03D ----
const hubArt6=new URL('../../project-hub/03_Visual_Assets/绘本插图/S01E01/SC03D/',import.meta.url);
const hubVoice6=new URL('../../project-hub/02_Episodes/E01_Waste_Sorting/Voice/C03D/',import.meta.url);
// Sonata's late recording of "Wenn etwas Altes einen neuen Platz findet." is the Hub's sonata补录.mp3 (the app stores it as 5sonata2.mp3).
test('SC03D：9 页插图存在、16:9，并与 Hub 原图逐字节相同',()=>{
 assert.equal(pages6.length,9);
 pages6.forEach((page,index)=>{const path=new URL('../public'+page.image,import.meta.url);assert.ok(existsSync(path));const png=readFileSync(path);
  assert.equal(png.readUInt32BE(16)*9,png.readUInt32BE(20)*16,`page ${index+1}`);
  assert.ok(png.equals(readFileSync(new URL(`${index+1}.png`,hubArt6))));});
});
test('SC03D：26 句中德对白逐字等于 v2.2 剧本 SC03D 且顺序一致',()=>{
 const expected=sceneLines('SC03D');
 const actual=pages6.flatMap(page=>page.lines.map(({speaker,de,zh})=>({speaker,de,zh})));
 assert.equal(expected.length,26);assert.deepEqual(actual,expected);
});
test('SC03D：热点、气泡与页面一致并在画面内；重点词都出现在对白中',()=>{
 assert.equal(layouts6.length,9);
 pages6.forEach((page,index)=>{
  const layout=layouts6[index];
  assert.deepEqual(Object.keys(layout.hotspots).sort(),[...page.hotspots].sort());
  for(const r of Object.values(layout.hotspots)){assert.ok(r.left>=0&&r.top>=0&&r.width>0&&r.height>0&&r.left+r.width<=100&&r.top+r.height<=100);}
  for(const line of page.lines){assert.ok(layout.bubbles[line.speaker]);assert.ok(layout.hotspots[line.hotspotId]);}
 });
 const text=pages6.flatMap(p=>p.lines.map(l=>l.de)).join(' ');
 for(const word of keywords6)assert.ok(new RegExp('\\b'+word+'\\b').test(text),word);
});
test('SC03D：26 段配音映射完整，与 Hub Voice/C03D 逐字节相同，录音号 = 页号，播放 URL 指向 sc03d 目录',()=>{
 const lines=pages6.flatMap(page=>page.lines);assert.equal(lines.length,26);
 const seen=new Set();
 const hubName={'5sonata2.mp3':'sonata补录.mp3'};
 for(const line of lines){
  const relative=recordingSources[line.audioId];assert.ok(relative,line.audioId);
  const filename=relative.split('/').pop();assert.ok(!seen.has(filename));seen.add(filename);
  assert.ok(filename.includes(line.speaker==='SONATA'?'sonata':line.speaker==='孩子'?'linming':'papier'),filename);
  assert.equal(filename[0],line.audioId.match(/_p0(\d)_/)[1],filename);
  const actual=readFileSync(new URL('../public/picturebook/s01e01-sc03d/audio/'+relative,import.meta.url));
  assert.ok(actual.length>10000);
  assert.ok(actual.equals(readFileSync(new URL(hubName[filename]??filename,hubVoice6))));
  assert.equal(recordingUrl(line.audioId),'/picturebook/s01e01-sc03d/audio/'+relative);
 }
});
// ---- SC03E ----
const hubArt7=new URL('../../project-hub/03_Visual_Assets/绘本插图/S01E01/SC03E/',import.meta.url);
const hubVoice7=new URL('../../project-hub/02_Episodes/E01_Waste_Sorting/Voice/C03E/',import.meta.url);
test('SC03E：11 页插图存在、16:9，并与 Hub 原图逐字节相同',()=>{
 assert.equal(pages7.length,11);
 pages7.forEach((page,index)=>{const path=new URL('../public'+page.image,import.meta.url);assert.ok(existsSync(path));const png=readFileSync(path);
  assert.equal(png.readUInt32BE(16)*9,png.readUInt32BE(20)*16,`page ${index+1}`);
  assert.ok(png.equals(readFileSync(new URL(`${index+1}.png`,hubArt7))));});
});
test('SC03E：37 句中德对白逐字等于 v2.2 剧本 SC03E 且顺序一致',()=>{
 const expected=sceneLines('SC03E');
 const actual=pages7.flatMap(page=>page.lines.map(({speaker,de,zh})=>({speaker,de,zh})));
 assert.equal(expected.length,37);assert.deepEqual(actual,expected);
});
test('SC03E：热点、气泡与页面一致并在画面内；重点词都出现在对白中',()=>{
 assert.equal(layouts7.length,11);
 pages7.forEach((page,index)=>{
  const layout=layouts7[index];
  assert.deepEqual(Object.keys(layout.hotspots).sort(),[...page.hotspots].sort());
  for(const r of Object.values(layout.hotspots)){assert.ok(r.left>=0&&r.top>=0&&r.width>0&&r.height>0&&r.left+r.width<=100&&r.top+r.height<=100);}
  for(const line of page.lines){assert.ok(layout.bubbles[line.speaker]);assert.ok(layout.hotspots[line.hotspotId]);}
 });
 const text=pages7.flatMap(p=>p.lines.map(l=>l.de)).join(' ');
 for(const word of keywords7)assert.ok(new RegExp('\\b'+word+'\\b').test(text),word);
});
test('SC03E：37 段配音映射完整，与 Hub Voice/C03E 逐字节相同，录音号 = 页号，播放 URL 指向 sc03e 目录',()=>{
 const lines=pages7.flatMap(page=>page.lines);assert.equal(lines.length,37);
 const seen=new Set();
 // App file names are ASCII: the Hub's 工作人员 recording is staff and 香蕉皮 is banana
 const hubName=filename=>filename.replace('staff','工作人员').replace('banana','香蕉皮');
 const who={SONATA:'sonata','孩子':'linming','纸张':'papier','工作人员':'staff','果汁盒':'packung','香蕉皮':'banana'};
 for(const line of lines){
  const relative=recordingSources[line.audioId];assert.ok(relative,line.audioId);
  const filename=relative.split('/').pop();assert.ok(!seen.has(filename));seen.add(filename);
  assert.ok(filename.includes(who[line.speaker]),filename);
  assert.equal(Number(filename.match(/^\d+/)[0]),Number(line.audioId.match(/_p(\d+)_/)[1]),filename);
  const actual=readFileSync(new URL('../public/picturebook/s01e01-sc03e/audio/'+relative,import.meta.url));
  assert.ok(actual.length>10000);
  assert.ok(actual.equals(readFileSync(new URL(hubName(filename),hubVoice7))));
  assert.equal(recordingUrl(line.audioId),'/picturebook/s01e01-sc03e/audio/'+relative);
 }
});
// ---- SC04 ----
const hubArt8=new URL('../../project-hub/03_Visual_Assets/绘本插图/S01E01/SC04/',import.meta.url);
const hubVoice8=new URL('../../project-hub/02_Episodes/E01_Waste_Sorting/Voice/C04/',import.meta.url);
// The park staff's late recording of "Gern geschehen!" is the Hub's 补录工作人员.mp3 (the app stores it as 5staff3.mp3).
test('SC04：6 页插图存在、16:9，并与 Hub 原图逐字节相同',()=>{
 assert.equal(pages8.length,6);
 pages8.forEach((page,index)=>{const path=new URL('../public'+page.image,import.meta.url);assert.ok(existsSync(path));const png=readFileSync(path);
  assert.equal(png.readUInt32BE(16)*9,png.readUInt32BE(20)*16,`page ${index+1}`);
  assert.ok(png.equals(readFileSync(new URL(`${index+1}.png`,hubArt8))));});
});
test('SC04：25 句中德对白逐字等于 v2.2 剧本 SC04 且顺序一致',()=>{
 const expected=sceneLines('SC04');
 const actual=pages8.flatMap(page=>page.lines.map(({speaker,de,zh})=>({speaker,de,zh})));
 assert.equal(expected.length,25);assert.deepEqual(actual,expected);
});
test('SC04：热点、气泡与页面一致并在画面内；重点词都出现在对白中',()=>{
 assert.equal(layouts8.length,6);
 pages8.forEach((page,index)=>{
  const layout=layouts8[index];
  assert.deepEqual(Object.keys(layout.hotspots).sort(),[...page.hotspots].sort());
  for(const r of Object.values(layout.hotspots)){assert.ok(r.left>=0&&r.top>=0&&r.width>0&&r.height>0&&r.left+r.width<=100&&r.top+r.height<=100);}
  for(const line of page.lines){assert.ok(layout.bubbles[line.speaker]);assert.ok(layout.hotspots[line.hotspotId]);}
 });
 const text=pages8.flatMap(p=>p.lines.map(l=>l.de)).join(' ');
 for(const word of keywords8)assert.ok(new RegExp('\\b'+word+'\\b').test(text),word);
});
test('SC04：25 段配音映射完整，与 Hub Voice/C04 逐字节相同，录音号 = 页号，播放 URL 指向 sc04 目录',()=>{
 const lines=pages8.flatMap(page=>page.lines);assert.equal(lines.length,25);
 const seen=new Set();
 // App file names are ASCII: the Hub's 工作人员 recordings are staff and 香蕉皮 is banana; 2工作人员2 is a WAV in the Hub and stays WAV
 const hubName=filename=>filename==='5staff3.mp3'?'补录工作人员.mp3':filename.replace('staff','工作人员').replace('banana','香蕉皮');
 const who={SONATA:'sonata','孩子':'linming','工作人员':'staff','果汁盒':'packung','香蕉皮':'banana'};
 for(const line of lines){
  const relative=recordingSources[line.audioId];assert.ok(relative,line.audioId);
  const filename=relative.split('/').pop();assert.ok(!seen.has(filename));seen.add(filename);
  assert.ok(filename.includes(who[line.speaker]),filename);
  assert.equal(Number(filename.match(/^\d+/)[0]),Number(line.audioId.match(/_p(\d+)_/)[1]),filename);
  const actual=readFileSync(new URL('../public/picturebook/s01e01-sc04/audio/'+relative,import.meta.url));
  assert.ok(actual.length>10000);
  assert.ok(actual.equals(readFileSync(new URL(hubName(filename),hubVoice8))));
  assert.equal(recordingUrl(line.audioId),'/picturebook/s01e01-sc04/audio/'+relative);
 }
});

// ---- SC05 ----
const hubArt9=new URL('../../project-hub/03_Visual_Assets/绘本插图/S01E01/SC05/',import.meta.url);
const hubVoice9=new URL('../../project-hub/02_Episodes/E01_Waste_Sorting/Voice/C05/',import.meta.url);
test('SC05：5 页插图存在、16:9，并与 Hub 原图逐字节相同',()=>{
 assert.equal(pages9.length,5);
 pages9.forEach((page,index)=>{const path=new URL('../public'+page.image,import.meta.url);assert.ok(existsSync(path));const png=readFileSync(path);
  assert.equal(png.readUInt32BE(16)*9,png.readUInt32BE(20)*16,`page ${index+1}`);
  assert.ok(png.equals(readFileSync(new URL(`${index+1}.png`,hubArt9))));});
});
test('SC05：7 句中德对白逐字等于 v2.2 剧本 SC05 且顺序一致',()=>{
 const expected=sceneLines('SC05');
 const actual=pages9.flatMap(page=>page.lines.map(({speaker,de,zh})=>({speaker,de,zh})));
 assert.equal(expected.length,7);assert.deepEqual(actual,expected);
});
test('SC05：热点、气泡与页面一致并在画面内；重点词都出现在对白中',()=>{
 assert.equal(layouts9.length,5);
 pages9.forEach((page,index)=>{
  const layout=layouts9[index];
  assert.deepEqual(Object.keys(layout.hotspots).sort(),[...page.hotspots].sort());
  for(const r of Object.values(layout.hotspots)){assert.ok(r.left>=0&&r.top>=0&&r.width>0&&r.height>0&&r.left+r.width<=100&&r.top+r.height<=100);}
  for(const line of page.lines){assert.ok(layout.bubbles[line.speaker]);assert.ok(layout.hotspots[line.hotspotId]);}
 });
 const text=pages9.flatMap(p=>p.lines.map(l=>l.de)).join(' ');
 for(const word of keywords9)assert.ok(new RegExp('(^|[^\\p{L}])'+word+'([^\\p{L}]|$)','u').test(text),word);
});
test('SC05第1页调色盘保留热点，整集第65页触发 magic.wav',()=>{
 assert.ok(pages9[0].hotspots.includes('调色盘'));
 assert.ok(layouts9[0].hotspots.调色盘);
 assert.equal(recordingUrl('magic.wav'),'/picturebook/s01e01-sc01/audio/magic.wav');
});
test('第14、65页的魔法音效热点（垃圾桶、调色盘）在有台词的页面上也会显示，且第 1 句说话人仍按顺序出现',()=>{
 for(const [page,effect] of [[pages2[4],'垃圾桶'],[pages9[0],'调色盘']]){
  const names=interactiveHotspots(page,0,[],[effect]);
  assert.ok(names.includes(effect),effect);
  assert.ok(names.includes('Sonata'));
  assert.ok(!names.includes('孩子')); // the child's line is not next yet
  assert.ok(!interactiveHotspots(page,0,[],[]).includes(effect)); // without the effect rule a line-less hotspot stays hidden
 }
});
test('SC05：7 段配音映射完整，与 Hub Voice/C05 逐字节相同，录音号 = 页号，播放 URL 指向 sc05 目录',()=>{
 const lines=pages9.flatMap(page=>page.lines);assert.equal(lines.length,7);
 const seen=new Set();
 const who={SONATA:'sonata','孩子':'linming'};
 for(const line of lines){
  const relative=recordingSources[line.audioId];assert.ok(relative,line.audioId);
  const filename=relative.split('/').pop();assert.ok(!seen.has(filename));seen.add(filename);
  assert.ok(filename.includes(who[line.speaker]),filename);
  assert.equal(Number(filename.match(/^\d+/)[0]),Number(line.audioId.match(/_p(\d+)_/)[1]),filename);
  const actual=readFileSync(new URL('../public/picturebook/s01e01-sc05/audio/'+relative,import.meta.url));
  assert.ok(actual.length>10000);
  assert.ok(actual.equals(readFileSync(new URL(filename,hubVoice9))));
  assert.equal(recordingUrl(line.audioId),'/picturebook/s01e01-sc05/audio/'+relative);
 }
});

// ---- SC06 ----
const hubArt10=new URL('../../project-hub/03_Visual_Assets/绘本插图/S01E01/SC06/',import.meta.url);
const hubVoice10=new URL('../../project-hub/02_Episodes/E01_Waste_Sorting/Voice/C06/',import.meta.url);
// The old man's late recording of "Gern geschehen!" is the Hub's 补录：老人.mp3 (the app stores it as 8oldman2.mp3).
test('SC06：10 页插图存在、16:9，并与 Hub 原图逐字节相同',()=>{
 assert.equal(pages10.length,10);
 pages10.forEach((page,index)=>{const path=new URL('../public'+page.image,import.meta.url);assert.ok(existsSync(path));const png=readFileSync(path);
  assert.equal(png.readUInt32BE(16)*9,png.readUInt32BE(20)*16,`page ${index+1}`);
  assert.ok(png.equals(readFileSync(new URL(`${index+1}.png`,hubArt10))));});
});
test('SC06：19 句中德对白逐字等于 v2.2 剧本 SC06 且顺序一致',()=>{
 const expected=sceneLines('SC06');
 const actual=pages10.flatMap(page=>page.lines.map(({speaker,de,zh})=>({speaker,de,zh})));
 assert.equal(expected.length,19);assert.deepEqual(actual,expected);
});
test('SC06：热点、气泡与页面一致并在画面内；重点词都出现在对白中',()=>{
 assert.equal(layouts10.length,10);
 pages10.forEach((page,index)=>{
  const layout=layouts10[index];
  assert.deepEqual(Object.keys(layout.hotspots).sort(),[...page.hotspots].sort());
  for(const r of Object.values(layout.hotspots)){assert.ok(r.left>=0&&r.top>=0&&r.width>0&&r.height>0&&r.left+r.width<=100&&r.top+r.height<=100);}
  for(const line of page.lines){assert.ok(layout.bubbles[line.speaker]);assert.ok(layout.hotspots[line.hotspotId]);}
 });
 const text=pages10.flatMap(p=>p.lines.map(l=>l.de)).join(' ');
 for(const word of keywords10)assert.ok(new RegExp('(^|[^\\p{L}])'+word+'([^\\p{L}]|$)','u').test(text),word);
});
test('SC06：19 段配音映射完整，与 Hub Voice/C06 逐字节相同，录音号 = 页号，播放 URL 指向 sc06 目录',()=>{
 const lines=pages10.flatMap(page=>page.lines);assert.equal(lines.length,19);
 const seen=new Set();
 // App file names are ASCII: the Hub's 老人 recordings are oldman (the late one is 补录：老人.mp3, stored as 8oldman2.mp3) and 护工 (the script's 陪护者) is carer
 const hubName=filename=>filename==='8oldman2.mp3'?'补录：老人.mp3':filename.replace('oldman','老人').replace('carer','护工');
 const who={SONATA:'sonata','孩子':'linming','老人':'oldman','陪护者':'carer'};
 for(const line of lines){
  const relative=recordingSources[line.audioId];assert.ok(relative,line.audioId);
  const filename=relative.split('/').pop();assert.ok(!seen.has(filename));seen.add(filename);
  assert.ok(filename.includes(who[line.speaker]),filename);
  assert.equal(Number(filename.match(/^\d+/)[0]),Number(line.audioId.match(/_p(\d+)_/)[1]),filename);
  const actual=readFileSync(new URL('../public/picturebook/s01e01-sc06/audio/'+relative,import.meta.url));
  assert.ok(actual.length>10000);
  assert.ok(actual.equals(readFileSync(new URL(hubName(filename),hubVoice10))));
  assert.equal(recordingUrl(line.audioId),'/picturebook/s01e01-sc06/audio/'+relative);
 }
});
