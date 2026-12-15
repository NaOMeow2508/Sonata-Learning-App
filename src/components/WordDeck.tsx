import {useRef, useState} from 'react';
import type {KeyboardEvent, PointerEvent} from 'react';
import {Check, ChevronLeft, ChevronRight, Heart} from 'lucide-react';
import {L} from '../data/learnText';
import type {Source} from '../data/learning/types.ts';
import SpeakButton from './SpeakButton';
import type {PageProps} from '../types';

// What a card needs; the Teil 2 word entries and the mother's own words (Teil 3) both fit.
export type DeckEntry = {id: string; front: string; plural: string; zh: string; note: string; forms: string; example?: Source; scene: string};
// One card at a time: the speaker plays the word, a tap on the rest of the card turns it, a swipe (or the arrow keys / buttons) changes the word.
export default function WordDeck({list, t, rtl, isSaved, isLearned: learned, onSave, onSay}: {list: DeckEntry[]; t: PageProps['t']; rtl: boolean; isSaved?: (id: string) => boolean; isLearned: (id: string) => boolean; onSave?: (id: string) => void; onSay: (id: string) => void}) {
  // A round shows `ids`. At its end, words still not marked "learned" come back as the next round, until all are marked.
  const [ids, setIds] = useState(() => list.map((x) => x.id));
  const [again, setAgain] = useState(false);
  const [at, setAt] = useState(0);
  const [back, setBack] = useState(false);
  const from = useRef<{x: number; y: number} | null>(null);
  const swiped = useRef(false);
  const round = ids.flatMap((id) => list.find((x) => x.id === id) ?? []);
  const cards = round.length ? round : list;
  const i = Math.min(at, cards.length - 1);
  const e = cards[i];
  const ex = e.example;
  const done = learned(e.id);
  const open = list.filter((x) => !learned(x.id));
  const lastCard = i === cards.length - 1;
  const step = (d: number) => {
    const n = i + d;
    if (n >= 0 && n < cards.length) { setAt(n); setBack(false); return; }
    if (d > 0 && open.length) { setIds(open.map((x) => x.id)); setAgain(true); setAt(0); setBack(false); }
  };
  const down = (ev: PointerEvent) => { from.current = {x: ev.clientX, y: ev.clientY}; swiped.current = false; };
  const up = (ev: PointerEvent) => {
    const s = from.current;
    from.current = null;
    if (!s) return;
    const dx = ev.clientX - s.x, dy = ev.clientY - s.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { swiped.current = true; step((dx < 0) !== rtl ? 1 : -1); }
  };
  const tap = () => { if (swiped.current) { swiped.current = false; return; } setBack((b) => !b); };
  const key = (ev: KeyboardEvent) => {
    if (ev.target !== ev.currentTarget) return;
    if (ev.key === 'ArrowRight') step(rtl ? -1 : 1);
    else if (ev.key === 'ArrowLeft') step(rtl ? 1 : -1);
    else if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); setBack((b) => !b); }
  };
  const keep = { onClick: (ev: { stopPropagation(): void }) => ev.stopPropagation(), onPointerDown: (ev: { stopPropagation(): void }) => ev.stopPropagation(), onPointerUp: (ev: { stopPropagation(): void }) => ev.stopPropagation() };
  const Prev = rtl ? ChevronRight : ChevronLeft, Next = rtl ? ChevronLeft : ChevronRight;
  return <div className="deck">
    <small className="learn-note">{t(L.cardHint)}</small>
    {again && <small className="learn-note deck-round" role="status">{t(L.roundNote)}</small>}
    <article className={`deck-card ${done ? 'learned' : ''}`} tabIndex={0} aria-label={`${e.front} · ${i + 1} / ${cards.length}`} onPointerDown={down} onPointerUp={up} onPointerCancel={() => { from.current = null; }} onClick={tap} onKeyDown={key}>
      <div className="deck-face" key={`${e.id}-${back}`}>
        {done && <span className="deck-badge" role="status"><Check size={14}/>{t(L.canSayDone)}</span>}
        {!back ? <p className="flip-de" lang="de">{e.front}{e.plural && <small> – {e.plural}</small>}</p> : <>
          <p className="flip-zh">{e.zh}</p>
          {e.note && <p className="flip-meta">{e.note}</p>}
          {e.forms && <p className="flip-meta">{t(L.forms)}: <span lang="de">{e.forms}</span></p>}
          {ex && <p className="flip-example"><b>{t(ex.text.split(/\s+/).length < 3 ? L.fragment : L.example)}</b> <span lang="de">{ex.text}</span><br/><small>{ex.zh} · {e.scene}</small></p>}
        </>}
        <div className="flip-row deck-tools" {...keep}>
          <SpeakButton text={e.front} lang="de" label={t(L.listen)}/>
          {back && <>
            {isSaved && onSave && <button className="quiet-button" aria-pressed={isSaved(e.id)} onClick={() => onSave(e.id)}><Heart size={16} fill={isSaved(e.id) ? 'currentColor' : 'none'}/>{t(isSaved(e.id) ? L.saved : L.save)}</button>}
            <button className="quiet-button say-button" aria-pressed={done} onClick={() => onSay(e.id)}><Check size={16}/>{t(done ? L.canSayDone : L.canSay)}</button>
          </>}
        </div>
      </div>
    </article>
    <div className="deck-nav"><button className="quiet-button" disabled={i === 0} onClick={() => step(-1)}><Prev size={18}/>{t(L.cardPrev)}</button><span className="learn-count"><bdi dir="ltr">{i + 1} / {cards.length}</bdi></span><button className="quiet-button" disabled={lastCard && !open.length} onClick={() => step(1)}>{t(lastCard && open.length ? L.nextRound : L.cardNext)}<Next size={18}/></button></div>
  </div>;
}
