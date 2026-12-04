// Central language registry and text resolution.
// Interface, teaching and picturebook text all use Copy objects; the selected language is resolved here.

// Ready languages only. Languages planned for later (Dari, Pashto, Polish, Romanian, Kurdish, Vietnamese) are not listed.
export const languageCodes = ['zh', 'de', 'en', 'uk', 'tr', 'ru', 'ar', 'fa'] as const;

export type Lang = (typeof languageCodes)[number];

export type LanguageInfo = {
  code: Lang;
  name: string;
  htmlLang: string;
  dir: 'ltr' | 'rtl';
};

export const languages: readonly LanguageInfo[] = [
  {code: 'zh', name: '中文', htmlLang: 'zh-CN', dir: 'ltr'},
  {code: 'de', name: 'Deutsch', htmlLang: 'de', dir: 'ltr'},
  {code: 'en', name: 'English', htmlLang: 'en', dir: 'ltr'},
  {code: 'uk', name: 'Українська', htmlLang: 'uk', dir: 'ltr'},
  {code: 'tr', name: 'Türkçe', htmlLang: 'tr', dir: 'ltr'},
  {code: 'ru', name: 'Русский', htmlLang: 'ru', dir: 'ltr'},
  {code: 'ar', name: 'العربية', htmlLang: 'ar', dir: 'rtl'},
  {code: 'fa', name: 'فارسی', htmlLang: 'fa', dir: 'rtl'},
];

export function isLang(value: unknown): value is Lang {
  return typeof value === 'string' && (languageCodes as readonly string[]).includes(value);
}

export function languageInfo(lang: Lang): LanguageInfo {
  return languages.find(l => l.code === lang) as LanguageInfo;
}

// zh and de are required so every existing copy() call keeps working; other languages are optional.
export type Copy = Partial<Record<Lang, string>> & {zh: string; de: string};

// Every text added through copy() must carry all six added languages (en, uk, tr, ru, ar, fa), so missing translations fail the type check.
export type ExtraTranslations = Record<Exclude<Lang, 'zh' | 'de'>, string>;

export function copy(zh: string, de: string, extra: ExtraTranslations): Copy {
  return {...extra, zh, de};
}

// Fallback order for a missing translation: selected language, then English, German, Chinese.
export const fallbackOrder = (lang: Lang): Lang[] => [...new Set<Lang>([lang, 'en', 'de', 'zh'])];

export function resolveText(text: Partial<Record<Lang, string>>, lang: Lang): string {
  for (const code of fallbackOrder(lang)) {
    const value = text[code];
    if (typeof value === 'string' && value.trim() !== '') return value;
  }
  return '';
}

// True when the selected language has its own translation (used to flag fallback text in development).
export function hasTranslation(text: Partial<Record<Lang, string>>, lang: Lang): boolean {
  const value = text[lang];
  return typeof value === 'string' && value.trim() !== '';
}
