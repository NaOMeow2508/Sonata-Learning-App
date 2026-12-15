import {copy} from './content.ts';
import type {PickTarget} from '../services/learningProgress';
// Titles of the three home features; shared by the home cards and the season/episode pickers so the wording stays the same.
export const featureTitle: Record<PickTarget, ReturnType<typeof copy>> = {
  map: copy('儿童冒险', 'Abenteuer für Kinder', {en: "Children's adventure", uk: 'Дитяча пригода', tr: 'Çocuk macerası', ru: 'Детское приключение', ar: 'مغامرة الأطفال', fa: 'ماجراجویی کودکان'}),
  mother: copy('妈妈的学习时间', 'Lernzeit für Mama', {en: "Mama's study time", uk: 'Час навчання для мами', tr: 'Anne için öğrenme zamanı', ru: 'Время учёбы для мамы', ar: 'وقت التعلّم للأم', fa: 'وقت یادگیری برای مامان'}),
  tasks: copy('一起完成家庭小任务', 'Gemeinsam im Alltag ausprobieren', {en: 'Try a small family task together', uk: 'Разом виконайте маленьке сімейне завдання', tr: 'Birlikte küçük bir aile görevi deneyin', ru: 'Вместе выполните маленькое семейное задание', ar: 'جرّبوا مهمة عائلية صغيرة معًا', fa: 'با هم یک کار کوچک خانوادگی را امتحان کنید'}),
};

export const featureSub: Record<PickTarget, ReturnType<typeof copy>> = {
  map: copy('听故事，玩分类游戏', 'Geschichten hören und Sortieren spielen', {en: 'Listen to stories and play sorting games', uk: 'Слухайте історії та грайте в гру із сортування', tr: 'Hikâye dinleyin ve sıralama oyunu oynayın', ru: 'Слушайте истории и играйте в игру на сортировку', ar: 'استمعوا إلى القصص والعبوا لعبة الفرز', fa: 'داستان گوش دهید و بازی دسته‌بندی کنید'}),
  mother: copy('每天一点生活德语', 'Ein bisschen Deutsch für den Alltag', {en: 'A little everyday German each day', uk: 'Трохи німецької для щодня', tr: 'Her gün biraz günlük Almanca', ru: 'Немного немецкого для повседневной жизни', ar: 'القليل من الألمانية اليومية كل يوم', fa: 'کمی آلمانی روزمره، هر روز'}),
  tasks: copy('放下手机，一起试一试', 'Handy zur Seite und gemeinsam loslegen', {en: 'Put the phone down and try it together', uk: 'Відкладіть телефон і спробуйте разом', tr: 'Telefonu bırakın ve birlikte deneyin', ru: 'Отложите телефон и попробуйте вместе', ar: 'ضعوا الهاتف جانبًا وجرّبوا معًا', fa: 'گوشی را کنار بگذارید و با هم امتحان کنید'}),
};
