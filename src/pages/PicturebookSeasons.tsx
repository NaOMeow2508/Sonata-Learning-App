import {ArrowRight} from 'lucide-react';
import {picturebookSeasons} from '../data/picturebookCatalog';
import {featureSub,featureTitle} from '../data/homeFeatures';
import {copy as c} from '../data/content';
import type {PageProps} from '../types';
import './PicturebookCatalog.css';
export default function PicturebookSeasons({go,pick,t}:PageProps){
  const choose=c('选择一个小世界','Wähle eine neue Welt',{en:'Choose a little world',uk:'Оберіть маленький світ',tr:'Küçük bir dünya seç',ru:'Выберите маленький мир',ar:'اختر عالمًا صغيرًا',fa:'یک دنیای کوچک را انتخاب کن'});
  return <section className="pb-catalog" aria-label={t(c('绘本季目录','Bilderbuchstaffeln',{en:'Picturebook seasons',uk:'Сезони книжок',tr:'Resimli kitap sezonları',ru:'Сезоны книжек',ar:'مواسم الكتب المصوّرة',fa:'فصل‌های کتاب تصویری'}))}>
    <div className="page-heading"><span className="eyebrow">SONATA · {pick?t(choose):t(c('绘本阅读','Bilderbuchzeit',{en:'Picturebook time',uk:'Час книжки',tr:'Resimli kitap zamanı',ru:'Время книжки',ar:'وقت الكتاب المصوّر',fa:'زمان کتاب تصویری'}))}</span><h1>{pick?t(featureTitle[pick]):t(choose)}</h1><p>{pick?t(featureSub[pick]):t(c('四季故事，和 Sonata 一起探索。','Vier Staffeln voller Geschichten mit Sonata.',{en:'Four seasons of stories to explore with Sonata.',uk:'Чотири сезони історій, які можна дослідити разом із Sonata.',tr:'Sonata ile keşfedeceğiniz dört sezonluk hikâye.',ru:'Четыре сезона историй, которые можно исследовать с Sonata.',ar:'أربعة مواسم من القصص نستكشفها مع سوناتا.',fa:'چهار فصل داستان که با سوناتا کشف می‌کنی.'}))}</p></div>
    <div className="pb-season-list pb-season-integrated">{picturebookSeasons.map(season=><button className="pb-season-card" key={season.id} onClick={()=>go(season.route,pick??undefined)}>
      <span className="pb-season-art"><img className="pb-season-frost" src={season.cover} alt="" aria-hidden="true"/><span className="pb-season-glass" aria-hidden="true"/><img className="pb-season-foreground" src={season.cover} alt=""/></span>
      <span className="pb-season-caption"><strong>{t(season.title)}</strong><span className="pb-season-description">{t(season.description)}</span><span className="pb-season-action"><span>{t(c('查看选集','Folgen ansehen',{en:'View episodes',uk:'Переглянути епізоди',tr:'Bölümleri gör',ru:'Смотреть серии',ar:'عرض الحلقات',fa:'دیدن قسمت‌ها'}))}</span><span className="pb-season-arrow" aria-hidden="true"><ArrowRight size={25}/></span></span></span>
    </button>)}</div>
  </section>;
}
