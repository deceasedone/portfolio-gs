'use client';

import { useEffect, useRef } from 'react';

export function PlayTeaser() {
  const hero = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let x = innerWidth * 0.18;
    const onKey = (e: KeyboardEvent) => {
      const el = hero.current;
      if (!el) return;
      if (e.key === 'ArrowRight') x = Math.min(innerWidth - 40, x + 18);
      else if (e.key === 'ArrowLeft') x = Math.max(0, x - 18);
      else if (e.key === ' ' || e.key === 'ArrowUp') {
        e.preventDefault();
        el.classList.remove('jump'); void el.offsetWidth; el.classList.add('jump');
      } else return;
      el.style.left = `${x}px`;
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  return <div className="hero" ref={hero} aria-hidden="true" />;
}
