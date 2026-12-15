// Micro-lesson 1 (S01E01, SC04): ask a staff member where something goes, understand the answer, say thanks.
// Lines marked adapted are teaching sentences, NOT lines of the published script; the screen says so.
// Everything else must be a published line word for word (tests compare it with the source snapshot). Pending: AI draft, not approved.
import {VARIANTS} from './scenario.ts';

export type MicroLine = {de: string; zh: string; speaker?: string; sourceId?: string; adapted?: boolean};
// try: which step of the situation chain (scenario.ts, 0-based) is asked after the lines. listenFirst: the written reply stays hidden until asked.
export type MicroStep = {id: string; title: string; intro: string; lines: MicroLine[]; tip?: string; table?: boolean; tryStep?: number; listenFirst?: boolean; tryPrompt?: string};

const S = (scene: string, n: number) => `src.S01E01.${scene}.${String(n).padStart(2, '0')}`;

export const MICRO_LESSON = {
  id: 'S01E01.M1',
  title: '微课程 1 · 在垃圾桶旁请教：这个放哪里？',
  goal: '学完能做到：礼貌地引起注意，问“这个放哪里”，听懂放进哪个桶，没听懂时请对方再说一遍，最后道谢。约 5 分钟。',
  steps: [
    {
      id: 'attention',
      title: '1 · 先礼貌地开口',
      intro: '遇到工作人员，先礼貌地开口：可以先请对方帮忙，也可以直接问。',
      lines: [{de: 'Entschuldigung! Können Sie mir bitte helfen?', zh: '打扰一下！您能帮帮我吗？', speaker: '孩子', sourceId: S('SC01', 6)}, {de: 'Entschuldigung! Wohin kommt der Saftkarton?', zh: '打扰一下！果汁盒应该放在哪里？', speaker: '林明', sourceId: S('SC04', 3)}],
      tip: 'Entschuldigung! 用来引起陌生人的注意，和“对不起”是同一个词。Können Sie mir bitte helfen? 是向陌生成人求助的礼貌说法（Sie）；对孩子或熟人可以说 Hilf mir bitte!。',
      tryStep: 0,
    },
    {
      id: 'frame',
      title: '2 · 把物品换进去：Wohin kommt …?',
      intro: '句型不变，只换后面的物品。注意冠词：der / die / das 跟着物品走。',
      lines: [{de: 'Wohin kommt die Bananenschale?', zh: '香蕉皮放在哪里呢？', speaker: '林明', sourceId: S('SC04', 13)}],
      tip: '下面的物品里，只有果汁盒和香蕉皮是绘本原句，其余是同样的句型换词，属教学改编。',
      table: true,
      tryStep: 1,
    },
    {
      id: 'answer',
      title: '3 · 听懂回答：In die …',
      intro: '先点“听发音”，听清是哪个桶，再选。听不清可以点“显示文字”。',
      lines: [
        {de: 'In die Wertstofftonne. Der Karton besteht aus mehreren Materialien.', zh: '放进可回收物桶。这个盒子由几种材料组成。', speaker: '工作人员', sourceId: S('SC04', 4)},
        {de: 'In die Biogut-Tonne. Da kommen auch andere Obst- und Gemüsereste hinein.', zh: '放进有机垃圾桶。其他水果和蔬菜的残余也放在那里。', speaker: '工作人员', sourceId: S('SC04', 14)},
      ],
      tip: '回答先说 In die + 桶名，后面的话是补充。各地桶的叫法和颜色可能不同，以当地规定为准。',
      tryStep: 3,
      listenFirst: true,
      tryPrompt: '听上面第一段回答，果汁盒应该放进哪个桶？',
    },
    {
      id: 'repair',
      title: '4 · 没听懂，就请对方再说一遍',
      intro: '对方说得太快时，不必不好意思。',
      lines: [{de: 'Noch einmal, bitte.', zh: '请再说一遍。', adapted: true}],
      tip: '这是教学改编的常用说法，不是绘本里的台词。',
      tryStep: 2,
    },
    {
      id: 'thanks',
      title: '5 · 道谢',
      intro: '得到帮助后，说谢谢；对方会回答“不客气”。',
      lines: [
        {de: 'Danke für Ihre Hilfe!', zh: '谢谢您的帮助！', speaker: '林明', sourceId: S('SC04', 21)},
        {de: 'Gern geschehen!', zh: '不客气！', speaker: '工作人员', sourceId: S('SC04', 22)},
      ],
      tip: 'Ihre 是“您的”，这里和 Hilfe（帮助）搭配：Danke für Ihre Hilfe! 明确感谢对方的帮助，对陌生成人更得体。只说 Danke! 也可以；对孩子或熟人说 Danke! 就够了。',
      tryStep: 4,
    },
  ] as MicroStep[],
};

// Items shown in the "replace the object" table: the same data the situation practice uses.
export const MICRO_ITEMS = VARIANTS;
