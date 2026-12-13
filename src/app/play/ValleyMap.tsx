import { useEffect, useEffectEvent, useRef } from 'react';
import type { Place } from './street';
import { Thing } from './Thing';

type Props = {
  places: Place[]; seen: ReadonlySet<string>; here: number; ended: boolean;
  onGo: (place: number) => void; onClose: () => void; onReplay: () => void; onForget: () => void;
};

/** The whole street at a glance. Pick a place and the traveller runs there. */
export function ValleyMap({ places, seen, here, ended, onGo, onClose, onReplay, onForget }: Props) {
  const box = useRef<HTMLElement>(null);
  const stops = () => [...(box.current?.querySelectorAll<HTMLButtonElement>('.stop') ?? [])];
  const focusHere = useEffectEvent(() => stops()[here]?.focus({ preventScroll: true }));
  useEffect(() => focusHere(), []);

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape') { onClose(); return; }
    const digit = Number(e.key);
    if (digit >= 1 && digit <= places.length) { onGo(digit - 1); return; }
    const all = stops(), now = all.findIndex(b => b === document.activeElement);
    if (e.code === 'KeyE') { if (!e.repeat) all[now]?.click(); return; }
    const side = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[e.code], down = { ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1 }[e.code];
    if (!side && !down) return;
    e.preventDefault();
    if (now < 0) { all[here]?.focus(); return; }
    if (side) { all[(now + side + all.length) % all.length].focus(); return; }
    // Up and down: the closest stop in the next row, however the map has wrapped
    const from = all[now].getBoundingClientRect();
    const rest = all.map(b => ({ b, r: b.getBoundingClientRect() })).map(({ b, r }) => ({ b, dy: (r.top - from.top) * down!, dx: Math.abs(r.left - from.left) })).filter(s => s.dy > from.height * 0.6);
    const row = Math.min(...rest.map(s => s.dy)) + from.height * 0.6;
    rest.filter(s => s.dy < row).sort((a, b) => a.dx - b.dx)[0]?.b.focus();
  });
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey(e);
    addEventListener('keydown', listen);
    return () => removeEventListener('keydown', listen);
  }, []);

  return (
    <section className="map" ref={box} role="dialog" aria-labelledby="map-title">
      <button type="button" className="close" onClick={onClose} aria-label="Close the map">×</button>
      <h2 id="map-title">Map of the valley</h2>
      <ol>
        {places.map((p, i) => {
          const items = p.items ?? [], found = items.filter(it => seen.has(it.id)).length;
          return (
            <li key={p.id}>
              <button type="button" className="stop" onClick={() => onGo(i)} aria-current={i === here ? 'location' : undefined}>
                {i === here && <span className="me"><span className="sr">You are here. </span></span>}
                <Thing name={p.icon} />
                <span className="where">{p.title}</span>
                {items.length > 0 && <span className="count">{found} of {items.length}<span className="sr"> found</span></span>}
              </button>
            </li>
          );
        })}
      </ol>
      {seen.size > 0 && (
        <p className="foot">
          {ended && <button type="button" onClick={onReplay}>See the ending again</button>}
          <button type="button" onClick={onForget}>Start over</button>
        </p>
      )}
    </section>
  );
}
