import {resolveText} from '../../i18n/index.ts';
import type {Lang} from '../../i18n/index.ts';
import {lineTranslations} from './lineTranslations.ts';
// Subtitle text for one dialogue line in the app language. Chinese comes from the published script; other languages from lineTranslations.
export function lineSubtitle(line:{zh:string;audioId:string}, lang:Lang):string {
  if (lang === 'zh') return line.zh;
  return resolveText({...lineTranslations[line.audioId], zh: line.zh}, lang);
}
