'use client';

import { useEffect, useRef, type ReactNode } from 'react';

type Props = { id: string; className: string; children: ReactNode };

/** Once per visit (per mode), a quick wave runs across the buttons inside so people notice them.
 *  This only adds the "wave" class and --i; each mode's CSS draws its own wave. */
export function NavWave({ id, className, children }: Props) {
  const seen = `pf-wave-${id}`;
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el || window.self !== window.top) return; // not inside the mode picker's preview
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let off: ReturnType<typeof setTimeout>;
    const on = setTimeout(() => {
      try { if (sessionStorage.getItem(seen)) return; sessionStorage.setItem(seen, '1'); } catch { return; }
      el.querySelectorAll<HTMLElement>('a, button').forEach((b, i) => b.style.setProperty('--i', String(i)));
      el.classList.add('wave');
      off = setTimeout(() => el.classList.remove('wave'), 1600);
    }, 900);
    return () => { clearTimeout(on); clearTimeout(off); };
  }, [seen]);
  return <div className={className} ref={box}>{children}</div>;
}
