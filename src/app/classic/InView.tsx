'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** Marks its box data-view="wait" while it is still off screen, then "seen" once. CSS does the rest.
 *  Without JavaScript neither is set and the finished state shows. */
export function InView({ className, children }: { className: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el || el.dataset.view || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.dataset.view = 'seen'; io.disconnect(); }
      else el.dataset.view = 'wait';
    }, { threshold: 0.45 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div className={className} ref={box}>{children}</div>;
}
