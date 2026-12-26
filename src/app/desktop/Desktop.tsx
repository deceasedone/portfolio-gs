'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { CopyEmail } from '@/components/CopyEmail';
import { NavWave } from '@/components/NavWave';
import { Screen } from '@/components/Screen';
import { Sketch } from '@/components/Sketch';
import { portfolio as P } from '@/content/portfolio';
import { usedIn } from '@/content/usedIn';

type Win = { id: string; x: number; y: number; w: number; z: number; min: boolean };
type App = { title: string; w: number; cls?: string; body: (open: (id: string) => void) => ReactNode };

const TINTS = ['#ffe14d', '#8ff0c2', '#ff5a36', '#aab8ff'];
const tint = (i: number) => TINTS[i % TINTS.length];

function FileTile({ title, image, i, onOpen }: { title: string; image?: string; i: number; onOpen: () => void }) {
  return (
    <button className="file" onClick={onOpen}>
      <div className="thumb" style={{ background: image ? `url(${image}) center / cover` : tint(i) }}>{!image && <Sketch i={i} />}</div><span>{title}</span>
    </button>
  );
}

function History({ heading, rows }: { heading: string; rows: typeof P.experience }) {
  return (
    <>
      <h3>{heading}</h3>
      <ol className="history">
        {rows.map(r => <li key={r.title}><span className="meta">{r.when}</span><div><b>{r.title}</b><br />{r.org}<p>{r.note}</p>{r.tools && <p className="meta">{r.tools}</p>}</div></li>)}
      </ol>
    </>
  );
}

function StackChips() {
  const [tool, setTool] = useState<string | null>(null);
  return (
    <>
      <p className="screenline" role="status"><b>{tool ?? 'Pick a tool'}</b><span>{tool ? usedIn(tool) : 'to see where I used it'}</span></p>
      <dl className="stack">
        {Object.entries(P.stack).map(([group, items]) => (
          <div key={group}><dt>{group}</dt><dd className="keycaps">
            {items.map(t => <button key={t} className={t === tool ? 'on' : undefined} onPointerEnter={() => setTool(t)} onFocus={() => setTool(t)} onClick={() => setTool(t)}>{t}</button>)}
          </dd></div>
        ))}
      </dl>
    </>
  );
}

const APPS: Record<string, App> = {
  about: {
    title: 'about-me.txt', w: 440, body: open => (
      <>
        <h3>Hi, I&apos;m {P.first}.</h3>
        <p><b>{P.tagline}</b></p>
        {P.bio.map(t => <p key={t}>{t}</p>)}
        <div className="btnrow" style={{ marginTop: 12 }}>
          <button className="btn" onClick={() => open('projects')}>See my projects</button>
          <button className="btn" style={{ background: 'var(--mint)' }} onClick={() => open('contact')}>Get in touch</button>
        </div>
      </>
    ),
  },
  career: {
    title: 'career.log', w: 540, body: () => (
      <>
        <History heading="Experience" rows={P.experience} />
        <History heading="Education" rows={P.education} />
      </>
    ),
  },
  projects: {
    title: 'Projects', w: 560, body: open => (
      <>
        <p className="meta">{P.projects.length} projects. Click one to open it.</p>
        <div className="files">{P.projects.map((p, i) => <FileTile key={p.id} title={p.title} image={p.image} i={i} onOpen={() => open(`p:${p.id}`)} />)}</div>
        <p className="soon">More projects to be added soon.</p>
      </>
    ),
  },
  ai: {
    title: 'AI Lab', w: 560, body: open => (
      <>
        <p className="meta">{P.ai.length} games and experiments I built with AI.</p>
        <div className="files">{P.ai.map((a, i) => <FileTile key={a.id} title={a.title} image={a.image} i={i} onOpen={() => open(`a:${a.id}`)} />)}</div>
        <p className="soon">More experiments to be added soon.</p>
      </>
    ),
  },
  stack: {
    title: 'tech-stack.cfg', w: 460, body: () => (
      <StackChips />
    ),
  },
  studio: {
    title: 'Design and Art', w: 420, body: () => (
      <div className="studio">
        <div><h3>Design</h3><p>UI/UX studies and game design.</p><p className="soon">Coming soon</p></div>
        <div><h3>Art</h3><p>Illustration, sketches and 3D.</p><p className="soon">Coming soon</p></div>
      </div>
    ),
  },
  contact: {
    title: 'Contact', w: 420, body: () => (
      <>
        <h3>Say hello</h3>
        <p>Hiring, collaborating, or curious about something here? Email is fastest. I reply within a day.</p>
        <CopyEmail email={P.email} />
        <p>{P.status}.</p>
        <div className="btnrow">
          <a className="btn" href={P.links.resume} download>Résumé (PDF)</a>
          <a className="btn" href={P.links.github} target="_blank" rel="noreferrer" style={{ background: 'var(--win)' }}>GitHub</a>
          <a className="btn" href={P.links.linkedin} target="_blank" rel="noreferrer" style={{ background: 'var(--win)' }}>LinkedIn</a>
          <a className="btn" href={P.links.coding} target="_blank" rel="noreferrer" style={{ background: 'var(--win)' }}>Coding profiles</a>
        </div>
      </>
    ),
  },
  trash: {
    title: 'Trash', w: 340, body: open => (
      <div className="files"><button className="file" onClick={() => open('old')}><div className="thumb" style={{ background: 'var(--grey)' }}>v1</div><span>old-portfolio.zip</span></button></div>
    ),
  },
  old: { title: 'old-portfolio.zip', w: 320, body: () => <p>It had a spinning 3D logo and autoplay music. It stays in the trash.</p> },
  paint: { title: 'Sketchpad', w: 460, cls: 'paint-wrap', body: () => <Sketchpad /> },
};
for (const [i, p] of P.projects.entries()) {
  APPS[`p:${p.id}`] = {
    title: `${p.id}.app`, w: 480, body: () => (
      <>
        <div className="shot" style={{ background: tint(i) }}>{p.image ? <Screen image={p.image} lines={p.lines} dark={p.dark} alt={`Screenshot of ${p.title}`} sizes="560px" /> : <Sketch i={i} />}</div>
        <p className="meta">{p.year}</p>
        <h3>{p.title}</h3>
        <div className="chips">{p.stack.map(s => <span key={s}>{s}</span>)}</div>
        <p>{p.desc}</p>
        <div className="btnrow">{p.links.live && <a className="btn" href={p.links.live} target="_blank" rel="noreferrer">Live site</a>}{p.links.source && <a className="btn" href={p.links.source} target="_blank" rel="noreferrer" style={{ background: 'var(--win)' }}>Source</a>}</div>
      </>
    ),
  };
}
for (const [i, a] of P.ai.entries()) {
  APPS[`a:${a.id}`] = {
    title: `${a.id}.lab`, w: 460, body: () => (
      <>
        <div className="shot wide" style={{ background: tint(i) }}>{a.image ? <Screen image={a.image} dark={a.dark} wide alt={`Screenshot of ${a.title}`} sizes="460px" /> : <Sketch i={i} />}</div>
        <p className={`status ${a.status.toLowerCase()}`}>{a.status}</p>
        <h3>{a.title}</h3>
        <div className="chips">{a.stack.map(s => <span key={s}>{s}</span>)}</div>
        <p>{a.desc}</p>
        <div className="btnrow">{a.links?.live && <a className="btn" href={a.links.live} target="_blank" rel="noreferrer">Live site</a>}{a.links?.source && <a className="btn" href={a.links.source} target="_blank" rel="noreferrer" style={{ background: 'var(--win)' }}>Source</a>}</div>
      </>
    ),
  };
}

const ICONS = [
  { id: 'about', glyph: '✍', cls: 'note', label: 'about-me.txt' },
  { id: 'career', glyph: '☰', cls: 'note', label: 'career.log' },
  { id: 'projects', glyph: '⌂', cls: 'folder', label: 'Projects' },
  { id: 'ai', glyph: '✦', cls: 'folder', label: 'AI Lab' },
  { id: 'stack', glyph: '⚙', cls: 'note', label: 'tech-stack.cfg' },
  { id: 'contact', glyph: '✉', cls: 'mail', label: 'Contact' },
  { id: 'studio', glyph: '◐', cls: 'folder', label: 'Design + Art' },
  { id: 'paint', glyph: '✎', cls: 'paint', label: 'Sketchpad' },
  { id: 'trash', glyph: '🗑', cls: 'trash', label: 'Trash' },
];

export function Desktop() {
  // Start with About open. Fixed position, so nothing reads the window size during render.
  const [wins, setWins] = useState<Win[]>([{ id: 'about', x: 250, y: 40, w: 440, z: 11, min: false }]);
  const cascade = useRef(1);
  const top = wins.filter(w => !w.min).reduce<Win | null>((a, w) => (!a || w.z > a.z ? w : a), null);

  const focus = useCallback((id: string) => {
    setWins(ws => {
      const z = Math.max(10, ...ws.map(w => w.z)) + 1;
      return ws.map(w => (w.id === id ? { ...w, z, min: false } : w));
    });
  }, []);

  const open = useCallback((id: string) => {
    const app = APPS[id];
    if (!app) return;
    setWins(ws => {
      const z = Math.max(10, ...ws.map(w => w.z)) + 1;
      if (ws.some(w => w.id === id)) return ws.map(w => (w.id === id ? { ...w, z, min: false } : w));
      const c = cascade.current++ % 7;
      const w = Math.min(app.w, innerWidth - 20);
      return [...ws, { id, w, z, min: false, x: Math.min(innerWidth - w - 20, 250 + c * 34), y: Math.min(innerHeight - 48 - 260, 40 + c * 30) }];
    });
  }, []);

  const close = useCallback((id: string) => setWins(ws => ws.filter(w => w.id !== id)), []);
  const minimise = useCallback((id: string) => setWins(ws => ws.map(w => (w.id === id ? { ...w, min: true } : w))), []);
  const move = useCallback((id: string, x: number, y: number) => setWins(ws => ws.map(w => (w.id === id ? { ...w, x, y } : w))), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && top) close(top.id); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [top, close]);

  return (
    <main className="desk">
      <h1 className="wall" aria-label={P.name}><b>{P.first.toLowerCase()}<br />{P.last.toLowerCase()}</b><span>{P.role}</span></h1>

      <nav className="icons" aria-label="Desktop">
        {ICONS.map(i => (
          <button key={i.id} className="icon" onClick={() => open(i.id)}>
            <div className={`glyph ${i.cls}`}>{i.glyph}</div><div className="label">{i.label}</div>
          </button>
        ))}
        <a className="icon" href={P.links.resume} target="_blank"><div className="glyph note">⇩</div><div className="label">resume.pdf</div></a>
        <Link className="icon" href="/classic"><div className="glyph note">▤</div><div className="label">Classic site</div></Link>
        <Link className="icon" href="/play"><div className="glyph mail">▶</div><div className="label">Play mode</div></Link>
      </nav>

      <div>
        {wins.map(w => (
          <Window key={w.id} win={w} app={APPS[w.id]} active={top?.id === w.id} open={open}
            onFocus={focus} onClose={close} onMin={minimise} onMove={move} />
        ))}
      </div>

      <div className="taskbar">
        <NavWave id="desktop" className="modes">
          <Link className="start" href="/">modes</Link>
          <Link className="task" href="/classic">classic site</Link>
          <Link className="task" href="/play">play</Link>
        </NavWave>
        <div className="tasks">
          {wins.map(w => (
            <button key={w.id} className={`task${top?.id === w.id ? ' active' : ''}${w.min ? ' min' : ''}`}
              onClick={() => (top?.id === w.id ? minimise(w.id) : focus(w.id))}>
              {APPS[w.id].title}
            </button>
          ))}
        </div>
        <Clock />
      </div>
    </main>
  );
}

type WindowProps = {
  win: Win; app: App; active: boolean; open: (id: string) => void;
  onFocus: (id: string) => void; onClose: (id: string) => void; onMin: (id: string) => void; onMove: (id: string, x: number, y: number) => void;
};

function Window({ win, app, active, open, onFocus, onClose, onMin, onMove }: WindowProps) {
  const drag = useRef<{ sx: number; sy: number; ox: number; oy: number } | null>(null);
  const down = (e: RPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button') || innerWidth <= 700) return;
    drag.current = { sx: e.clientX, sy: e.clientY, ox: win.x, oy: win.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const moveTo = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    onMove(win.id,
      Math.max(-win.w + 80, Math.min(innerWidth - 80, d.ox + e.clientX - d.sx)),
      Math.max(0, Math.min(innerHeight - 90, d.oy + e.clientY - d.sy)));
  };
  return (
    <section className={`window${active ? ' active' : ''}`} role="dialog" aria-label={app.title} hidden={win.min}
      style={{ left: win.x, top: win.y, width: win.w, zIndex: win.z }} onPointerDown={() => onFocus(win.id)}>
      <div className="titlebar" onPointerDown={down} onPointerMove={moveTo} onPointerUp={() => (drag.current = null)}>
        <h2>{app.title}</h2>
        <button aria-label="Minimise" onClick={() => onMin(win.id)}>–</button>
        <button aria-label="Close" onClick={() => onClose(win.id)}>×</button>
      </div>
      <div className={`body ${app.cls ?? ''}`}>{app.body(open)}</div>
    </section>
  );
}

function Sketchpad() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const last = useRef<[number, number] | null>(null);
  const COLORS = ['#000', '#ff5a36', '#ffe14d', '#8ff0c2', '#aab8ff'];
  const [color, setColor] = useState(COLORS[0]);

  useEffect(() => {
    const c = canvas.current, ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    c.width = c.parentElement?.clientWidth || 456;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.font = '700 30px sans-serif';
    ctx.fillText('draw something', 24, 60);
  }, []);

  const pos = (e: RPointerEvent<HTMLCanvasElement>): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const draw = (e: RPointerEvent<HTMLCanvasElement>) => {
    const ctx = canvas.current?.getContext('2d');
    if (!last.current || !ctx) return;
    const p = pos(e);
    ctx.strokeStyle = color; ctx.lineWidth = color === '#000' ? 4 : 10;
    ctx.beginPath(); ctx.moveTo(...last.current); ctx.lineTo(...p); ctx.stroke();
    last.current = p;
  };
  const clear = () => { const c = canvas.current; c?.getContext('2d')?.clearRect(0, 0, c.width, c.height); };

  return (
    <>
      <div className="palette">
        {COLORS.map(c => <button key={c} style={{ background: c }} aria-label={`Colour ${c}`} className={c === color ? 'on' : ''} onClick={() => setColor(c)} />)}
        <button className="clear" onClick={clear}>clear</button>
      </div>
      <canvas className="sketch" ref={canvas} width={456} height={280} aria-label="Drawing area"
        onPointerDown={e => { last.current = pos(e); e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={draw} onPointerUp={() => (last.current = null)} />
    </>
  );
}

function Clock() {
  const [now, setNow] = useState('');
  useEffect(() => {
    const tick = () => setNow(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 10000);
    return () => { clearTimeout(first); clearInterval(id); };
  }, []);
  return <div className="clock">{now}</div>;
}
