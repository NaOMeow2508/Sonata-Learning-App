import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialProgress,parseProgress,saveProgress,loadProgress,sortItem,advanceAdult,getRoute} from '../src/services/learningProgress.ts';
import {chapter} from '../src/data/content.ts';
test('儿童答错不推进；全部正确分类才完成；不影响母亲进度',()=>{
 let p=initialProgress();assert.equal(sortItem(p,'bio','paper'),p);
 for(const item of chapter.items)p=sortItem(p,item.bin,item.bin);
 assert.equal(p.child.index,chapter.items.length);assert.equal(p.child.completed,true);assert.deepEqual(p.adult,initialProgress().adult);
 assert.equal(sortItem(p,'paper','paper'),p);
});
test('暂停会阻止进度推进，恢复后两条路线独立完成',()=>{
 let p=initialProgress();p.child.paused=true;p.adult.paused=true;
 assert.equal(sortItem(p,'paper','paper'),p);assert.equal(advanceAdult(p),p);
 p={...p,adult:{...p.adult,paused:false}};for(let i=0;i<4;i++)p=advanceAdult(p);
 assert.equal(p.adult.completed,true);assert.equal(p.child.index,0);assert.equal(p.child.paused,true);
});
test('刷新恢复语言、模式、暂停位置和现实任务',()=>{
 let stored=null;globalThis.localStorage={getItem:()=>stored,setItem:(_,value)=>{stored=value;}};
 const p={...initialProgress(),appLanguage:'de',mode:'mother',child:{index:1,completed:false,paused:true},adult:{step:2,completed:false,paused:true},tasks:[true,false,true]};
 assert.equal(saveProgress(p),true);assert.deepEqual(loadProgress(),p);
});
test('损坏或异常数据安全恢复，不相信伪造的完成标记',()=>{
 for(const raw of [null,'{bad','null','{"version":9}'])assert.deepEqual(parseProgress(raw),initialProgress());
 const p=parseProgress(JSON.stringify({version:1,child:{index:99,completed:true},adult:{step:2,completed:true},tasks:[true,'yes']}));
 assert.equal(p.child.completed,false);assert.equal(p.adult.completed,false);assert.deepEqual(p.tasks,[true,false,false]);
 globalThis.localStorage={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}};
 assert.deepEqual(loadProgress(),initialProgress());assert.equal(saveProgress(initialProgress()),false);
});
test('六个路由和未知地址回退',()=>{
 for(const route of ['home','map','story','mother','lesson','tasks'])assert.equal(getRoute(`#/${route}`),route);
 assert.equal(getRoute('#/missing'),'home');
});
test('章节的正确答案与双语内容完整',()=>{
 for(const item of chapter.items){assert.ok(chapter.bins.some(b=>b.id===item.bin));assert.ok(item.label.de&&item.label.zh);}
 for(const q of chapter.quiz)assert.ok(q.options[q.answer]);
 assert.equal(chapter.items.length,9);assert.equal(chapter.quiz.length,2);
});

test('warm-up lesson: three bins with colour, literal meaning and what goes in / not; practice follows the episode',()=>{
 for(const w of chapter.words){for(const k of ['gloss','colorName','literal','yes','no'])assert.ok(w[k].zh&&w[k].en,`${w.de} ${k}`);assert.match(w.de,/[Tt]onne$/);}
 assert.deepEqual(chapter.words.map(w=>w.de),['die Papiertonne','die Wertstofftonne','die Biogut-Tonne']);
 assert.equal(chapter.sentences.length,2);
 assert.deepEqual(chapter.quiz.map(q=>q.options[q.answer]),['In die Wertstofftonne.','In die Biogut-Tonne.']);
});

// ---- Child adventure round 2 (PO 2026-12-15)
import {readFileSync, existsSync} from 'node:fs';
import {CHILD_TOTAL} from '../src/services/learningProgress.ts';

test('child adventure: nine items, three per bin, unique ids, every text in all eight languages', () => {
  assert.equal(chapter.items.length, 9); assert.equal(CHILD_TOTAL, 9);
  assert.equal(new Set(chapter.items.map((i) => i.id)).size, 9);
  for (const bin of chapter.bins) assert.equal(chapter.items.filter((i) => i.bin === bin.id).length, 3, bin.id);
  for (const i of chapter.items) for (const k of ['label', 'hint']) for (const l of ['zh', 'de', 'en', 'uk', 'tr', 'ru', 'ar', 'fa']) assert.ok(i[k][l] && i[k][l].trim(), `${i.id}.${k}.${l}`);
  for (const i of chapter.items) assert.ok(i.icon);
});

test('child adventure: progress counts to the chapter size; a save from the 3-item version continues at 3 / 9', () => {
  let p = initialProgress();
  for (const item of chapter.items.slice(0, 8)) p = sortItem(p, item.bin, item.bin);
  assert.equal(p.child.index, 8); assert.equal(p.child.completed, false);
  p = sortItem(p, chapter.items[8].bin, chapter.items[8].bin);
  assert.equal(p.child.completed, true);
  const old = parseProgress(JSON.stringify({version: 1, mode: 'child', child: {index: 3, completed: true, paused: false}, adult: {step: 0, completed: false, paused: false}, tasks: [false, false, false]}));
  assert.equal(old.child.index, 3); assert.equal(old.child.completed, false);
  assert.equal(parseProgress(JSON.stringify({version: 1, child: {index: 99, completed: false, paused: false}})).child.index, 0, 'out of range is rejected');
});

test('child adventure: the title sentence, its German line and the recorded voice file', () => {
  assert.equal(chapter.story.zh, '让我们帮助旧东西找到新归属吧！');
  assert.equal(chapter.story.de, 'Lass uns helfen, dass alte Sachen wieder einen neuen Platz finden!');
  assert.equal(chapter.storyDe, 'Lass uns helfen, dass alte Sachen wieder einen neuen Platz finden!');
  assert.equal(chapter.storyAudio, '/audio/child-adventure.mp3');
  assert.ok(existsSync(new URL('../public' + chapter.storyAudio, import.meta.url)));
  assert.ok(!JSON.stringify(chapter.story).includes('风把东西'));
});

test('child adventure: the magic sound exists; the finish picture is a transparent PNG; finish text is the new one', () => {
  assert.ok(existsSync(new URL('../public/picturebook/s01e01-sc01/audio/magic.wav', import.meta.url)));
  const png = readFileSync(new URL('../public/branding/adventure-finish.png', import.meta.url));
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
  assert.equal(png[25], 6, 'RGBA colour type');
  const page = readFileSync(new URL('../src/pages/ChildStory.tsx', import.meta.url), 'utf8');
  assert.ok(page.includes('城市又整洁啦！') && page.includes('Sonata感受到了更多的魔法，谢谢你！') && page.includes('adventure-finish.png'));
  assert.ok(page.includes('magic()'), 'the magic sound plays on a right choice');
  assert.ok(!page.includes('森林又整洁啦'));
});
test('child adventure home: the chapter title is the new sentence in all eight languages; the item count in the note follows the chapter', () => {
  assert.equal(chapter.title.zh, '一起来收集城市里的魔法吧！');
  assert.equal(chapter.title.de, 'Sammeln wir gemeinsam die Magie der Stadt!');
  for (const l of ['en', 'uk', 'tr', 'ru', 'ar', 'fa']) assert.ok(chapter.title[l] && chapter.title[l].trim(), l);
  const map = readFileSync(new URL('../src/pages/AdventureMap.tsx', import.meta.url), 'utf8');
  assert.ok(map.includes('chapter.items.length') && !map.includes('一共 3 个'));
  assert.ok(!JSON.stringify(chapter.title).includes('森林里的分类小队'));
});

// ---- Codex review 2026-12-15 (C1, C2, C3)
import {isLastChildItem} from '../src/services/learningProgress.ts';
import {magic, stopMagic} from '../src/services/sfx.ts';

test('C1: only the ninth item says "finish"; the third still says "next" (all languages share the one flag)', () => {
  assert.equal(isLastChildItem(2), false);
  assert.equal(isLastChildItem(7), false);
  assert.equal(isLastChildItem(8), true);
  const page = readFileSync(new URL('../src/pages/ChildStory.tsx', import.meta.url), 'utf8');
  assert.ok(!page.includes('index===2'), 'no hard-coded third item');
  assert.ok(page.includes('isLastChildItem(p.child.index)'));
  assert.equal((page.match(/\blast\?/g) || []).length, 3, 'zh/de/other-language button text all follow `last`');
});

test('C2: the recording belongs to the current item and ignores callbacks of a replaced player', () => {
  const page = readFileSync(new URL('../src/pages/ChildStory.tsx', import.meta.url), 'utf8');
  assert.ok(page.includes('<AudioButton key={p.child.index}'), 'a new item gets a new button, which stops the old recording');
  assert.ok(page.includes('stopMagic();setP'), 'pausing also stops the magic sound');
  const btn = readFileSync(new URL('../src/components/AudioButton.tsx', import.meta.url), 'utf8');
  assert.ok(btn.includes('audio.current===a') && btn.includes('audio.current=null'));
});

test('C3: the magic sound is one shared player: quick answers restart it, stop/leave ends it, a refused play is silent', async () => {
  const players = [];
  globalThis.Audio = class {
    constructor(src) { this.src = src; this.playing = false; this.currentTime = 0; this.plays = 0; players.push(this); }
    play() { this.playing = true; this.plays++; return globalThis.__refuse ? Promise.reject(new Error('NotAllowed')) : Promise.resolve(); }
    pause() { this.playing = false; }
  };
  try {
    magic(); magic(); magic();
    assert.equal(players.length, 1, 'one player only');
    assert.equal(players[0].plays, 3); assert.equal(players[0].playing, true);
    assert.ok(players[0].src.endsWith('/picturebook/s01e01-sc01/audio/magic.wav'));
    stopMagic(); assert.equal(players[0].playing, false); assert.equal(players[0].currentTime, 0);
    stopMagic(); // nothing playing: harmless
    globalThis.__refuse = true;
    assert.doesNotThrow(() => magic());
    await new Promise((r) => setTimeout(r, 10)); // a rejected play() must not surface as an unhandled rejection
  } finally { delete globalThis.Audio; delete globalThis.__refuse; }
});

// ---- PO decision A (2026-12-15): child side uses the same bin names as the mother's lesson
test('bin names: child side = Wertstofftonne / Biogut-Tonne (as in the mother lesson); common other names are explained to the adult', () => {
  const names = Object.fromEntries(chapter.bins.map((b) => [b.id, b.name]));
  assert.deepEqual(names, {paper: 'Papiertonne', bio: 'Biogut-Tonne', yellow: 'Wertstofftonne'});
  const motherNames = chapter.words.map((w) => w.de.replace(/^die /, '')).sort();
  assert.deepEqual(Object.values(names).sort(), motherNames);
  for (const i of chapter.items) assert.ok(!/Gelbe Tonne|Biotonne/.test(i.hint.de), i.id);
  for (const l of ['zh', 'de', 'en', 'uk', 'tr', 'ru', 'ar', 'fa']) {
    assert.ok(chapter.binNames[l] && chapter.binNames[l].includes('Wertstofftonne') && chapter.binNames[l].includes('Gelbe Tonne'), l);
  }
  const mother = readFileSync(new URL('../src/pages/MotherCenter.tsx', import.meta.url), 'utf8');
  assert.ok(mother.includes('chapter.binNames'));
});