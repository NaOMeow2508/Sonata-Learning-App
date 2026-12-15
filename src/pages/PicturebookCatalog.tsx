import {ArrowRight,BookOpen,Clock3} from 'lucide-react';
import {picturebookSeasons} from '../data/picturebookCatalog';
import {featureSub,featureTitle} from '../data/homeFeatures';
import {getRoute} from '../services/learningProgress';
import {copy as c} from '../data/content';
import type {PageProps} from '../types';
import './PicturebookCatalog.css';
export default function PicturebookCatalog({go,pick,t}:PageProps){
  const choose=c('选择一段新的故事。','Wähle eine neue Geschichte.',{en:'Choose a new story.',uk:'Оберіть нову історію.',tr:'Yeni bir hikâye seç.',ru:'Выберите новую историю.',ar:'اختر قصة جديدة.',fa:'یک داستان تازه انتخاب کن.'});
  const season=picturebookSeasons.find(value=>getRoute(location.hash)===value.route) ?? picturebookSeasons[0];
  return <section className="pb-catalog" aria-label={t(c('绘本剧集目录','Bilderbuchfolgen',{en:'Picturebook episodes',uk:'Епізоди книжки',tr:'Resimli kitap bölümleri',ru:'Серии книжки',ar:'حلقات الكتاب المصوّر',fa:'قسمت‌های کتاب تصویری'}))}>
    <div className="page-heading">
      <span className="eyebrow">SONATA · {pick?t(choose):t(c('绘本阅读','Bilderbuchzeit',{en:'Picturebook time',uk:'Час книжки',tr:'Resimli kitap zamanı',ru:'Время книжки',ar:'وقت الكتاب المصوّر',fa:'زمان کتاب تصویری'}))}</span>
      <h1>{pick?t(featureTitle[pick]):t(choose)}</h1>
      <p>{pick?t(featureSub[pick]):t(c('和 Sonata 一起，在生活中发现小小的冒险。','Entdecke mit Sonata kleine Abenteuer im Alltag.',{en:'Discover little adventures in everyday life with Sonata.',uk:'Відкривайте маленькі пригоди в повсякденні разом із Sonata.',tr:'Sonata ile günlük hayatta küçük maceralar keşfedin.',ru:'Открывайте маленькие приключения в повседневной жизни вместе с Sonata.',ar:'اكتشفوا مغامرات صغيرة في الحياة اليومية مع سوناتا.',fa:'با سوناتا ماجراجویی‌های کوچک زندگی روزمره را کشف کنید.'}))}</p>
    </div>
    <div className="pb-season-heading"><img src={season.cover} alt={t(season.title)}/><div><span>{t(c('一起发现生活里的小世界','Gemeinsam den Alltag entdecken',{en:'Discover everyday life together',uk:'Разом відкривайте світ повсякденності',tr:'Günlük hayatı birlikte keşfedin',ru:'Вместе открывайте повседневную жизнь',ar:'اكتشفوا الحياة اليومية معًا',fa:'با هم زندگی روزمره را کشف کنید'}))}</span><h2>{t(season.title)}</h2></div></div>
    {season.episodes.length===0&&<div className="pb-season-empty"><BookOpen size={40}/><h2>{t(c('选集即将更新','Neue Folgen folgen bald',{en:'New episodes coming soon',uk:'Нові епізоди незабаром',tr:'Yeni bölümler yakında',ru:'Новые серии скоро',ar:'حلقات جديدة قريبًا',fa:'قسمت‌های تازه به‌زودی'}))}</h2><p>{t(c('这一季的故事正在准备中。','Die Geschichten dieser Staffel werden vorbereitet.',{en:'The stories of this season are being prepared.',uk:'Історії цього сезону готуються.',tr:'Bu sezonun hikâyeleri hazırlanıyor.',ru:'Истории этого сезона готовятся.',ar:'قصص هذا الموسم قيد الإعداد.',fa:'داستان‌های این فصل در حال آماده‌سازی‌اند.'}))}</p></div>}
    <div className="pb-episode-list">{season.episodes.map((episode,index)=><button
      key={episode.id}
      className="pb-episode"
      disabled={!episode.route}
      onClick={()=>{if(episode.route)go(pick??episode.route);}}
    >
      {episode.route?<img className="pb-episode-cover" src="/picturebook/s01e01-sc01/S01E01_SC01_p01.png" alt={t(c('Sonata 在秋日公园','Sonata im herbstlichen Park',{en:'Sonata in the autumn park',uk:'Sonata в осінньому парку',tr:'Sonata sonbahar parkında',ru:'Sonata в осеннем парке',ar:'سوناتا في الحديقة الخريفية',fa:'سوناتا در پارک پاییزی'}))}/>:<span className="pb-episode-icon"><BookOpen size={32}/></span>}
      <span className="pb-episode-copy">
        <small>{index<5?t(c(`第 ${index+1} 集`,`FOLGE 0${index+1}`,{en:`Episode ${index+1}`,uk:`Епізод ${index+1}`,tr:`${index+1}. bölüm`,ru:`Серия ${index+1}`,ar:`الحلقة ${index+1}`,fa:`قسمت ${index+1}`})):t(c('特别篇','SONDERFOLGE',{en:'Special episode',uk:'Спецвипуск',tr:'Özel bölüm',ru:'Спецвыпуск',ar:'حلقة خاصة',fa:'قسمت ویژه'}))}</small>
        <strong>{t(episode.title)}</strong>
        <span className={episode.synopsis?'pb-episode-synopsis':undefined}>{t(pick&&episode.route?featureSub[pick]:episode.synopsis??(episode.route?c('进入互动绘本 · 德语对白与中文字幕','Interaktives Bilderbuch · Deutsche Dialoge und chinesische Untertitel',{en:'Interactive picturebook · German dialogue and subtitles',uk:'Інтерактивна книжка · німецькі діалоги та субтитри',tr:'Etkileşimli resimli kitap · Almanca diyaloglar ve altyazılar',ru:'Интерактивная книжка · немецкие диалоги и субтитры',ar:'كتاب مصوّر تفاعلي · حوار بالألمانية وترجمة',fa:'کتاب تصویری تعاملی · گفتگوی آلمانی و زیرنویس'}):c('即将推出','Demnächst verfügbar',{en:'Coming soon',uk:'Незабаром',tr:'Yakında',ru:'Скоро',ar:'قريبًا',fa:'به‌زودی'})))}</span>
      </span>
      {episode.route?<ArrowRight size={21}/>:<Clock3 size={19} aria-hidden="true"/>}
    </button>)}</div>
  </section>;
}
