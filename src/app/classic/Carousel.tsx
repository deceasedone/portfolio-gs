'use client';

import Link from 'next/link';
import { Children, useEffect, useRef, useState, type ReactNode } from 'react';

type Props = {
  label: string;
  per: 2 | 3; // cards visible at once on a wide screen
  viewAll: { href: string; text: string };
  children: ReactNode;
};

export function Carousel({ label, per, viewAll, children }: Props) {
  const total = Children.count(children);
  const track = useRef<HTMLUListElement>(null);
  const [view, setView] = useState({ first: 1, last: Math.min(per, total), start: true, end: total <= per });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => {
      const left = el.scrollLeft, right = left + el.clientWidth, base = el.offsetLeft;
      const shown = [...el.children].flatMap((c, i) => {
        const x = (c as HTMLElement).offsetLeft - base, w = (c as HTMLElement).offsetWidth;
        return x + w * 0.5 >= left && x + w * 0.5 <= right ? [i + 1] : [];
      });
      if (!shown.length) return;
      const next = { first: shown[0], last: shown[shown.length - 1], start: left < 4, end: right > el.scrollWidth - 4 };
      setView(v => (v.first === next.first && v.last === next.last && v.start === next.start && v.end === next.end ? v : next));
    };
    el.addEventListener('scroll', measure, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => { el.removeEventListener('scroll', measure); ro.disconnect(); };
  }, []);

  const step = (dir: 1 | -1) => {
    const el = track.current, card = el?.children[0] as HTMLElement | undefined;
    if (!el || !card) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * (card.offsetWidth + gap), behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <div className={`carousel per-${per}`}>
      <ul className="track" ref={track} tabIndex={0} aria-label={label}>
        {Children.map(children, c => <li>{c}</li>)}
      </ul>
      <div className="carousel-bar">
        {!(view.start && view.end) && (
          <>
            <button type="button" aria-label={`Previous ${label.toLowerCase()}`} aria-disabled={view.start} onClick={() => step(-1)}><Chevron flip /></button>
            <button type="button" aria-label={`Next ${label.toLowerCase()}`} aria-disabled={view.end} onClick={() => step(1)}><Chevron /></button>
          </>
        )}
        <span className="mono" aria-live="polite">{view.first === view.last ? view.first : `${view.first}–${view.last}`} of {total}</span>
        <Link className="view-all" href={viewAll.href}>{viewAll.text}</Link>
      </div>
    </div>
  );
}

function Chevron({ flip = false }: { flip?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M6 3l5 5-5 5" />
    </svg>
  );
}
