# 待人工语言审阅 / Translations pending human review

Status date: 2026-11-30. Scope: multilingual architecture phase 2 (2A–2D).

- **zh 与 de**：原有教学内容与绘本原文，未改动。
- **en、uk、tr、ru、ar、fa**：本轮新增，均为 AI 生成草稿，尚未经母语者审阅。

## 审阅范围

1. 界面文字：`copy(zh, de, {en, uk, tr, ru, ar, fa})` 形式，分布于 `App.tsx`、`pages/*.tsx`、`components/SpeakButton.tsx`、`data/content.ts`、`data/picturebookCatalog.ts`。
2. 绘本界面文字：`data/picturebook/interfaceText.ts`。
3. 绘本字幕译文（跟随界面语言）：`data/picturebook/lineTranslations.ts`（以 audioId 为键，16 句）。
4. 词汇与句子释义（跟随界面语言；德语界面显示英文释义）：`data/content.ts` 中 `words[].gloss` 与 `sentences[].gloss`。
5. 第一集故事简介（绘本目录卡片，2026-11-30 新增）：`data/picturebookCatalog.ts` 中 `s01e01.synopsis`。其中中文与德语为提供的原文，英、乌、土、俄、阿、波斯语为 AI 草稿，待审阅。

## 需要特别注意

- 儿童相关文本（绘本台词、儿童任务）的语气与用词，需由熟悉 3–7 岁儿童读物的母语者确认。
- 德语专有名称（Papiertonne、Wertstofftonne、Biogut-Tonne；2026-12-15 起儿童端与母亲端统一，Gelbe Tonne、Biotonne 只在成人说明里作为常见叫法出现）保留德语，各语言未另行本地化；如需本地化，应由审阅者提出。
- 阿拉伯语与波斯语的人名 Sonata、Marzipan 为音译，需确认是否采用其他写法。
- 德语 UI 文案中的既有问题（“hervorgehobene Wörtern”“Ohne Automatische Untertiteln”）未改动，属于原有德语文本。

## 母亲端学习（2026-12-15 新增）

6. 学习页界面文字：data/learnText.ts（en、uk、tr、ru、ar、fa 为 AI 草稿，待审阅）。
7. 学习内容 data/learning/S01E01/teil1.ts：77 个词、32 个句式、109 道题均为 AI 草稿（reviewState 全部为 pending），中文释义也未经审阅；冠词由开发者填写，未经德语审阅者核对。
8. ~~释义目前只有中文~~ → 2026-12-16 已补齐：Teil 1 的词义、教学提示、句型释义、203 条例句译文、微课程文字、情境练习与题目问句，均有 en、uk、tr、ru、ar、fa 版本（德语界面显示英文）。文件：`data/learning/S01E01/teil1Tr*.ts`（约 390 条文本）。**全部为 AI 草稿，待各语言母语者审阅**；特别请注意：(a) 角色性别（Sonata 是猫，按女性写；林明按男性写；乌/俄/阿语的动词和称呼随之变化）；(b) 德语教学提示在各语言里的讲解是否清楚（du/Sie、Wo/Wohin、suchen/finden 等）；(c) 垃圾桶名称保持德语，其余用各语言通用说法；(d) 角色名统一用拉丁字母（Lin Ming、Sonata、Marzipan）。

9. 微课程 1 的界面文案（micro、microHint、microDone、showText、tipLabel、itemsTitle、tryIt；noRecord 已被 recordNote 取代）：zh/de 为原稿，其余 6 种语言为 AI 草稿，待母语审阅。

## 母亲端第二轮（2026-12-15，Codex 审查后补登记）

10. 学习页新增/改写文案（data/learnText.ts）：learnedCount、canSayDone、allLearned、practiceEmpty、cardPrev/cardNext/cardHint、nextRound、roundNote、startLesson、scenarioDone、recordTitle/Hint/Words/Accuracy/Done/Todo/NoAnswers、recordNote，以及改名的 micro（“课程：这个放哪里？”）、openBook（“打开课本”）、worldTitle（“发现你的世界”）。zh/de 为原稿，其余 6 种语言为 AI 草稿，待母语审阅。
11. 首页入口：data/homeFeatures.ts（三张功能卡的标题与副标题）及首页“每一小步都很珍贵。”一句；zh/de 为原稿，其余 6 种语言为 AI 草稿，待审阅。
12. Teil 3 “发现你的世界”：data/worldText.ts 全部文案（头脑风暴提示、表单标签、错误提示、练习与奖章说明、needDifferent 等）；zh/de 为原稿，其余 6 种语言为 AI 草稿，待母语审阅。词类名称（名词、动词…）与表单提示须由德语教学审阅者确认用语。
13. 三种垃圾桶的教学说明（data/content.ts `words[]` 的 gloss、colorName、literal、yes、no）：zh/en 为原稿，uk、tr、ru、ar、fa 已补齐（AI 草稿，待母语审阅）；德语界面显示英文释义。颜色与可放入/不可放入清单按德国（柏林）常见情况，各地可能不同。


## 儿童冒险第二轮（2026-12-15）

14. 新增 6 个分类物品的名称与提示（data/content.ts 的 `items`：果汁盒、苹果核、纸箱、塑料袋、橘子皮、旧练习本）：zh/de 为原稿，其余 6 种语言为 AI 草稿，待母语审阅；提示语须由熟悉 3–7 岁儿童读物的母语者确认语气。
15. 儿童冒险主页卡片标题与主页底部提示（`chapter.title`“一起来收集城市里的魔法吧！”、“一共 n 个小物品”）、冒险故事开场句（`chapter.story`“让我们帮助旧东西找到新归属吧！”，德语句另有真人录音 `public/audio/child-adventure.mp3`）：zh/de 为原稿，其余 6 种语言为 AI 草稿，待审阅。
16. 结束页文字（ChildStory.tsx：“城市又整洁啦！”“Sonata感受到了更多的魔法，谢谢你！”）与 `AudioButton` 的停止/不可用提示（components/AudioButton.tsx）：zh/de 为原稿，其余 6 种语言为 AI 草稿，待审阅。
17. 录音 `child-adventure.mp3` 的实际口述内容与屏幕德语句是否一致、发音与语速，以及魔法音效 `magic.wav` 的听感：尚无人听审（Codex 复核文件与 Hub 原件逐字节相同，但无法听音）。
18. 桶名统一后的成人说明（data/content.ts `chapter.binNames`，显示在母亲页“也是一堂生活小课”卡片）：zh/de 为原稿，其余 6 种语言为 AI 草稿，待审阅；“各地可回收物范围不同”的表述需熟悉当地规则的审阅者确认。

## 亲子共同任务：公园寻宝与一起收拾（2026-12-15）

19. 全部界面文字在 `src/data/familyText.ts`：zh 为开发者草稿，**德语也是开发者草稿，需要德语母语者或 PO 核对**；其余 6 种语言（en、uk、tr、ru、ar、fa）为 AI 草稿，待母语审阅。
20. 寻宝用的德语问答句式：“Wo ist die Zeitung?” / “Hier ist die Zeitung!”（名词和冠词取自第一课物品和桶名）；公园里 5 个新增词（das Eichhörnchen、die Brücke、der Ball、der Picknickkorb、die Schaukel）来自 Teil 2 候选词表，**PO 已决定保留（2026-12-15，选项 A）**，德语仍待真人核对，目前只用于寻宝，没有进入词汇测试。
21. 一起收拾里的德语：玩具箱（das Spielzeug、die Kiste、das Auto、der Ball、das Buch、das Kuscheltier；Wo gehört das hin? / Das gehört in die Kiste. / Hilfst du mir bitte? / Fertig! Danke!）和叠衣服（die Wäsche、die Socke、die Hose、das T-Shirt、der Schrank、falten；Was ist das? / Das ist eine Hose. / Wir falten die Hose. / Das ist ein Paar. / Das gehört in den Schrank.）。词和句子均为开发者草稿，需 PO 确认是否符合 A1 教学目标，并确认是否纳入词汇表。
22. 寻宝图（`public/treasure/park.jpg`、`public/printables/*`）为 AI 生成图；线稿版为程序从彩图自动提取，未经美术审阅。

## 亲子现实任务 1：Sonata 的魔法风车（2026-12-16，替换“给报纸找个家”）

23. 全部文字在 `src/data/windmillText.ts`：zh 与 de 为开发者草稿（**德语需母语者核对**），en、uk、tr、ru、ar、fa 为 AI 草稿，待母语审阅。每个德语词和句子带 `src` 来源标记：`script`（母亲端 Teil 1 已学：Papier、Zeitung、alt、Magie）、`family`（已在“一起收拾”中）、`new`（本次新增，待 PO 审核）。
24. 新增德语词 6 个（das Windrad、der Wind、die Schere、der Strohhalm、die Musterklammer、pusten）和句子 9 个（Das ist altes Papier. / Wir falten das Papier. / Die Ecke kommt in die Mitte. / Hier ist die Klammer. / Es dreht sich! Das ist Magie! / Schau! Das ist mein Windrad! / Wo ist der Wind? / Hier ist der Wind! / Das gehört in die Papiertonne.），需 PO 确认是否符合 A1 目标，以及是否纳入词汇表（目前只用于本任务）。
25. 手工步骤（尤其第 5 步用开尾钉与吸管垫圈固定）、安全提示、Upcycling 说明和“风车 → 纸类回收”的衔接，均未经真人实际制作验证，需 PO 或家长试做后确认。
26. 6 张步骤插图为即梦 AI 生成（提示词见 `project-hub/06_Collaboration/Handoffs/S01E01_Windmill_Task_Handoff_2026-12-16.md`），原图在 `project-hub/03_Visual_Assets/app用图/S01E01/1–6.png`，已压成 1200 px JPG 放入 `public/windmill/step-1.jpg … step-6.jpg`；图 6 同时作页面封面。缺图时回退到步骤图标。AI 生成图须 PO 美术审核（注意：步骤 1 用报纸，步骤 2–5 为彩色双面纸，材料不一致）。
27. 朗读使用浏览器本地德语语音（与寻宝、收拾一致），没有真人录音；无本地德语语音的设备只显示文字提示。
28. **PO 决定（2026-12-16）**：第 24 条的 6 个新增词只留在“魔法风车”任务内，不纳入母亲端词汇表、不进测试（选项 A1）；9 个新增句子全部保留（选项 B1）。德语仍待母语者核对。
