'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ThemeSwitch } from './ThemeSwitch';

type Props = { sections: { href: string; text: string }[]; resume: string };

/** Narrow screens have no room for the links in the bar, so they live behind this button. */
export function PhoneMenu({ sections, resume }: Props) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus(); } };
    const onPress = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener('keydown', onKey);
    addEventListener('pointerdown', onPress);
    return () => { removeEventListener('keydown', onKey); removeEventListener('pointerdown', onPress); };
  }, [open]);

  return (
    <div className="phone-menu" ref={box}>
      <button type="button" className="tbtn" ref={button} aria-expanded={open} aria-controls="phone-menu" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      <div className="sheetlet" id="phone-menu" hidden={!open}>
        <ul>{sections.map(s => <li key={s.href}><Link href={s.href} onClick={close}>{s.text}</Link></li>)}</ul>
        <p>
          <a className="tbtn" href={resume} download onClick={close}>Résumé</a>
          <Link className="tbtn" href="/desktop">Desktop mode</Link>
          <Link className="tbtn" href="/play">Play mode</Link>
        </p>
        <ThemeSwitch />
      </div>
    </div>
  );
}
