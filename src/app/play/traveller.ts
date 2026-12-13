// The traveller: picks the right frame for what the body is doing, and moves the scarf and the hanging lantern live.
// The frames are painted by play-art/traveller.mjs.
import scene from './scene.json';
import type { Art } from './world';

const T = scene.traveller, [FX, FY] = T.root, clips = T.clips as unknown as Record<string, [first: number, count: number]>;
const WALK_CYCLE = 19, RUN_CYCLE = 39;        // px covered by one full cycle, so the feet grip the ground
const KNOTS = 7, GAP = 2.5;                   // the scarf's tail: points, and the distance between them
const INK = '#170d28', SCARF = ['#f0a038', '#ffd05c', '#ffd05c', '#f0a038'];

export type Body = { x: number; y: number; vx: number; vy: number; face: number }; // feet; y and vy point up

export function createTraveller(art: Art, glow: HTMLCanvasElement, calm: boolean) {
  const scarf = Array.from({ length: KNOTS }, () => ({ x: 0, y: 0, px: 0, py: 0 }));
  let frame = 0, row = 0, way = 0, rest = 0, landed = 1, air = false, happy = false, swing = 0, spin = 0, lastVx = 0, time = 0.5, fresh = true;

  const anchor = (i: 0 | 2, b: Body) => { const a = T.anchors[row][frame]; return [b.x + a[i], -b.y + a[i + 1]]; };

  function pick(b: Body) {
    const speed = Math.abs(b.vx), at = (name: string, i = 0) => clips[name][0] + (Math.floor(i) % clips[name][1]);
    if (b.y > 0) return b.vy > 85 ? at('rise') : b.vy > -85 ? at('apex') : at('fall');
    if (landed < 0.15 && speed < 60) return at('land', landed < 0.07 ? 0 : 1);
    if (speed > 58) return at('run', ((way / RUN_CYCLE) % 1) * 8);
    if (speed > 5) return at('walk', ((way / WALK_CYCLE) % 1) * 8);
    if (happy) return at('wave', time * 4);
    const beat = rest % 17;                   // left alone: waves hello, then looks up at the stars
    if (!calm && beat > 2.4 && beat < 4.4) return at('wave', beat * 4);
    if (!calm && beat > 7 && beat < 13) return at('gaze', beat / 1.6);
    return at('idle', time % 3.7 < 0.13 ? 2 : (time / 1.6) % 2);
  }

  return {
    cheer(on: boolean) { happy = on; },

    step(dt: number, b: Body) {
      if (!calm) time += dt;                  // reduced motion: no breathing, blinking or flicker
      way += Math.abs(b.vx) * dt;
      rest = Math.abs(b.vx) < 5 && b.y === 0 ? rest + dt : 0;
      landed = air && b.y === 0 ? 0 : landed + dt;
      air = b.y > 0;
      row = b.face > 0 ? 0 : 1;
      frame = pick(b);

      const [kx, ky] = anchor(0, b);
      if (fresh || Math.abs(scarf[0].x - kx) > 60) { scarf.forEach((s, i) => { s.x = s.px = kx - b.face * i; s.y = s.py = ky + i; }); fresh = false; }
      const breeze = calm ? 0 : -14 + 12 * Math.sin(time * 1.3), blow = breeze - b.vx * 1.15;
      for (let i = 1; i < KNOTS; i++) {
        const s = scarf[i], flap = calm ? 0 : Math.sin(time * (7 + Math.abs(b.vx) * 0.06) - i * 1.1) * (8 + Math.abs(b.vx) * 0.55);
        const vx = (s.x - s.px) * 0.93, vy = (s.y - s.py) * 0.93;
        s.px = s.x; s.py = s.y;
        s.x += vx + blow * 2.3 * dt * dt; s.y += vy + (95 + b.vy * 0.9 + flap * 5) * dt * dt;
      }
      for (let pass = 0; pass < 6; pass++) {
        scarf[0].x = kx; scarf[0].y = ky;
        for (let i = 1; i < KNOTS; i++) {
          const a = scarf[i - 1], s = scarf[i], dx = s.x - a.x, dy = s.y - a.y, d = Math.hypot(dx, dy) || 1, k = (d - GAP) / d / (i === 1 ? 1 : 2);
          s.x -= dx * k; s.y -= dy * k;
          if (i > 1) { a.x += dx * k; a.y += dy * k; }
          s.y = Math.min(s.y, -1);            // never below the path
        }
      }

      spin += (-swing * 42 - spin * 2.6 - (b.vx - lastVx) * 0.05 / Math.max(dt, 0.001) * 0.16 + (calm ? 0 : Math.sin(time * 1.1) * 0.9)) * dt;
      swing = Math.max(-1, Math.min(1, swing + spin * dt));
      lastVx = b.vx;
    },

    /** Draws at whole pixels: `at` is the camera's left edge, `floor` the path's row on screen. */
    draw(g: CanvasRenderingContext2D, b: Body, at: number, floor: number) {
      const r = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
      const X = Math.round(b.x) - at, Y = Math.round(floor - b.y), wide = Math.max(6, Math.round(17 - b.y * 0.2));
      r(X - (wide >> 1), floor, wide, 2, 'rgb(28 18 51 / .5)');
      g.drawImage(art.traveller, frame * T.w, row * T.h, T.w, T.h, X - FX, Y - FY, T.w, T.h);

      const dots: [number, number, number][] = [];
      for (let i = 1; i < KNOTS; i++) {
        const a = scarf[i - 1], s = scarf[i], n = Math.max(1, Math.ceil(Math.hypot(s.x - a.x, s.y - a.y)));
        for (let k = 0; k < n; k++) dots.push([Math.round(a.x + ((s.x - a.x) * k) / n) - at - 1, Math.round(floor + a.y + ((s.y - a.y) * k) / n) - 1, i]);
      }
      for (const [x, y] of dots) r(x - 1, y - 1, 4, 4, INK);
      for (const [x, y, i] of dots) { r(x, y, 2, 1, SCARF[i % 4]); r(x, y + 1, 2, 1, '#d97a30'); }

      const [hx, hy] = anchor(2, b), lx = Math.round(hx + Math.sin(swing) * 8) - at, ly = Math.round(floor + hy + Math.cos(swing) * 8), L = scene.sprites.lantern;
      r(Math.round((hx - at + lx) / 2), ly - 6, 1, 3, INK);
      r(lx - 3, ly - 4, 7, 9, INK);
      g.drawImage(art.lantern, (Math.floor(time * 5) % 2) * L.w, 0, L.w, 9, lx - 6, ly - 4, L.w, 9);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 + 0.06 * Math.sin(time * 6.3);
      g.drawImage(glow, lx - (glow.width >> 1), ly - (glow.height >> 1));
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    },
  };
}
