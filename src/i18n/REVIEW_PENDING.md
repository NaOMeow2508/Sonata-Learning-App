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
- 德语专有名称（Papiertonne、Biotonne、Gelbe Tonne）保留德语，各语言未另行本地化；如需本地化，应由审阅者提出。
- 阿拉伯语与波斯语的人名 Sonata、Marzipan 为音译，需确认是否采用其他写法。
- 德语 UI 文案中的既有问题（“hervorgehobene Wörtern”“Ohne Automatische Untertiteln”）未改动，属于原有德语文本。

## 母亲端学习（2026-12-15 新增）

6. 学习页界面文字：data/learnText.ts（en、uk、tr、ru、ar、fa 为 AI 草稿，待审阅）。
7. 学习内容 data/learning/S01E01/teil1.ts：77 个词、32 个句式、109 道题均为 AI 草稿（reviewState 全部为 pending），中文释义也未经审阅；冠词由开发者填写，未经德语审阅者核对。
8. 释义目前只有中文；其他界面语言下卡片和题目的释义仍显示中文（页面上有提示）。

9. 微课程 1 的界面文案（micro、microHint、microDone、showText、tipLabel、itemsTitle、tryIt；noRecord 已被 recordNote 取代）：zh/de 为原稿，其余 6 种语言为 AI 草稿，待母语审阅。

## 母亲端第二轮（2026-12-15，Codex 审查后补登记）

10. 学习页新增/改写文案（data/learnText.ts）：learnedCount、canSayDone、allLearned、practiceEmpty、cardPrev/cardNext/cardHint、nextRound、roundNote、startLesson、scenarioDone、recordTitle/Hint/Words/Accuracy/Done/Todo/NoAnswers、recordNote，以及改名的 micro（“课程：这个放哪里？”）、openBook（“打开课本”）、worldTitle（“发现你的世界”）。zh/de 为原稿，其余 6 种语言为 AI 草稿，待母语审阅。
11. 首页入口：data/homeFeatures.ts（三张功能卡的标题与副标题）及首页“每一小步都很珍贵。”一句；zh/de 为原稿，其余 6 种语言为 AI 草稿，待审阅。
12. Teil 3 “发现你的世界”：data/worldText.ts 全部文案（头脑风暴提示、表单标签、错误提示、练习与奖章说明、needDifferent 等）；zh/de 为原稿，其余 6 种语言为 AI 草稿，待母语审阅。词类名称（名词、动词…）与表单提示须由德语教学审阅者确认用语。
13. 三种垃圾桶的教学说明（data/content.ts `words[]` 的 gloss、colorName、literal、yes、no）：zh/en 为原稿，uk、tr、ru、ar、fa 已补齐（AI 草稿，待母语审阅）；德语界面显示英文释义。颜色与可放入/不可放入清单按德国（柏林）常见情况，各地可能不同。
