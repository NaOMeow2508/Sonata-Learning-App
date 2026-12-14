import type {Copy} from '../../i18n/index.ts';
// Keys are the original Chinese UI strings (kept stable for existing code paths).
// zh and de are the original texts; other languages are AI-generated drafts pending human review.
export const picturebookText:Record<string,Copy> = {
  "正在播放德语对白…": {
    zh: "正在播放德语对白…",
    de: "Deutscher Dialog wird abgespielt …",
    en: "Playing German dialogue…", uk: "Відтворюється німецький діалог…", tr: "Almanca diyalog çalınıyor…", ru: "Воспроизводится немецкий диалог…", ar: "جارٍ تشغيل الحوار بالألمانية…", fa: "گفتگوی آلمانی در حال پخش است…"
  },
  "点击闪光或气泡，听听角色说什么。": {
    zh: "点击闪光或气泡，听听角色说什么。",
    de: "Tippe auf ein Funkeln oder eine Sprechblase und höre zu.",
    en: "Tap a sparkle or bubble to hear what the character says.", uk: "Торкніться іскорки або бульбашки, щоб почути, що каже персонаж.", tr: "Karakterin ne söylediğini duymak için bir parıltıya veya baloncuğa dokun.", ru: "Нажмите на искорку или облачко, чтобы услышать, что говорит персонаж.", ar: "اضغط على الوميض أو الفقاعة لتسمع ما تقوله الشخصية.", fa: "برای شنیدن حرف شخصیت، روی درخشش یا حباب بزن."
  },
  "音频加载失败，请刷新后再点一次。": {
    zh: "音频加载失败，请刷新后再点一次。",
    de: "Die Audiodatei konnte nicht geladen werden. Lade die Seite neu und tippe erneut.",
    en: "The audio could not be loaded. Refresh the page and tap again.", uk: "Не вдалося завантажити аудіо. Оновіть сторінку і натисніть ще раз.", tr: "Ses yüklenemedi. Sayfayı yenileyip tekrar dokun.", ru: "Не удалось загрузить аудио. Обновите страницу и нажмите ещё раз.", ar: "تعذّر تحميل الصوت. أعيدي تحميل الصفحة ثم اضغطي مرة أخرى.", fa: "فایل صوتی بارگذاری نشد. صفحه را تازه کن و دوباره لمس کن."
  },
  "本机暂无可用的德语语音，请阅读字幕。": {
    zh: "本机暂无可用的德语语音，请阅读字幕。",
    de: "Auf diesem Gerät ist keine deutsche Stimme verfügbar. Bitte lies die Untertitel.",
    en: "No German voice is available on this device. Please read the subtitles.", uk: "На цьому пристрої немає німецького голосу. Будь ласка, читайте субтитри.", tr: "Bu cihazda kullanılabilir bir Almanca ses yok. Lütfen altyazıları okuyun.", ru: "На этом устройстве нет немецкого голоса. Пожалуйста, читайте субтитры.", ar: "لا يتوفر صوت ألماني على هذا الجهاز. يُرجى قراءة الترجمة المكتوبة.", fa: "صدای آلمانی روی این دستگاه موجود نیست. لطفاً زیرنویس را بخوانید."
  },
  "本机无法播放音效，请观察画面。": {
    zh: "本机无法播放音效，请观察画面。",
    de: "Dieses Gerät kann den Soundeffekt nicht abspielen. Schau dir das Bild an.",
    en: "This device cannot play the sound effect. Please look at the picture.", uk: "Цей пристрій не може відтворити звуковий ефект. Подивіться на картинку.", tr: "Bu cihaz ses efektini çalamıyor. Lütfen resme bakın.", ru: "Это устройство не может воспроизвести звуковой эффект. Посмотрите на картинку.", ar: "لا يستطيع هذا الجهاز تشغيل المؤثر الصوتي. يُرجى النظر إلى الصورة.", fa: "این دستگاه نمی‌تواند افکت صوتی را پخش کند. به تصویر نگاه کن."
  },
  "音效加载失败，请重新点击。": {
    zh: "音效加载失败，请重新点击。",
    de: "Der Soundeffekt konnte nicht geladen werden. Bitte tippe erneut.",
    en: "The sound effect could not be loaded. Please tap again.", uk: "Не вдалося завантажити звуковий ефект. Натисніть ще раз.", tr: "Ses efekti yüklenemedi. Lütfen tekrar dokun.", ru: "Не удалось загрузить звуковой эффект. Нажмите ещё раз.", ar: "تعذّر تحميل المؤثر الصوتي. يُرجى الضغط مرة أخرى.", fa: "افکت صوتی بارگذاری نشد. دوباره لمس کن."
  },
  "音频加载失败，请重新点击。": {
    zh: "音频加载失败，请重新点击。",
    de: "Die Audiodatei konnte nicht geladen werden. Bitte tippe erneut.",
    en: "The audio could not be loaded. Please tap again.", uk: "Не вдалося завантажити аудіо. Натисніть ще раз.", tr: "Ses yüklenemedi. Lütfen tekrar dokun.", ru: "Не удалось загрузить аудио. Нажмите ещё раз.", ar: "تعذّر تحميل الصوت. يُرجى الضغط مرة أخرى.", fa: "فایل صوتی بارگذاری نشد. دوباره لمس کن."
  },
  "播放失败，请重新点击。": {
    zh: "播放失败，请重新点击。",
    de: "Die Wiedergabe ist fehlgeschlagen. Bitte tippe erneut.",
    en: "Playback failed. Please tap again.", uk: "Не вдалося відтворити. Натисніть ще раз.", tr: "Oynatma başarısız. Lütfen tekrar dokun.", ru: "Не удалось воспроизвести. Нажмите ещё раз.", ar: "فشل التشغيل. يُرجى الضغط مرة أخرى.", fa: "پخش انجام نشد. دوباره لمس کن."
  },
  "Sonata 的初次相遇": {
    zh: "Sonata 的初次相遇",
    de: "Die erste Begegnung mit Sonata",
    en: "Sonata's first meeting", uk: "Перша зустріч із Sonata", tr: "Sonata ile ilk karşılaşma", ru: "Первая встреча с Sonata", ar: "اللقاء الأول مع سوناتا", fa: "اولین دیدار با سوناتا"
  },
  "家长字幕设置": {
    zh: "家长字幕设置",
    de: "Untertitel für Eltern",
    en: "Subtitle settings for parents", uk: "Налаштування субтитрів для батьків", tr: "Ebeveynler için altyazı ayarları", ru: "Настройки субтитров для родителей", ar: "إعدادات الترجمة للوالدين", fa: "تنظیمات زیرنویس برای والدین"
  },
  "显示字幕": {
    zh: "显示字幕",
    de: "Untertitel einblenden",
    en: "Show subtitles", uk: "Показати субтитри", tr: "Altyazıları göster", ru: "Показать субтитры", ar: "إظهار الترجمة", fa: "نمایش زیرنویس"
  },
  "隐藏字幕": {
    zh: "隐藏字幕",
    de: "Untertitel ausblenden",
    en: "Hide subtitles", uk: "Приховати субтитри", tr: "Altyazıları gizle", ru: "Скрыть субтитры", ar: "إخفاء الترجمة", fa: "پنهان کردن زیرنویس"
  },
  "显示或隐藏中文翻译": {
    zh: "显示或隐藏中文翻译",
    de: "Chinesische Übersetzung ein- oder ausblenden",
    en: "Show or hide the translation", uk: "Показати або приховати переклад", tr: "Çeviriyi göster veya gizle", ru: "Показать или скрыть перевод", ar: "إظهار الترجمة أو إخفاؤها", fa: "نمایش یا پنهان کردن ترجمه"
  },
  "浏览器无法保存绘本进度，本次仍可阅读。": {
    zh: "浏览器无法保存绘本进度，本次仍可阅读。",
    de: "Der Browser kann den Lesestand nicht speichern. Du kannst trotzdem weiterlesen.",
    en: "The browser cannot save picturebook progress. You can still read this time.", uk: "Браузер не може зберегти прогрес книжки. Ви все одно можете читати.", tr: "Tarayıcı resimli kitap ilerlemesini kaydedemiyor. Yine de okuyabilirsin.", ru: "Браузер не может сохранить прогресс книжки. Читать всё равно можно.", ar: "لا يستطيع المتصفح حفظ تقدّم الكتاب المصوّر. يمكنك القراءة مع ذلك.", fa: "مرورگر نمی‌تواند پیشرفت کتاب تصویری را ذخیره کند. با این حال می‌توانی بخوانی."
  },
  "横屏阅读提示": {
    zh: "横屏阅读提示",
    de: "Hinweis zum Querformat",
    en: "Landscape reading tip", uk: "Порада щодо горизонтального читання", tr: "Yatay okuma ipucu", ru: "Совет по чтению в альбомной ориентации", ar: "تلميح القراءة بالوضع الأفقي", fa: "راهنمای خواندن در حالت افقی"
  },
  "推荐横屏阅读，获得更好的画面效果。": {
    zh: "推荐横屏阅读，获得更好的画面效果。",
    de: "Im Querformat kannst du die Bilder besser sehen.",
    en: "Landscape mode shows the pictures better.", uk: "Горизонтальний режим краще показує картинки.", tr: "Yatay modda resimleri daha iyi görebilirsin.", ru: "В альбомной ориентации картинки видны лучше.", ar: "الوضع الأفقي يعرض الصور بشكل أفضل.", fa: "حالت افقی تصاویر را بهتر نشان می‌دهد."
  },
  "继续阅读": {
    zh: "继续阅读",
    de: "Weiterlesen",
    en: "Keep reading", uk: "Продовжити читання", tr: "Okumaya devam et", ru: "Продолжить чтение", ar: "متابعة القراءة", fa: "ادامه خواندن"
  },
  "我知道了": {
    zh: "我知道了",
    de: "Verstanden",
    en: "Got it", uk: "Зрозуміло", tr: "Anladım", ru: "Понятно", ar: "فهمت", fa: "متوجه شدم"
  },
  "家长字幕形式": {
    zh: "家长字幕形式",
    de: "Untertitel auswählen",
    en: "Subtitle style for parents", uk: "Формат субтитрів для батьків", tr: "Ebeveynler için altyazı biçimi", ru: "Формат субтитров для родителей", ar: "نمط الترجمة للوالدين", fa: "شیوهٔ زیرنویس برای والدین"
  },
  "请选择字幕形式": {
    zh: "请选择字幕形式",
    de: "Wähle die Untertitel aus",
    en: "Choose a subtitle style", uk: "Оберіть формат субтитрів", tr: "Bir altyazı biçimi seç", ru: "Выберите формат субтитров", ar: "اختر نمط الترجمة", fa: "یک شیوهٔ زیرنویس انتخاب کن"
  },
  "A · 中德对照，标记重点词汇": {
    zh: "A · 中德对照，标记重点词汇",
    de: "A · Deutsch mit hervorgehobene Wörtern",
    en: "A · German with translation, key words marked", uk: "A · Німецька з перекладом, ключові слова позначено", tr: "A · Almanca ve çeviri, önemli kelimeler işaretli", ru: "A · Немецкий с переводом, ключевые слова выделены", ar: "A · الألمانية مع الترجمة، والكلمات المهمة مُعلَّمة", fa: "A · آلمانی با ترجمه، واژه‌های کلیدی مشخص شده"
  },
  "B · 默认关闭字幕，点击显示": {
    zh: "B · 先看德语，点击显示中文",
    de: "B · Ohne Automatische Untertiteln, nur durch Antippen anzeigen.",
    en: "B · German first, translation shown on tap", uk: "B · Спочатку німецька, переклад — за натисканням", tr: "B · Önce Almanca, çeviri dokunarak gösterilir", ru: "B · Сначала немецкий, перевод — по нажатию", ar: "B · الألمانية أولاً، والترجمة تظهر عند الضغط", fa: "B · ابتدا آلمانی، ترجمه با لمس نمایش داده می‌شود"
  },
  "点击显示中文": {
    zh: "点击显示中文",
    de: "Tippen für Chinesisch",
    en: "Tap to show the translation", uk: "Натисніть, щоб показати переклад", tr: "Çeviriyi görmek için dokun", ru: "Нажмите, чтобы показать перевод", ar: "اضغط لإظهار الترجمة", fa: "برای نمایش ترجمه لمس کن"
  },
  "绘本翻页": {
    zh: "绘本翻页",
    de: "Im Bilderbuch blättern",
    en: "Turn the pages", uk: "Гортання сторінок", tr: "Sayfa çevirme", ru: "Листать страницы", ar: "تقليب الصفحات", fa: "ورق زدن صفحه‌ها"
  },
  "跳转到页码": {
    zh: "跳转到页码",
    de: "Zu Seite springen",
    en: "Go to page", uk: "Перейти до сторінки", tr: "Sayfaya git", ru: "Перейти на страницу", ar: "الانتقال إلى الصفحة", fa: "رفتن به صفحه"
  },
  "阅读进度": {
    zh: "阅读进度",
    de: "Lesefortschritt",
    en: "Reading progress", uk: "Прогрес читання", tr: "Okuma ilerlemesi", ru: "Прогресс чтения", ar: "تقدّم القراءة", fa: "پیشرفت خواندن"
  },
  "上一页": {
    zh: "上一页",
    de: "Vorherige Seite",
    en: "Previous page", uk: "Попередня сторінка", tr: "Önceki sayfa", ru: "Предыдущая страница", ar: "الصفحة السابقة", fa: "صفحهٔ قبلی"
  },
  "下一页": {
    zh: "下一页",
    de: "Nächste Seite",
    en: "Next page", uk: "Наступна сторінка", tr: "Sonraki sayfa", ru: "Следующая страница", ar: "الصفحة التالية", fa: "صفحهٔ بعدی"
  },
  "神秘声音": {
    zh: "神秘声音", de: "Geheimnisvolle Stimme",
    en: "Mysterious voice", uk: "Таємничий голос", tr: "Gizemli ses", ru: "Таинственный голос", ar: "صوت غامض", fa: "صدای اسرارآمیز"
  },
  "纸张": {
    zh: "纸张", de: "Papier",
    en: "Paper", uk: "Папір", tr: "Kâğıt", ru: "Бумага", ar: "الورقة", fa: "کاغذ"
  },
  "果汁盒": {
    zh: "果汁盒", de: "Saftpackung",
    en: "Juice carton", uk: "Пакет від соку", tr: "Meyve suyu kutusu", ru: "Пакет из-под сока", ar: "علبة العصير", fa: "بسته آب‌میوه"
  },
  "香蕉皮": {
    zh: "香蕉皮", de: "Bananenschale",
    en: "Banana peel", uk: "Бананова шкірка", tr: "Muz kabuğu", ru: "Банановая кожура", ar: "قشر الموز", fa: "پوست موز"
  },
  "孩子": {
    zh: "林明",
    de: "Lin Ming",
    en: "Lin Ming", uk: "Лінь Мін", tr: "Lin Ming", ru: "Линь Мин", ar: "لين مينغ", fa: "لین مینگ"
  },
  "工作人员": {
    zh: "工作人员",
    de: "Parkmitarbeiter",
    en: "Park staff", uk: "Працівник парку", tr: "Park görevlisi", ru: "Сотрудник парка", ar: "موظف الحديقة", fa: "کارمند پارک"
  },
  "老人": {
    zh: "老人", de: "Älterer Mann",
    en: "Older man", uk: "Літній чоловік", tr: "Yaşlı adam", ru: "Пожилой мужчина", ar: "الرجل المسن", fa: "مرد سالخورده"
  },
  "陪护者": {
    zh: "陪护者", de: "Begleitperson",
    en: "Caregiver", uk: "Супроводжувач", tr: "Refakatçi", ru: "Сопровождающий", ar: "المرافق", fa: "همراه"
  },
  "垃圾桶": {
    zh: "垃圾桶",
    de: "Mülltonne",
    en: "Bin", uk: "Смітник", tr: "Çöp kutusu", ru: "Урна", ar: "حاوية القمامة", fa: "سطل زباله"
  },
  "调色盘": {
    zh: "调色盘", de: "Palette",
    en: "Palette", uk: "Палітра", tr: "Palet", ru: "Палитра", ar: "لوحة الألوان", fa: "پالت رنگ"
  },
  "落叶": {
    zh: "落叶",
    de: "Laub",
    en: "Fallen leaves", uk: "Опале листя", tr: "Düşen yapraklar", ru: "Опавшие листья", ar: "أوراق متساقطة", fa: "برگ‌های ریخته‌شده"
  },
  "SONATA": {
    zh: "SONATA",
    de: "Sonata",
    en: "SONATA", uk: "SONATA", tr: "SONATA", ru: "SONATA", ar: "SONATA", fa: "SONATA"
  },
  "Sonata": {
    zh: "Sonata",
    de: "Sonata",
    en: "Sonata", uk: "Sonata", tr: "Sonata", ru: "Sonata", ar: "سوناتا", fa: "سوناتا"
  },
  "播放音效": {
    zh: "播放音效",
    de: "Soundeffekt abspielen",
    en: "Play the sound effect", uk: "Відтворити звуковий ефект", tr: "Ses efektini çal", ru: "Воспроизвести звуковой эффект", ar: "تشغيل المؤثر الصوتي", fa: "پخش افکت صوتی"
  },
  "重播对白": {
    zh: "重播对白",
    de: "Dialog erneut abspielen",
    en: "Replay the dialogue", uk: "Повторити діалог", tr: "Diyaloğu tekrar çal", ru: "Повторить диалог", ar: "إعادة تشغيل الحوار", fa: "پخش دوباره گفتگو"
  },
  "播放对白气泡": {
    zh: "播放对白气泡",
    de: "Sprechblase zum Abspielen",
    en: "Play the speech bubble", uk: "Відтворити репліку", tr: "Konuşma balonunu çal", ru: "Воспроизвести реплику", ar: "تشغيل فقاعة الحوار", fa: "پخش حباب گفتگو"
  },
  "听音效": {
    zh: "听音效",
    de: "Sound anhören",
    en: "Listen to the sound", uk: "Слухати звук", tr: "Sesi dinle", ru: "Слушать звук", ar: "استمع إلى الصوت", fa: "به صدا گوش کن"
  },
  "重播": {
    zh: "重播",
    de: "Erneut anhören",
    en: "Replay", uk: "Повторити", tr: "Tekrar", ru: "Повторить", ar: "إعادة", fa: "پخش دوباره"
  }
};
