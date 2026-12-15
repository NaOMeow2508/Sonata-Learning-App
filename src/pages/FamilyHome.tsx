import {ArrowRight,Check,Leaf} from 'lucide-react';
import {featureSub,featureTitle} from '../data/homeFeatures';
import {copy as c} from '../data/content';
import type {PageProps} from '../types';
import './FamilyHome.css';
export default function FamilyHome({p,go,t}:PageProps){
  return <div className="family-home">
    <div className="home-welcome"><h1>{t(c('今天，和 Sonata 一起发现','Heute mit Sonata die Welt entdecken',{en:'Discover the world with Sonata today',uk:'Сьогодні відкриваємо світ разом із Sonata',tr:'Bugün Sonata ile dünyayı keşfedin',ru:'Сегодня открываем мир вместе с Sonata',ar:'اكتشفوا العالم مع سوناتا اليوم',fa:'امروز با سوناتا دنیا را کشف کنید'}))}</h1><p>{t(c('一部手机，两条学习小路','Ein Handy, zwei kleine Lernwege',{en:'One phone, two little learning paths',uk:'Один телефон, два маленькі шляхи навчання',tr:'Bir telefon, iki küçük öğrenme yolu',ru:'Один телефон, два маленьких пути обучения',ar:'هاتف واحد، ومساران صغيران للتعلّم',fa:'یک گوشی، دو مسیر کوچک یادگیری'}))}</p><span aria-hidden="true">✦</span></div>
    <section className="home-story-card">
      <div className="home-story-art"><img src="/branding/home-picturebook-background.png?v=a00b7cac457c" alt={t(c('Sonata 绘本世界','Sonatas Bilderbuchwelt',{en:"Sonata's picturebook world",uk:'Світ книжки Sonata',tr:"Sonata'nın resimli kitap dünyası",ru:'Мир книжки Sonata',ar:'عالم كتاب سوناتا المصوّر',fa:'دنیای کتاب تصویری سوناتا'}))}/></div>
      <div className="home-story-content"><h2>{t(c('和 Sonata 一起冒险','Mit Sonata auf Entdeckungsreise',{en:'Adventure with Sonata',uk:'Пригода з Sonata',tr:'Sonata ile macera',ru:'Приключение с Sonata',ar:'مغامرة مع سوناتا',fa:'ماجراجویی با سوناتا'}))}</h2><button className="home-read-button" onClick={()=>go('picturebooks')}>{t(c('开始绘本阅读','Zum Bilderbuch',{en:'Start reading the picturebook',uk:'Почати читати книжку',tr:'Resimli kitabı okumaya başla',ru:'Начать читать книжку',ar:'ابدأ قراءة الكتاب المصوّر',fa:'شروع خواندن کتاب تصویری'}))}<ArrowRight size={28}/></button></div>
    </section>
    <div className="home-features">
      <button className="home-feature home-child" onClick={()=>go('picturebooks','map')}><img className="home-cat" src="/branding/home-icon-adventure.png" alt="" aria-hidden="true"/><span className="home-feature-copy"><strong>{t(featureTitle.map)}</strong><span>{t(featureSub.map)}</span>{p.child.completed&&<small><Check size={16}/>{t(c('首章已完成','Erstes Kapitel geschafft',{en:'First chapter done',uk:'Перший розділ пройдено',tr:'İlk bölüm tamamlandı',ru:'Первая глава пройдена',ar:'تم إنهاء الفصل الأول',fa:'فصل اول تمام شد'}))}</small>}</span><ArrowRight className="home-feature-arrow" size={28}/></button>
      <button className="home-feature home-mother" onClick={()=>go('picturebooks','mother')}><img className="home-cat" src="/branding/home-icon-mother.png" alt="" aria-hidden="true"/><span className="home-feature-copy"><strong>{t(featureTitle.mother)}</strong><span>{t(featureSub.mother)}</span>{p.adult.completed&&<small><Check size={16}/>{t(c('微课程已完成','Lektion geschafft',{en:'Lesson done',uk:'Міні-курс завершено',tr:'Ders tamamlandı',ru:'Мини-курс пройден',ar:'تم إنهاء الدرس',fa:'درس تمام شد'}))}</small>}</span><ArrowRight className="home-feature-arrow" size={28}/></button>
      <button className="home-feature home-together" onClick={()=>go('picturebooks','tasks')}><img className="home-cat" src="/branding/home-icon-together.png" alt="" aria-hidden="true"/><span className="home-feature-copy"><strong>{t(featureTitle.tasks)}</strong><span>{t(featureSub.tasks)}</span></span><ArrowRight className="home-feature-arrow" size={26}/></button>
    </div>
    <p className="home-gentle"><Leaf size={18}/>{t(c('每一小步都很珍贵。','Jeder kleine Schritt zählt.',{en:'Every small step counts.',uk:'Кожен маленький крок важливий.',tr:'Her küçük adım değerli.',ru:'Каждый маленький шаг важен.',ar:'كل خطوة صغيرة لها قيمة.',fa:'هر قدم کوچک ارزشمند است.'}))}</p>
  </div>;
}
