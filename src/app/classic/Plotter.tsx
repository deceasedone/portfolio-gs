'use client';

import { useEffect, useRef, useState } from 'react';

type Stroke = { d: string; accent?: boolean };
type Pt = { x: number; y: number };

const circle = (x: number, y: number, r: number) => `M${x} ${y - r} a${r} ${r} 0 1 1 0 ${2 * r} a${r} ${r} 0 1 1 0 ${-2 * r}`;
const rect = (x: number, y: number, w: number, h: number, r = 4) =>
  `M${x + r} ${y} h${w - 2 * r} a${r} ${r} 0 0 1 ${r} ${r} v${h - 2 * r} a${r} ${r} 0 0 1 ${-r} ${r} h${2 * r - w} a${r} ${r} 0 0 1 ${-r} ${-r} v${2 * r - h} a${r} ${r} 0 0 1 ${r} ${-r}`;

function website(): Stroke[] {
  return [
    { d: rect(80, 76, 360, 244, 10) }, { d: 'M80 110 H440' },
    { d: circle(99, 93, 5) }, { d: circle(117, 93, 5) }, { d: circle(135, 93, 5) },
    { d: 'M108 146 H250' }, { d: 'M108 168 H214' }, { d: 'M108 200 H256' }, { d: 'M108 218 H242' },
    { d: rect(108, 248, 98, 34, 6), accent: true },
    { d: rect(290, 140, 122, 142, 6) }, { d: 'M290 256 L328 206 L354 234 L378 200 L412 244' }, { d: circle(386, 166, 10), accent: true },
    { d: 'M184 268 v36 l9 -8 l7 15 l8 -4 l-7 -14 l12 -1 Z' },
  ];
}

function network(): Stroke[] {
  const layers = [[130, 200, 270], [95, 165, 235, 305], [150, 250]];
  const xs = [110, 260, 410], r = 17;
  const edges: Stroke[] = [];
  for (let l = 0; l < 2; l++) layers[l].forEach((y1, a) => layers[l + 1].forEach(y2 => {
    const dx = xs[l + 1] - xs[l], dy = y2 - y1, n = Math.hypot(dx, dy), ox = (dx / n) * r, oy = (dy / n) * r;
    const p = [[xs[l] + ox, y1 + oy], [xs[l + 1] - ox, y2 - oy]].map(c => c.map(v => v.toFixed(1)).join(' '));
    edges.push({ d: `M${p[0]} L${p[1]}`, accent: l === 1 && a === 1 });
  }));
  return [...layers.flatMap((ys, l) => ys.map(y => ({ d: circle(xs[l], y, r), accent: l === 2 }))), ...edges];
}

function gamepad(): Stroke[] {
  return [
    { d: 'M170 118 H350 C412 118 440 172 452 246 C460 300 420 318 390 284 L360 248 H160 L130 284 C100 318 60 300 68 246 C80 172 108 118 170 118 Z' },
    { d: 'M146 152 h20 v18 h18 v20 h-18 v18 h-20 v-18 h-18 v-20 h18 Z' },
    { d: circle(370, 156, 9), accent: true }, { d: circle(394, 180, 9) }, { d: circle(370, 204, 9) }, { d: circle(346, 180, 9) },
    { d: circle(218, 214, 18) }, { d: circle(218, 214, 9) }, { d: circle(302, 214, 18) }, { d: circle(302, 214, 9) },
    { d: 'M232 160 h18' }, { d: 'M270 160 h18' },
  ];
}

const DRAWINGS = [
  { label: 'web apps', strokes: website() },
  { label: 'AI tools', strokes: network() },
  { label: 'games', strokes: gamepad() },
];

const PARK: Pt = { x: 260, y: 48 };
const DRAW = 620, TRAVEL = 1300;          // speeds, in drawing units per second
const HOLD = 1.8, FADE = 0.35;            // seconds

type Seg = { kind: 'move'; from: Pt; to: Pt; t: number } | { kind: 'draw'; path: SVGPathElement; len: number; t: number } | { kind: 'hold' | 'fade'; t: number };

/** Pen plotter that keeps sketching what I make. The first drawing is complete in the HTML, so it also works as a still. */
export function Plotter() {
  const [run, setRun] = useState(0);
  const [paused, setPaused] = useState(false);
  const stopped = useRef(false);
  const board = useRef<SVGSVGElement>(null);
  const art = useRef<SVGGElement>(null);
  const beam = useRef<SVGGElement>(null);
  const head = useRef<SVGGElement>(null);
  const drawing = DRAWINGS[run % DRAWINGS.length];

  useEffect(() => {
    const g = art.current, svg = board.current;
    if (!g || !svg || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Plan the whole drawing up front: travel, draw, travel, draw ... park, hold, fade.
    const segs: Seg[] = [];
    if (run > 0) {
      let at = PARK;
      for (const path of g.querySelectorAll('path')) {
        const len = path.getTotalLength(), a = path.getPointAtLength(0), b = path.getPointAtLength(len);
        segs.push({ kind: 'move', from: at, to: a, t: Math.hypot(a.x - at.x, a.y - at.y) / TRAVEL }, { kind: 'draw', path, len, t: len / DRAW });
        at = b;
      }
      segs.push({ kind: 'move', from: at, to: PARK, t: 0.35 });
    }
    segs.push({ kind: 'hold', t: HOLD }, { kind: 'fade', t: FADE });

    const pen = (p: Pt, down: boolean) => {
      beam.current?.setAttribute('transform', `translate(0 ${p.y.toFixed(1)})`);
      head.current?.setAttribute('transform', `translate(${p.x.toFixed(1)} 0)`);
      head.current?.classList.toggle('down', down);
    };

    let k = 0, t = 0, prev = 0, raf = 0, visible = true;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      if (stopped.current || !visible) return;
      t += dt;
      while (k < segs.length) {
        const s = segs[k], p = s.t ? Math.min(1, t / s.t) : 1;
        if (s.kind === 'move') {
          const e = p * p * (3 - 2 * p);
          pen({ x: s.from.x + (s.to.x - s.from.x) * e, y: s.from.y + (s.to.y - s.from.y) * e }, false);
        } else if (s.kind === 'draw') {
          s.path.style.strokeDashoffset = String(1 - p);
          pen(s.path.getPointAtLength(s.len * p), true);
        } else if (s.kind === 'fade') g.style.opacity = String(1 - p);
        if (p < 1) return;
        t -= s.t;
        k++;
      }
      cancelAnimationFrame(raf);
      setRun(r => r + 1);
    };
    raf = requestAnimationFrame(now => { prev = now; frame(now); });

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(svg);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [run]);

  const toggle = () => { stopped.current = !paused; setPaused(!paused); };

  return (
    <figure className="plotter">
      <svg ref={board} viewBox="0 0 520 372" fill="none" stroke="currentColor" role="img" aria-label="A pen plotter sketching a website, a neural network and a game controller">
        <g className="plot" key={run} ref={art}>
          {drawing.strokes.map((s, i) => (
            <path key={i} d={s.d} pathLength={1} className={s.accent ? 'acc' : undefined} style={{ strokeDashoffset: run === 0 ? 0 : 1 }} />
          ))}
        </g>
        <path className="rail" d="M16 14 V358 M504 14 V358" />
        <g ref={beam} transform={`translate(0 ${PARK.y})`}>
          <rect className="part" x="8" y="-34" width="16" height="22" /><rect className="part" x="496" y="-34" width="16" height="22" />
          <rect className="part" x="24" y="-27" width="472" height="8" />
          <g ref={head} className="head" transform={`translate(${PARK.x} 0)`}>
            <rect className="part" x="-13" y="-36" width="26" height="26" />
            <path className="part" d="M-5 -10 H5 L0 0 Z" />
            <circle className="tip" cx="0" cy="0" r="3" />
          </g>
        </g>
      </svg>
      <figcaption>
        <span>Now drawing: {drawing.label}</span>
        <button type="button" onClick={toggle} aria-label={paused ? 'Resume the drawing' : 'Pause the drawing'}>{paused ? 'Resume' : 'Pause'}</button>
      </figcaption>
    </figure>
  );
}
