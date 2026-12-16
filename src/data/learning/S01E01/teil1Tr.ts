// Teil 1 learning content in the other interface languages. The content files keep their Chinese text (zh is the source language);
// tz() looks the Chinese text up here, tzPrompt() also handles the question templates built from it.
// German interface: shows the English text, like the other glosses. Unknown text (e.g. the mother's own words) is returned unchanged.
import type {Lang} from '../../../i18n/index.ts';
import {WORDS} from './teil1TrWords.ts';
import type {Six} from './teil1TrWords.ts';
import {NOTES, PATTERNS} from './teil1TrNotes.ts';
import {MICRO} from './teil1TrMicro.ts';
import {LINES_A} from './teil1TrLinesA.ts';
import {LINES_B} from './teil1TrLinesB.ts';

export const TR_TABLES: readonly Record<string, Six>[] = [WORDS, NOTES, PATTERNS, MICRO, LINES_A, LINES_B];
const TR = new Map<string, Six>(TR_TABLES.flatMap((t) => Object.entries(t)));
const COLUMN: Record<Exclude<Lang, 'zh' | 'de'>, number> = {en: 0, uk: 1, tr: 2, ru: 3, ar: 4, fa: 5};

/** The Chinese text in the interface language: Chinese itself for zh, English for de, the stored translation otherwise (falls back to the Chinese). */
export function tz(zh: string, lang: Lang): string {
  if (lang === 'zh') return zh;
  return TR.get(zh)?.[COLUMN[lang === 'de' ? 'en' : lang]] ?? zh;
}

// Question templates; {0} is the translated meaning (and {1} the German answer sentence).
const HOW_TO_SAY: Record<Exclude<Lang, 'zh' | 'de'>, string> = {
  en: 'How do you say “{0}” in German?', uk: 'Як сказати «{0}» німецькою?', tr: '“{0}” Almancada nasıl söylenir?', ru: 'Как сказать «{0}» по-немецки?', ar: 'كيف تقول «{0}» بالألمانية؟', fa: '«{0}» را به آلمانی چطور می‌گویند؟',
};
const WHAT_IS: Record<Exclude<Lang, 'zh' | 'de'>, string> = {
  en: 'What is “{0}” in German?', uk: 'Як німецькою «{0}»?', tr: '“{0}” Almancada nedir?', ru: 'Как по-немецки «{0}»?', ar: 'ما هو «{0}» بالألمانية؟', fa: '«{0}» به آلمانی چه می‌شود؟',
};
const ASK_WHERE: Record<Exclude<Lang, 'zh' | 'de'>, string> = {
  en: 'About “{0}”: you want to ask where it goes. What should you say:', uk: 'Про «{0}»: ви хочете запитати, куди це покласти. Що сказати:', tr: '“{0}” için nereye atılacağını sormak istiyorsunuz. Ne dersiniz:', ru: 'Про «{0}»: вы хотите спросить, куда это выбросить. Что сказать:', ar: 'بخصوص «{0}»: تريد أن تسأل أين يوضع. ماذا تقول:', fa: 'درباره‌ی «{0}»: می‌خواهید بپرسید کجا باید انداخته شود. چه بگویید:',
};
const WHICH_BIN: Record<Exclude<Lang, 'zh' | 'de'>, string> = {
  en: 'The staff member answers: “{1}” Which bin does “{0}” go into?', uk: 'Працівник відповідає: «{1}» У який контейнер покласти «{0}»?', tr: 'Görevli şöyle cevap veriyor: “{1}” “{0}” hangi kutuya atılır?', ru: 'Сотрудник отвечает: «{1}» В какой контейнер выбросить «{0}»?', ar: 'يجيب الموظف: «{1}» في أي حاوية يوضع «{0}»؟', fa: 'کارمند پاسخ می‌دهد: «{1}» «{0}» در کدام سطل می‌رود؟',
};
const fill = (tpl: string, ...v: string[]) => tpl.replace(/\{(\d)\}/g, (_, i) => v[+i]);

/** A quiz or situation question in the interface language. Chinese text that is not a known template goes through tz(). */
export function tzPrompt(prompt: string, lang: Lang): string {
  if (lang === 'zh') return prompt;
  const l = lang === 'de' ? 'en' : lang;
  let m = prompt.match(/^“(.+)”(用德语怎么说|的德语是)？$/);
  if (m) return fill((m[2] === '的德语是' ? WHAT_IS : HOW_TO_SAY)[l], tz(m[1], lang));
  m = prompt.match(/^想问“(.+)放哪里？”，应该说：$/);
  if (m) return fill(ASK_WHERE[l], tz(m[1], lang));
  m = prompt.match(/^工作人员回答：“(.+?)” (.+)应该放进哪个桶？$/);
  if (m) return fill(WHICH_BIN[l], tz(m[2], lang), m[1]);
  return tz(prompt, lang);
}
