'use client';

import { useEffect, useRef } from 'react';
import { DREW, isBlank } from './blank';
import { CLASSIC_ROOT } from './theme';

export function Crosshair({ rootId = CLASSIC_ROOT }: { rootId?: string }) {
  const xh = useRef<HTMLDivElement>(null);
  const yh = useRef<HTMLDivElement>(null);
  const coord = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia('(hover: hover)').matches) return;
    const root = document.getElementById(rootId);
    const hint = (target: EventTarget | null) => {
      try { return isBlank(target) && !sessionStorage.getItem(DREW) ? '  drag to draw' : ''; } catch { return ''; }
    };
    const move = (e: PointerEvent) => {
      root?.classList.add('aim');
      if (xh.current) xh.current.style.transform = `translateY(${e.clientY}px)`;
      if (yh.current) yh.current.style.transform = `translateX(${e.clientX}px)`;
      if (coord.current) {
        coord.current.style.opacity = '1';
        coord.current.style.transform = `translate(${e.clientX + 12}px, ${e.clientY + 10}px)`;
        coord.current.textContent = `x ${String(Math.round(e.clientX)).padStart(4, '0')}  y ${String(Math.round(e.clientY + scrollY)).padStart(4, '0')}${hint(e.target)}`;
      }
    };
    const leave = () => {
      root?.classList.remove('aim');
      if (coord.current) coord.current.style.opacity = '0';
    };
    addEventListener('pointermove', move);
    document.addEventListener('pointerleave', leave);
    return () => { removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); };
  }, [rootId]);

  return (
    <>
      <div className="xh" ref={xh} />
      <div className="yh" ref={yh} />
      <div className="coord" ref={coord} />
    </>
  );
}
