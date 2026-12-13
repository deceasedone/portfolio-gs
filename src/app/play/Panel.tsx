import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useEffectEvent, useRef } from 'react';
import { Sketch } from '@/components/Sketch';
import { PageView } from './Pages';
import type { Item, Place } from './street';
import { Thing } from './Thing';

const COLUMNS = 3;
const STEP: Record<string, [across: number, down: number]> = {
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1],
};

type Props = { place: Place; pick: number | null; last: number; seen: ReadonlySet<string>; onPick: (item: number | null) => void; onClose: () => void; onWalk: () => void };

/** A place seen up close: something to read, or a shelf of objects to pick from. While it is open it answers the keys, not the street. */
export function Panel({ place, pick, last, seen, onPick, onClose, onWalk }: Props) {
  const box = useRef<HTMLElement>(null), items = place.items ?? [], item = pick === null ? null : items[pick];
  const goods = () => [...(box.current?.querySelectorAll<HTMLButtonElement>('button.goods') ?? [])];
  const step = (by: number) => onPick(((pick ?? 0) + by + items.length) % items.length);

  // Focus follows what is shown: the object last looked at on the shelf, or the panel itself
  useEffect(() => {
    const target = pick === null ? box.current?.querySelectorAll<HTMLButtonElement>('button.goods')[last] : box.current;
    (target ?? box.current)?.focus({ preventScroll: true });
    box.current?.scrollTo(0, 0);
  }, [place.id, pick, last]);

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape') { if (item) onPick(null); else onClose(); return; }
    if (e.code === 'KeyE') {
      if (e.repeat) return;
      if (item) onPick(null); else if (!items.length) onClose(); else goods().find(b => b === document.activeElement)?.click();
      return;
    }
    const move = STEP[e.code];
    if (!move) return;
    if (item) { if (move[0] && !e.repeat && items.length > 1) step(move[0]); return; } // up and down scroll
    if (!items.length) { if (move[0]) onWalk(); return; }                              // nothing to choose: left and right walk on
    e.preventDefault();
    const all = goods(), now = all.findIndex(b => b === document.activeElement), next = now < 0 ? last : now + move[0] + move[1] * COLUMNS;
    all[next]?.focus();
  });
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey(e);
    addEventListener('keydown', listen);
    return () => removeEventListener('keydown', listen);
  }, []);

  return (
    <section className="panel" data-art={place.art} ref={box} role="dialog" aria-labelledby="panel-title" tabIndex={-1}>
      <button type="button" className="close" onClick={onClose} aria-label={`Leave ${place.title}`}>×</button>
      {item ? (
        <>
          <Picked item={item} index={pick ?? 0} />
          <p className="steps">
            <button type="button" onClick={() => onPick(null)}>{place.art === 'garden' ? 'All lanterns' : 'Put it back'}</button>
            {items.length > 1 && <button type="button" onClick={() => step(1)}>Next →</button>}
          </p>
        </>
      ) : (
        <>
          <div className="intro"><h2 id="panel-title">{place.title}</h2><p>{place.invite}</p></div>
          {place.page && <PageView page={place.page} />}
          {items.length > 0 && (
            <ul className="shelf">
              {items.map((it, i) => (
                <li key={it.id}>
                  <button type="button" className="goods" data-seen={seen.has(it.id) || undefined} onClick={() => onPick(i)}>
                    {it.thing ? <Thing name={it.thing} /> : it.image && <span className="thumb"><Image src={it.image} alt="" fill sizes="140px" /></span>}
                    <span className="name">{it.title}{seen.has(it.id) && <span className="sr"> (seen)</span>}</span>
                  </button>
                </li>
              ))}
              {Array.from({ length: (COLUMNS - (items.length % COLUMNS)) % COLUMNS }, (_, i) => <li key={i} className="spare" aria-hidden="true"><span className="goods"><span /><span className="name" /></span></li>)}
            </ul>
          )}
          {place.all && <p className="all"><Link href={place.all.href}>{place.all.label}</Link></p>}
        </>
      )}
    </section>
  );
}

function Picked({ item, index }: { item: Item; index: number }) {
  const { title, note, thing, desc, stack, image, links, tools } = item;
  return (
    <>
      {!tools && <div className="shot">{image ? <Image key={image} src={image} alt={desc ? `Screenshot of ${title}` : title} fill sizes="460px" /> : <Sketch i={index} />}</div>}
      <div className="words">
        <div className="head">{thing && <Thing name={thing} />}<div><p className="note">{note}</p><h2 id="panel-title">{title}</h2></div></div>
        {desc && <p>{desc}</p>}
        {tools && <dl>{tools.map(t => <div key={t.name}><dt>{t.name}</dt><dd>{t.where}</dd></div>)}</dl>}
        {stack && <ul className="stack" aria-label="Built with">{stack.map(s => <li key={s}>{s}</li>)}</ul>}
        {(links?.live || links?.source) && (
          <p className="links">
            {links.live && <a className="main" href={links.live} target="_blank" rel="noreferrer">Live site</a>}
            {links.source && <a href={links.source} target="_blank" rel="noreferrer">Source</a>}
          </p>
        )}
      </div>
    </>
  );
}
