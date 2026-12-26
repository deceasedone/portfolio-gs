'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { DREW, isBlank } from './blank';
import { CLASSIC_ROOT } from './theme';

const SVG = 'http://www.w3.org/2000/svg';
const CHUNK = 250; // points per <path>; long strokes are split so each update stays cheap

/** Drag on empty background to draw. Nothing is stored, so a reload or a new page starts clean. */
export function InkLayer({ rootId = CLASSIC_ROOT }: { rootId?: string }) {
  return <Ink key={usePathname()} rootId={rootId} />;
}

function Ink({ rootId = CLASSIC_ROOT }: { rootId?: string }) {
  const layer = useRef<SVGGElement>(null);
  const tip = useRef<SVGCircleElement>(null);
  const [strokes, setStrokes] = useState(0);

  useEffect(() => {
    const root = document.getElementById(rootId), g = layer.current;
    if (!root || !g) return;

    let stroke: SVGGElement | null = null, path: SVGPathElement | null = null;
    let d = '', points = 0, last = { x: 0, y: 0 }, down: { x: number; y: number } | null = null;

    // Measured from the middle of the page, so drawings stay beside the content when the window is resized
    const at = (e: MouseEvent) => {
      const box = root.getBoundingClientRect();
      return { x: Math.round((e.clientX - box.left - box.width / 2) * 10) / 10, y: Math.round((e.clientY - box.top) * 10) / 10 };
    };
    const begin = (p: { x: number; y: number }) => {
      path = document.createElementNS(SVG, 'path');
      d = `M${p.x} ${p.y}`;
      points = 0;
      stroke!.append(path);
    };

    const onDown = (e: MouseEvent) => {
      if (e.button !== 0 || !isBlank(e.target)) return;
      e.preventDefault(); // otherwise the drag selects text
      getSelection()?.removeAllRanges(); // but a click on empty space should still deselect
      down = at(e);
    };
    const onUp = () => {
      if (stroke) {
        path!.setAttribute('d', `${d} L${last.x} ${last.y}`);
        setStrokes(g.childElementCount);
        root.classList.remove('drawing');
      }
      stroke = path = down = null;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      // Touch scrolls instead of drawing, and a release outside the window never reaches us
      if (e.pointerType === 'touch' || !(e.buttons & 1)) { onUp(); return; }
      const p = at(e);
      if (!stroke) {
        if (Math.hypot(p.x - down.x, p.y - down.y) < 4) return; // a click, not a drag
        stroke = document.createElementNS(SVG, 'g');
        g.append(stroke);
        last = down;
        begin(down);
        root.classList.add('drawing');
        try { sessionStorage.setItem(DREW, '1'); } catch {}
      }
      const steps = e.getCoalescedEvents?.() ?? [];
      for (const s of steps.length ? steps : [e]) {
        const n = at(s);
        // Curve through the midpoints, so fast strokes come out smooth
        d += ` Q${last.x} ${last.y} ${(last.x + n.x) / 2} ${(last.y + n.y) / 2}`;
        points++;
        if (points >= CHUNK) { path!.setAttribute('d', d); begin({ x: (last.x + n.x) / 2, y: (last.y + n.y) / 2 }); }
        last = n;
      }
      path!.setAttribute('d', d);
      tip.current?.setAttribute('transform', `translate(${p.x} ${p.y})`);
    };
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.key.toLowerCase() !== 'z' || !g.lastElementChild) return;
      e.preventDefault();
      g.lastElementChild.remove();
      setStrokes(g.childElementCount);
    };

    root.addEventListener('mousedown', onDown);
    addEventListener('pointermove', onMove);
    addEventListener('pointerup', onUp);
    addEventListener('pointercancel', onUp);
    addEventListener('blur', onUp);
    addEventListener('keydown', onKey);
    return () => {
      root.removeEventListener('mousedown', onDown);
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerup', onUp);
      removeEventListener('pointercancel', onUp);
      removeEventListener('blur', onUp);
      removeEventListener('keydown', onKey);
      root.classList.remove('drawing');
    };
  }, [rootId]);

  return (
    <>
      <svg className="ink" width="1" height="1" aria-hidden="true">
        <g ref={layer} />
        <circle className="nib" r="4" ref={tip} />
      </svg>
      {strokes > 0 && <button type="button" className="wipe" onClick={() => { layer.current?.replaceChildren(); setStrokes(0); }}>Clear drawing</button>}
    </>
  );
}
