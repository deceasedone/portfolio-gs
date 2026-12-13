'use client';

import { useEffect, useEffectEvent, useRef, type CSSProperties } from 'react';
import type { Cue } from './sound';
import type { Spot } from './street';
import { createTraveller } from './traveller';
import { AWAY, createValley, FIREWORKS, FLIGHT, glowDisc, GROUND, layStreet, loadArt, PLACES, SHOW, type Live, type View } from './world';
import './valley.css';

const RUN = 112, JUMP = 215, GRAVITY = 640; // art px and seconds
const LEFT = new Set(['ArrowLeft', 'KeyA']), RIGHT = new Set(['ArrowRight', 'KeyD']), UP = new Set(['ArrowUp', 'KeyW', 'Space']);

type Props = {
  spots: Spot[];
  stars: number;
  /** The small copy on the mode picker: it plays by itself, with every star lit and no input. */
  preview?: boolean;
  open?: number | null;                       // the place being looked at
  near?: number | null;
  pick?: number | null;                       // the object picked up there
  star?: number | null;                       // and the star it lights, the first time
  found?: { stars: number[]; lamps: number[] }; // already lit, from an earlier visit
  busy?: boolean;                             // the map is open, so the street ignores the keys
  finale?: number;                            // goes up by one to start the all-stars ending
  onNear?: (place: number | null) => void;
  onPass?: (place: number) => void;           // the closest place, within reach or not
  onOpen?: (place: number) => void;
  onLeave?: () => void;                       // walked off while looking
  onCue?: (cue: Cue, n?: number) => void;     // something happened that has a sound
};
type Game = {
  look: (place: number | null) => void; walkTo: (place: number) => void; light: (pick: number, star: number | null) => void;
  hush: (busy: boolean) => void; celebrate: () => void; forget: () => void;
};

/** The animated valley, its traveller, and a real button over every place you can visit. */
export function Valley({ spots, stars, preview = false, open = null, near = null, pick = null, star = null, found, busy = false, finale = 0, onNear, onPass, onOpen, onLeave, onCue }: Props) {
  const boxRef = useRef<HTMLDivElement>(null), canvasRef = useRef<HTMLCanvasElement>(null), listRef = useRef<HTMLUListElement>(null);
  const game = useRef<Game | null>(null);
  const tellNear = useEffectEvent((i: number | null) => onNear?.(i));
  const tellPass = useEffectEvent((i: number) => onPass?.(i));
  const tellCue = useEffectEvent((cue: Cue, n?: number) => onCue?.(cue, n));
  const tellOpen = useEffectEvent((i: number) => onOpen?.(i));
  const tellLeave = useEffectEvent(() => onLeave?.());
  const getSpots = useEffectEvent(() => spots);
  const getFound = useEffectEvent(() => found);
  const layout = spots.map(s => s.art).join();

  useEffect(() => {
    const box = boxRef.current, canvas = canvasRef.current, g = canvas?.getContext('2d');
    if (!box || !canvas || !g) return;
    const arts = getSpots().map(s => s.art), places = arts.map(a => PLACES[a]), street = layStreet(places.length), L = street.length;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const held = new Set<string>();
    const me = { x: 92, y: 0, vx: 0, vy: 0, face: 1 };
    const live: Live = { clock: 0, litAt: Array.from({ length: stars }, () => (preview ? -9 : undefined)), sparks: [], lamps: preview ? Array(9).fill(true) : [], sent: -99, finale: -99 };
    const dust: { x: number; y: number; vx: number; age: number }[] = [];
    let view: View = { w: 480, h: 270, pad: 0 }, unit = 3, cam = 0, t = 6, last = 0, frame = 0, stopped = false;
    let stroll = !still, jumpAsked = 0, goal: number | null = null, at: number | null = null, passing = -1, looking: number | null = null, quiet = false, burst = 0;
    let draw: ReturnType<typeof createValley> | null = null, hero: ReturnType<typeof createTraveller> | null = null;

    /** How far one point is from another, the short way round the loop. */
    const between = (to: number, from: number) => ((((to - from + L / 2) % L) + L) % L) - L / 2;
    const away = (place: number, x: number) => between(street.at[place], x);
    const beside = () => box.clientWidth > box.clientHeight;   // the panel sits beside the place on wide screens, above it on tall ones

    // Every art pixel covers a whole number of screen pixels, so the art stays sharp at any size
    const hud = preview ? null : document.getElementById('play-hud');
    const fit = () => {
      const dpr = devicePixelRatio || 1, W = box.clientWidth * dpr, H = box.clientHeight * dpr;
      const scale = Math.max(1, Math.min(Math.round(H / 270), Math.max(preview ? 1 : 2, Math.round(W / 256))));
      view = { w: Math.ceil(W / scale), h: Math.ceil(H / scale), pad: hud ? Math.max(0, Math.ceil((hud.offsetHeight * dpr) / scale) - 31) : 0 };
      unit = scale / dpr;
      canvas.width = view.w; canvas.height = view.h;
      canvas.style.width = `${view.w * unit}px`;
      canvas.style.height = `${view.h * unit}px`;
      box.style.setProperty('--px', `${unit}px`);
      paint();
    };

    const aim = () => looking !== null ? me.x + away(looking, me.x) - view.w * (beside() ? 0.29 : 0.5) : me.x - view.w * (me.face > 0 ? 0.4 : 0.52);
    const step = (dt: number) => {
      const on = (keys: Set<string>) => [...keys].some(k => held.has(k));
      let dir = looking !== null ? 0 : (on(RIGHT) ? 1 : 0) - (on(LEFT) ? 1 : 0);
      const grounded = me.y === 0;
      if (stroll) { dir = 0.36; if (grounded && Math.sin(t * 0.9) > 0.995) jumpAsked = 0.1; }
      if (goal !== null) {                     // walking to a place by itself, faster when it is far
        const d = away(goal, me.x) + places[goal].stand;
        if (Math.abs(d) < 3) { goal = null; me.vx = 0; me.face = 1; } else dir = Math.sign(d) * Math.min(1 + Math.abs(d) / 260, 3.4) * Math.min(1, Math.abs(d) / 16 + 0.25);
      }
      me.vx += Math.max(-620 * dt, Math.min(620 * dt, dir * RUN - me.vx));
      me.x += me.vx * dt;
      if (dir) me.face = Math.sign(dir);
      jumpAsked -= dt;
      if (jumpAsked > 0 && grounded) { me.vy = JUMP * (stroll ? 0.72 : 1); me.y = 0.01; jumpAsked = 0; puff(3); if (!stroll) tellCue('jump'); }
      if (me.y > 0) {
        me.vy -= GRAVITY * (me.vy > 0 && !stroll && !on(UP) ? 1.9 : 1) * dt; // let go early for a smaller jump
        me.y += me.vy * dt;
        if (me.y <= 0) { me.y = 0; me.vy = 0; puff(5); }
      } else if (Math.abs(me.vx) > 70 && Math.random() < dt * 9) puff(1);
      hero?.step(dt, me);
      for (const d of dust) { d.age += dt; d.x += d.vx * dt; d.y += 10 * dt; }
      while (dust.length && dust[0].age > 0.45) dust.shift();
      cam += (aim() - cam) * Math.min(1, dt * 3.2);
    };
    const puff = (n: number) => { for (let i = 0; i < n; i++) dust.push({ x: me.x + (Math.random() - 0.5) * 12, y: 1 + Math.random() * 2, vx: (Math.random() - 0.5) * 34 - me.vx * 0.15, age: 0 }); };

    const walker = (base: number) => {
      const floor = base + GROUND, left = Math.floor(cam);
      for (const d of dust) { const k = d.age < 0.2 ? 2 : 1; g.fillStyle = d.age < 0.2 ? '#ffc09a' : '#b4627a'; g.fillRect(Math.round(d.x) - left, Math.round(floor - d.y) - k, k, k); }
      hero?.draw(g, me, left, floor);
    };

    /** Draws the frame, then lays the buttons over their places. */
    const paint = () => {
      draw?.(g, view, cam, t, live, walker);
      const signs = listRef.current?.children, left = Math.floor(cam), far = view.w / 2 + 140;
      if (!signs) return;
      for (let i = 0; i < signs.length; i++) {
        const x = Math.max(-far, Math.min(far, away(i, left + view.w / 2))) + view.w / 2;
        (signs[i] as HTMLElement).style.transform = `translate(${x * unit}px, ${(view.h - view.pad - 270 + GROUND) * unit}px)`;
      }
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      live.clock += dt;
      if (!still) t += dt;
      while (live.sparks.length && live.clock - live.sparks[0].from >= FLIGHT) { const s = live.sparks.shift()!; live.litAt[s.star] = s.from + FLIGHT; tellCue('star', s.star); }
      const show = live.clock - live.finale, party = show >= 0 && show < SHOW;
      while (party && burst < FIREWORKS.length && show >= FIREWORKS[burst][0]) tellCue('burst', burst++);
      hero?.cheer(party);
      if (party && looking === null && !held.size && goal === null && me.y === 0 && show % 2.9 < dt) jumpAsked = 0.1; // too happy to stand still
      for (let left = dt; left > 0; left -= 1 / 120) step(Math.min(left, 1 / 120));
      if (!preview) {
        let best: number | null = null;
        places.forEach((p, i) => { const d = Math.abs(away(i, me.x)); if (d < p.reach && (best === null || d < Math.abs(away(best, me.x)))) best = i; });
        if (best !== at) tellNear(at = best);
        let closest = 0, least = Math.abs(between(street.gate, me.x));   // at the gate, the walk is about to begin
        places.forEach((_, i) => { const d = Math.abs(away(i, me.x)); if (d < least) { least = d; closest = i; } });
        if (closest !== passing) tellPass(passing = closest);
      }
      paint();
    };

    const play = () => { if (stroll) { stroll = false; me.vx = 0; } };
    const jump = () => { jumpAsked = 0.12; };
    /** Someone took a step: stop walking by itself, and leave the place. */
    const move = () => { play(); goal = null; if (looking !== null) tellLeave(); };
    game.current = {
      walkTo(place) {
        play();
        if (still) { me.x += away(place, me.x) + places[place].stand; me.vx = 0; me.face = 1; cam = aim(); } else goal = place;
      },
      look(place) {
        looking = place;
        if (place === null) { goal = null; return; }
        held.clear();
        if (Math.abs(away(place, me.x)) > places[place].reach || still) this.walkTo(place); else play();
        if (places[place].lantern && !still && live.clock - live.sent > AWAY) { live.sent = live.clock + 0.6 + Math.abs(away(place, me.x)) / 200; tellCue('launch'); }
      },
      light(pick, star) {
        if (looking === null) return;
        if (places[looking].lamps) live.lamps[pick] = true;
        if (star === null || live.litAt[star] !== undefined || live.sparks.some(s => s.star === star)) return;
        if (still) live.litAt[star] = live.clock - 9; else live.sparks.push({ place: looking, star, from: live.clock + 0.2 });
      },
      hush(busy) { quiet = busy; if (busy) { play(); held.clear(); goal = null; } },
      celebrate() { if (still) return; live.finale = live.clock + (live.sparks.length ? FLIGHT + 0.5 : 0.5); burst = 0; tellCue('finale'); },
      forget() { live.litAt.fill(undefined); live.lamps = []; live.sparks = []; live.finale = -99; },
    };

    const onKey = (e: KeyboardEvent) => {
      if (quiet || e.ctrlKey || e.metaKey || e.altKey) return;
      if (looking !== null) { if (LEFT.has(e.code) || RIGHT.has(e.code)) held.add(e.code); return; } // the keys belong to the panel, but a held arrow walks on once it closes
      if (e.code === 'KeyE' && !e.repeat) { if (at !== null) tellOpen(at); return; }
      if (!(LEFT.has(e.code) || RIGHT.has(e.code) || UP.has(e.code))) return;
      if (e.code === 'Space' && e.target instanceof Element && e.target.closest('a, button')) return; // Space presses the focused button
      e.preventDefault();
      if (UP.has(e.code)) { play(); if (!e.repeat) jump(); } else move();
      held.add(e.code);
    };
    const offKey = (e: KeyboardEvent) => { held.delete(e.code); };

    // Touch or mouse: hold a side to walk, press the middle to jump. A quick tap on a place opens it instead.
    const fingers = new Map<number, { key: string; wait: number }>();
    let walked = 0;
    const onPress = (e: PointerEvent) => {
      const u = e.clientX / box.clientWidth, key = u < 0.36 ? 'ArrowLeft' : u > 0.64 ? 'ArrowRight' : 'Space';
      const onPlace = e.target instanceof Element && !!e.target.closest('button');
      if (onPlace && key === 'Space') return;
      if ((looking !== null || quiet) && !onPlace) { tellLeave(); return; }        // pressing the street puts the panel away
      const start = () => { if (key === 'Space') { play(); jump(); } else move(); held.add(key); if (onPlace) walked = performance.now(); };
      const wait = onPlace ? window.setTimeout(start, 220) : 0;
      if (!onPlace) start();
      fingers.set(e.pointerId, { key, wait });
    };
    const offPress = (e: PointerEvent) => { const f = fingers.get(e.pointerId); if (!f) return; clearTimeout(f.wait); held.delete(f.key); fingers.delete(e.pointerId); if (walked) walked = performance.now(); };
    const onClick = (e: MouseEvent) => { if (walked && performance.now() - walked < 80) { e.stopPropagation(); e.preventDefault(); } walked = 0; };
    const release = () => { held.clear(); fingers.forEach(f => clearTimeout(f.wait)); fingers.clear(); };

    const sizes = new ResizeObserver(fit);
    sizes.observe(box);
    if (hud) sizes.observe(hud);
    if (!preview) {
      addEventListener('keydown', onKey); addEventListener('keyup', offKey); addEventListener('blur', release);
      box.addEventListener('pointerdown', onPress); box.addEventListener('click', onClick, true);
      addEventListener('pointerup', offPress); addEventListener('pointercancel', offPress);
    }
    loadArt().then(art => {
      if (stopped) return;
      draw = createValley(art, arts, stars);
      hero = createTraveller(art, glowDisc(15, '#ffa64c'), still);
      for (let i = still ? 700 : 1; i > 0; i--) hero.step(1 / 120, me); // reduced motion: start with the scarf already hanging still
      const before = getFound();
      before?.stars.forEach(s => { live.litAt[s] = -9; });
      before?.lamps.forEach(l => { live.lamps[l] = true; });
      cam = aim();
      paint();
      box.dataset.ready = '';
      if (!(still && preview)) frame = requestAnimationFrame(tick);
    }).catch(() => {}); // without the pictures the page keeps its plain dusk background

    return () => {
      stopped = true;
      game.current = null;
      cancelAnimationFrame(frame); sizes.disconnect(); release();
      removeEventListener('keydown', onKey); removeEventListener('keyup', offKey); removeEventListener('blur', release);
      box.removeEventListener('pointerdown', onPress); box.removeEventListener('click', onClick, true);
      removeEventListener('pointerup', offPress); removeEventListener('pointercancel', offPress);
    };
  }, [preview, stars, layout]);

  const nothing = !!found && !found.stars.length && !found.lamps.length;
  useEffect(() => { if (nothing) game.current?.forget(); }, [nothing]);
  useEffect(() => { game.current?.hush(busy); }, [busy]);
  useEffect(() => { if (finale) game.current?.celebrate(); }, [finale]);
  useEffect(() => { game.current?.look(open); }, [open]);
  useEffect(() => { if (pick !== null) game.current?.light(pick, star); }, [open, pick, star]);

  return (
    <div className="valley" ref={boxRef} aria-hidden={preview || undefined}>
      <canvas ref={canvasRef} aria-hidden="true" />
      {!preview && (
        <ul className="spots" ref={listRef} aria-label="Places to visit">
          {spots.map((s, i) => (
            <li key={s.id}>
              <button type="button" id={`spot-${s.id}`} data-near={near === i || undefined} aria-expanded={open === i}
                style={{ '--w': PLACES[s.art].w, '--h': PLACES[s.art].h } as CSSProperties}
                onClick={() => { if (open !== i) onOpen?.(i); }}
                onFocus={e => { if (e.currentTarget.matches(':focus-visible')) game.current?.walkTo(i); }}>
                <span className="plate">{s.title}</span>
                <span className="press" aria-hidden="true"><kbd>E</kbd><i>Tap</i> to look</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
