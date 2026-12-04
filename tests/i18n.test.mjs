import {test} from 'node:test';
import assert from 'node:assert/strict';
import {languages,languageCodes,isLang,resolveText,fallbackOrder,copy,hasTranslation,languageInfo} from '../src/i18n/index.ts';
import {parseProgress,initialProgress} from '../src/services/learningProgress.ts';

test('八种语言注册完整，代码唯一，阿拉伯语与波斯语为 RTL，其余为 LTR',()=>{
  assert.deepEqual(languageCodes,['zh','de','en','uk','tr','ru','ar','fa']);
  assert.equal(new Set(languageCodes).size,languageCodes.length);
  assert.equal(new Set(languages.map(l=>l.htmlLang)).size,languages.length);
  for(const l of languages){
    assert.equal(l.dir,['ar','fa'].includes(l.code)?'rtl':'ltr',`${l.code} dir`);
    assert.ok(l.name.trim().length>0,`${l.code} native name`);
  }
  assert.equal(languageInfo('zh').htmlLang,'zh-CN');
  assert.equal(languageInfo('de').htmlLang,'de');
});

test('语言代码校验只接受已注册语言',()=>{
  for(const code of languageCodes)assert.equal(isLang(code),true);
  for(const bad of ['xx','','EN',null,undefined,1])assert.equal(isLang(bad),false);
});

test('旧版 language 字段迁移为 appLanguage，学习数据不变，不再保留家庭语言字段',()=>{
  const legacy=JSON.stringify({version:1,language:'de',mode:'mother',child:{index:2,completed:false,paused:false},adult:{step:3,completed:false,paused:false},tasks:[true,false,true]});
  const p=parseProgress(legacy);
  assert.equal(p.appLanguage,'de');
  assert.equal('familyLanguage' in p,false);
  assert.equal('language' in p,false);
  assert.equal(p.mode,'mother');
  assert.equal(p.child.index,2);
  assert.equal(p.adult.step,3);
  assert.deepEqual(p.tasks,[true,false,true]);
});

test('旧版 language 为 zh 或缺失时迁移为中文',()=>{
  assert.equal(parseProgress(JSON.stringify({version:1,language:'zh'})).appLanguage,'zh');
  assert.equal(parseProgress(JSON.stringify({version:1})).appLanguage,'zh');
  assert.equal(parseProgress(JSON.stringify({version:1,language:'fr'})).appLanguage,'zh');
});

test('已保存的 appLanguage 优先；缺失时依次兼容 language 与 familyLanguage',()=>{
  assert.equal(parseProgress(JSON.stringify({version:1,appLanguage:'ar',language:'de',familyLanguage:'tr'})).appLanguage,'ar');
  assert.equal(parseProgress(JSON.stringify({version:1,language:'de',familyLanguage:'tr'})).appLanguage,'de');
  assert.equal(parseProgress(JSON.stringify({version:1,familyLanguage:'tr'})).appLanguage,'tr');
  assert.equal(parseProgress(JSON.stringify({version:1,appLanguage:'klingon',language:'de'})).appLanguage,'de');
});

test('双语言设置版本的存储数据保留全部学习进度，并只留下一个语言偏好',()=>{
  const dual=JSON.stringify({version:1,appLanguage:'uk',familyLanguage:'tr',mode:'child',child:{index:1,completed:false,paused:true},adult:{step:2,completed:false,paused:false},tasks:[true,true,false]});
  const p=parseProgress(dual);
  assert.equal(p.appLanguage,'uk');
  assert.equal('familyLanguage' in p,false);
  assert.equal(p.child.index,1);
  assert.equal(p.child.paused,true);
  assert.equal(p.adult.step,2);
  assert.deepEqual(p.tasks,[true,true,false]);
});

test('初始进度只有一个语言偏好，默认中文',()=>{
  const p=initialProgress();
  assert.equal(p.appLanguage,'zh');
  assert.equal('familyLanguage' in p,false);
});

test('缺失翻译按 所选语言 → 英文 → 德语 → 中文 回退',()=>{
  assert.deepEqual(fallbackOrder('ar'),['ar','en','de','zh']);
  assert.deepEqual(fallbackOrder('de'),['de','en','zh']);
  const text=copy('中文','Deutsch',{en:'x',uk:'x',tr:'x',ru:'x',ar:'x',fa:'x'});
  assert.equal(resolveText(copy('中文','Deutsch',{en:'English',uk:'x',tr:'x',ru:'x',ar:'x',fa:'x'}),'fa'),'x');
  assert.equal(resolveText({zh:'中文',de:'Deutsch'},'ar'),'Deutsch');
  assert.equal(resolveText({zh:'中文',de:'Deutsch'},'zh'),'中文');
  assert.equal(resolveText({zh:'中文',de:'Deutsch',en:'English'},'en'),'English');
  assert.equal(hasTranslation({zh:'中文',de:'Deutsch'},'ar'),false);
  assert.equal(hasTranslation(text,'de'),true);
});

test('空白译文不会被当作有效翻译',()=>{
  const text={zh:'中文',de:'Deutsch',ar:'   '};
  assert.equal(resolveText(text,'ar'),'Deutsch');
});

test('每句对白在六种新增语言中都有译文，且键与绘本数据一致',async()=>{
  const {pages}=await import('../src/data/picturebook/s01e01-sc01.ts');
  const {lineTranslations}=await import('../src/data/picturebook/lineTranslations.ts');
  const added=['en','uk','tr','ru','ar','fa'];
  const {pages:pages2}=await import('../src/data/picturebook/s01e01-sc02.ts');
  const ids=[...pages,...pages2].flatMap(page=>page.lines.map(line=>line.audioId));
  assert.equal(ids.length,26);
  for(const id of ids){
    for(const lang of added)assert.ok(lineTranslations[id]?.[lang]?.trim(),`${id} missing ${lang}`);
  }
  assert.deepEqual(Object.keys(lineTranslations).sort(),[...ids].sort());
});

test('绘本字幕：中文来自已发布剧本，其他语言按回退顺序取值',async()=>{
  const {lineSubtitle}=await import('../src/data/picturebook/lineText.ts');
  const line={zh:'谁在说话？',audioId:'S01E01_SC01_p05_child_01.mp3'};
  assert.equal(lineSubtitle(line,'zh'),'谁在说话？');
  assert.equal(lineSubtitle(line,'en'),'Who is speaking?');
  assert.equal(lineSubtitle({zh:'谁在说话？',audioId:'missing.mp3'},'ar'),'谁在说话？');
});

test('第一集故事简介齐全；其他集不含简介，保留即将推出的卡片文字',async()=>{
  const {picturebookSeason}=await import('../src/data/picturebookCatalog.ts');
  const [first,...rest]=picturebookSeason.episodes;
  for(const lang of ['zh','de','en','uk','tr','ru','ar','fa'])assert.ok(first.synopsis[lang]?.trim(),`synopsis missing ${lang}`);
  for(const episode of rest)assert.equal(episode.synopsis,undefined,episode.id);
});

test('绘本界面文字：键包括播放与提示所用的全部中文原句，并有六种新增语言',async()=>{
  const {picturebookText}=await import('../src/data/picturebook/interfaceText.ts');
  for(const key of ['正在播放德语对白…','音频加载失败，请刷新后再点一次。','本机暂无可用的德语语音，请阅读字幕。','点击显示中文','孩子','工作人员','垃圾桶','落叶','SONATA','Sonata'])
    assert.ok(picturebookText[key],`missing key ${key}`);
  for(const [key,value] of Object.entries(picturebookText)){
    for(const lang of ['en','uk','tr','ru','ar','fa'])assert.ok(value[lang]?.trim(),`${key} missing ${lang}`);
  }
});
