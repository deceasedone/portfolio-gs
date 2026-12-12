'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { usedIn } from '@/content/usedIn';

/** The tech stack as a drawn keyboard: one row per group, and a display saying where each tool was used.
 *  More projects only change the display's text, so the layout stays the same size. */
export function TechStack({ stack }: { stack: Record<string, string[]> }) {
  const board = useRef<HTMLDivElement>(null);
  const [tool, setTool] = useState<string | null>(null);
  const all = Object.values(stack).flat();
  const tabStop = tool ?? all[0]; // one Tab stop for the whole board; arrow keys move between keys

  function onKeyDown(e: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const keys = [...board.current!.querySelectorAll<HTMLButtonElement>('.key')];
    const i = keys.indexOf(document.activeElement as HTMLButtonElement);
    keys[(i + step + keys.length) % keys.length].focus();
  }

  return (
    <div className="keyboard">
      <div className="display" role="status">
        <span className="tool">{tool ?? `${all.length} tools`}</span>
        <span className="where">{tool ? usedIn(tool) : 'Press a key to see where I used it'}</span>
      </div>
      <div className="keys" ref={board} onKeyDown={onKeyDown}>
        {Object.entries(stack).map(([group, items]) => (
          <div className="keyrow" key={group} role="group" aria-label={group}>
            <span className="label">{group}</span>
            {items.map(t => (
              <button key={t} type="button" className={t === tool ? 'key down' : 'key'} tabIndex={t === tabStop ? 0 : -1}
                onPointerEnter={() => setTool(t)} onFocus={() => setTool(t)} onClick={() => setTool(t)}>
                <span>{t}</span>
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
