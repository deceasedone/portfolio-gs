'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

const WIDE = '(min-width: 1001px)'; // the width where the three modes sit side by side, see picker.css
const watch = (cb: () => void) => { const m = matchMedia(WIDE); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); };

/** Thumbnail of another route. Everyone gets a small picture; wide screens then get the live page on top, scaled from a
 *  1440x900 viewport. Phones stay with the picture, which saves them loading two whole pages. */
export function PreviewFrame({ src, title, pictures }: { src: string; title: string; pictures: { light: string; dark?: string } }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.25);
  const live = useSyncExternalStore(watch, () => matchMedia(WIDE).matches, () => false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / 1440));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="preview" ref={box}>
      {/* eslint-disable @next/next/no-img-element -- already the right size, and the hidden theme's picture must not load */}
      <img className={pictures.dark && 'on-light'} src={pictures.light} alt="" loading="lazy" width={720} height={450} />
      {pictures.dark && <img className="on-dark" src={pictures.dark} alt="" loading="lazy" width={720} height={450} />}
      {live && <iframe src={src} title={title} loading="lazy" tabIndex={-1} aria-hidden="true" style={{ transform: `scale(${scale})` }} />}
    </div>
  );
}
