'use client';

import { useSyncExternalStore } from 'react';
import { CLASSIC_KEY, CLASSIC_THEMES } from './theme';

const EVENT = 'pf-classic-theme';
const subscribe = (cb: () => void) => {
  // "storage" fires in other tabs and in the mode picker's live preview, so they follow along
  const sync = (e: StorageEvent) => {
    if (e.key !== CLASSIC_KEY || !CLASSIC_THEMES.some(t => t.id === e.newValue)) return;
    document.documentElement.dataset.classicTheme = e.newValue!;
    cb();
  };
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', sync);
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener('storage', sync); };
};
const read = () => document.documentElement.dataset.classicTheme ?? 'light';

function apply(theme: string) {
  document.documentElement.dataset.classicTheme = theme;
  try { localStorage.setItem(CLASSIC_KEY, theme); } catch {}
  window.dispatchEvent(new Event(EVENT));
}

/** Paper | Blueprint. The new look is revealed in a circle growing from the clicked button. */
export function ThemeSwitch() {
  const current = useSyncExternalStore(subscribe, read, () => null);

  function choose(next: string, btn: HTMLButtonElement) {
    if (next === read()) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduce || document.hidden) return apply(next);
    const r = btn.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const t = document.startViewTransition(() => apply(next));
    t.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.65,0,.25,1)', pseudoElement: '::view-transition-new(root)' },
      );
    }).catch(() => {}); // skipped transitions (e.g. tab hidden) still apply the theme
    t.finished.catch(() => {});
  }

  return (
    <div className="seg" role="group" aria-label="Theme">
      {CLASSIC_THEMES.map(t => (
        <button key={t.id} type="button" aria-pressed={current === t.id} onClick={e => choose(t.id, e.currentTarget)}>
          {t.label}
        </button>
      ))}
    </div>
  );
}
