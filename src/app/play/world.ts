// Draws Lantern Valley, Play mode's world: painted layers that slide at different speeds, plus everything that moves.
// All motion is worked out from the time `t`, so nothing is stored between frames.
// The pictures in public/play and scene.json are made by play-art/paint.mjs (outside this site's folder).
import scene from './scene.json';
import type { Spot } from './street';

export const GROUND = scene.GROUND;
export type Art = Record<string, HTMLImageElement>;
export type View = { w: number; h: number; pad: number }; // in art pixels; pad = rows of plain soil under the art for the text

/** Everything that changes as someone plays. Times are in seconds on a clock that always runs. */
export type Live = {
  clock: number;
  litAt: (number | undefined)[];                              // when each star was lit
  sparks: { place: number; star: number; from: number }[];    // on their way up to a star
  lamps: boolean[];                                           // the lantern garden, one per tech group
  sent: number;                                               // when a lantern last went up from the lakeside
  finale: number;                                             // when the all-stars ending began
};
export const FLIGHT = 1.5; // seconds a spark takes to reach its star
export const SHOW = 27;   // seconds the ending lasts
/** The fireworks: seconds into the show, place across the view (0 to 1), height above the lake, colour. */
export const FIREWORKS: [at: number, x: number, up: number, colour: string][] = [
  [2.2, 0.42, 96, '#ffd27a'], [3.4, 0.2, 74, '#8fe6d4'], [4.1, 0.6, 118, '#ff8fb8'], [6, 0.34, 124, '#b8a0ff'], [7.4, 0.78, 84, '#ffd27a'], [8.1, 0.5, 70, '#8fe6d4'],
  [10.2, 0.24, 112, '#ff9a5c'], [11.2, 0.64, 92, '#b8a0ff'], [13, 0.44, 126, '#ff8fb8'], [13.9, 0.14, 88, '#ffd27a'], [15.6, 0.55, 104, '#8fe6d4'], [16.1, 0.36, 82, '#ff9a5c'], [16.6, 0.72, 120, '#ffd27a'],
];
export const AWAY = 11;   // seconds before the lakeside has its next lantern ready
type PlaceArt = { w: number; h: number; stand: number; reach: number; spark: number[]; glows: number[][]; lamps?: number[][]; lantern?: number[] };
export const PLACES: Record<Spot['art'], PlaceArt> = scene.places;

const { H, UP, layers, sprites } = scene, NET = { w: 156, h: 78 };
const PLAIN_SOIL = '#24163c', NIGHT = '#0e1130';
const LIGHTS = ['#ffd27a', '#ff9a5c', '#f06a5a', '#ffe9b0'];

export async function loadArt(): Promise<Art> {
  const entries = await Promise.all(Object.keys(layers).map(async name => {
    const img = new Image();
    img.src = `/play/${name}.webp`;
    await img.decode();
    return [name, img] as const;
  }));
  return Object.fromEntries(entries);
}

const mod = (a: number, n: number) => ((a % n) + n) % n;
const hash = (a: number, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/** A soft glow that thins out in a pixel dither instead of rings. */
export function glowDisc(r: number, colour: string) {
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const c = document.createElement('canvas'), g = c.getContext('2d')!;
  c.width = c.height = r * 2;
  g.fillStyle = colour;
  for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) {
    const v = Math.max(0, 1 - Math.hypot(x + 0.5 - r, y + 0.5 - r) / r) ** 1.9 * 9, a = Math.floor(v + (bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16);
    if (a > 0) { g.globalAlpha = a * 0.075; g.fillRect(x, y, 1, 1); }
  }
  return c;
}

/** Where things stand: the gate has the first place, then one every `slot` px, on a street that loops. */
export function layStreet(count: number) {
  const first = scene.slot / 2;
  return { gate: first, length: Math.ceil((count + 1) / 4) * 4 * scene.slot, at: Array.from({ length: count }, (_, i) => first + (i + 1) * scene.slot) };
}

/** One star per item, wired in columns like a small neural network. */
function makeNet(n: number) {
  const cols = Math.min(4, n), share = [3, 5, 5, 2], counts = cols < 4 ? Array(cols).fill(1) as number[] : share.map(s => Math.max(1, Math.round((s / 15) * n)));
  for (let k = 1; cols === 4 && counts.reduce((a, b) => a + b, 0) !== n; k = 3 - k) counts[k] += counts.reduce((a, b) => a + b, 0) < n ? 1 : -1;
  const start = counts.map((_, c) => counts.slice(0, c).reduce((a, b) => a + b, 0)), edges: [number, number][] = [];
  const nodes = counts.flatMap((k, c) => Array.from({ length: k }, (_, i) => {
    const gap = k < 3 ? 26 : k === 3 ? 22 : 62 / (k - 1);
    return [8 + Math.round((c * 139) / Math.max(1, cols - 1) + (hash(c, i + 3) - 0.5) * 12), 38 + Math.round((i - (k - 1) / 2) * gap + (hash(c + 9, i) - 0.5) * 7), c];
  }));
  for (let c = 0; c < cols - 1; c++) {
    for (let i = 0; i < counts[c]; i++) for (let j = 0; j < counts[c + 1]; j++) if (hash(i + c * 9, j + 40) < 0.58) edges.push([start[c] + i, start[c + 1] + j]);
    for (let j = 0; j < counts[c + 1]; j++) if (!edges.some(e => e[1] === start[c + 1] + j)) edges.push([start[c] + (j % counts[c]), start[c + 1] + j]);
    for (let i = 0; i < counts[c]; i++) if (!edges.some(e => e[0] === start[c] + i)) edges.push([start[c] + i, start[c + 1] + (i % counts[c + 1])]);
  }
  return { nodes, edges };
}

/** The constellation's lines for the given edges, drawn once. */
function netLines({ nodes, edges }: ReturnType<typeof makeNet>, colour: string, show: (a: number, b: number) => boolean) {
  const c = document.createElement('canvas'), g = c.getContext('2d')!;
  c.width = NET.w; c.height = NET.h;
  g.fillStyle = colour;
  for (const [a, b] of edges) {
    if (!show(a, b)) continue;
    const [x0, y0] = nodes[a], [x1, y1] = nodes[b], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 4; i < n - 3; i++) g.fillRect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), 1, 1);
  }
  return c;
}

export function createValley(art: Art, spots: Spot['art'][], stars: number) {
  const lamp = glowDisc(26, '#ffb04c'), small = glowDisc(13, '#ffa64c'), neon = glowDisc(34, '#5fe0d0'), huge = glowDisc(58, '#ffa64c'), street = layStreet(spots.length), net = makeNet(stars);
  const flash = Object.fromEntries([...new Set(FIREWORKS.map(f => f[3]))].map(c => [c, glowDisc(64, c)]));
  const faint = netLines(net, 'rgb(176 160 240 / .26)', () => true);
  let bright = faint, brightFor = '';          // the lines between lit stars, redrawn when another star lights

  /** `walker` runs after the ground and before the nearest grass, so the grass passes in front of them. */
  return function draw(g: CanvasRenderingContext2D, { w, h, pad }: View, cam: number, t: number, live: Live, walker: (base: number) => void) {
    const base = h - pad - H;                 // screen row of the art's top edge
    const moon = Math.round(w * 0.68);
    const show = live.clock - live.finale, party = show >= 0 && show < SHOW;   // the all-stars ending
    const px = (x: number, y: number, ww: number, hh: number, c: string) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), ww, hh); };
    const tile = (name: string, speed: number, y = 0, drift = 0) => {
      const img = art[name];
      for (let x = -mod(Math.floor(cam * speed + drift), img.width); x < w; x += img.width) g.drawImage(img, x, base + y);
    };
    /** Screen x of a point on a layer that repeats every P px; calls fn for each copy in view. */
    const each = (x: number, P: number, speed: number, reach: number, fn: (x: number) => void) => {
      for (let X = mod(x - Math.floor(cam * speed) + reach, P) - reach; X < w + reach; X += P) fn(X);
    };
    const sprite = (name: keyof typeof sprites, frame: number, x: number, y: number) => {
      const s = sprites[name];
      g.drawImage(art[name], frame * s.w, 0, s.w, s.h, Math.round(x - s.w / 2), Math.round(y - s.h / 2), s.w, s.h);
    };
    const glow = (img: HTMLCanvasElement, x: number, y: number, a: number) => {
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = a;
      g.drawImage(img, Math.round(x - img.width / 2), Math.round(y - img.height / 2));
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    };

    // ---- sky ----
    px(0, 0, w, h, NIGHT);
    const skyX = moon - layers.sky.glow;
    g.drawImage(art.sky, skyX, base - UP);
    scene.twinkle.forEach(([x, y, big], i) => {
      const k = Math.sin(t * (0.7 + hash(i) * 1.3) + i * 2.1);
      if (k < 0.2) return;
      px(skyX + x, base + y, 1, 1, '#fff0e0');
      if (big && k > 0.75) { px(skyX + x - 1, base + y, 3, 1, '#c9b8f0'); px(skyX + x, base + y - 1, 1, 3, '#c9b8f0'); px(skyX + x, base + y, 1, 1, '#ffffff'); }
    });
    const netX = Math.round((w < 300 ? w * 0.5 : w * 0.27) - NET.w / 2), netY = Math.round(Math.max(17, base * 0.55 + 10));
    constellation();
    tile('clouds-high', 0.02, 62, 300 + t * 1.1);
    g.drawImage(art.moon, moon - 48, base + 56);
    tile('clouds-low', 0.03, 108, 100 + t * 1.8);
    birds();
    if (party) fireworks();
    lanterns(0);

    // ---- mountains, shore, lake ----
    tile('far', 0.06);
    tile('shore', 0.14);
    g.drawImage(art.lake, skyX, base + scene.lake.y);
    for (let i = 0; i < 54; i++) {             // moonlight on the water, wider toward the viewer
      const slot = Math.floor(t * 2.6 + hash(i) * 9), y = Math.floor(hash(i, 2) * 34), wide = i < 40;
      const x = wide ? moon + (hash(i, slot) - 0.5) * (22 + y * 2.4) : hash(i, slot) * w;
      px(x, base + scene.lake.y + 2 + y, 2 + Math.floor(hash(slot, i) * (3 + y * 0.22)), 1, wide ? (hash(i, 5) < 0.5 ? '#fff3d0' : '#ffd9a0') : '#f2a488');
    }
    lanterns(1);
    if (party) release(0);

    // ---- viaduct, train, town ----
    tile('viaduct', 0.4);
    train();
    tile('town', 0.4);
    const VP = layers.town.w;
    scene.windows.forEach(([x, y, ww, hh], i) => {
      if (hash(i, Math.floor(t / (4 + hash(i) * 7) + hash(i, 1) * 9)) < 0.3) each(x, VP, 0.4, 6, X => px(X, base + y, ww, hh, '#2c1e48'));
    });
    scene.chimneys.forEach(([x, y], i) => each(x, VP, 0.4, 24, X => {
      if (i % 2) return;                       // a thin curl from every other chimney
      for (let k = 0; k < 4; k++) { const a = mod(t * 0.22 + k / 4 + hash(i), 1); g.globalAlpha = 0.55 * (1 - a); sprite('puff', a < 0.45 ? 0 : 1, X + Math.sin(a * 5 + i) * 2 + a * a * 10, base + y - a * 22); }
      g.globalAlpha = 1;
    }));
    if (party) release(1);
    lanterns(2);

    // ---- festival ----
    tile('festival', 0.68);
    const FP = layers.festival.w;
    scene.strings.forEach(([x0, y0, x1, y1, sag], s) => each(x0, FP, 0.68, 160, X => {
      const n = x1 - x0, swing = Math.sin(t * 0.9 + s) * 1.6;
      const at = (i: number) => y0 + ((y1 - y0) * i) / n + (sag + swing) * 4 * (i / n) * (1 - i / n);
      for (let i = 0; i <= n; i++) px(X + i, base + at(i), 1, 1, '#24163c');
      for (let i = 8, k = 0; i < n - 5; i += 10, k++) {
        const y = base + Math.round(at(i)) + 1, c = LIGHTS[(k + s) % 4];
        px(X + i - 2, y, 5, 5, '#8a3a4a'); px(X + i - 1, y, 3, 5, c); px(X + i, y + 1, 1, 3, '#fffbe0');
        if (k % 2 === 0) glow(small, X + i, y + 2, 0.3 + 0.1 * Math.sin(t * 2.3 + k * 1.7 + s));
      }
    }));

    // ---- the path ----
    const GP = layers.ground.w;
    scene.trees.forEach(({ x, name, ox, oy }, i) => each(x, GP, 1, 110, X => {
      const img = art[name], row = 4;          // the crown leans a little more the higher it is
      for (let y = 0; y < img.height; y += row) {
        const lift = Math.max(0, 1 - (y / oy) * 1.35), dx = Math.round(Math.sin(t * 0.85 + i * 1.9 - y * 0.02) * 2.2 * lift);
        g.drawImage(img, 0, y, img.width, row, X - ox + dx, base + GROUND - oy + y, img.width, Math.min(row, img.height - y));
      }
    }));
    const L = street.length, foot = base + GROUND, G = scene.gate;
    each(street.gate, L, 1, G.x + 4, X => {
      g.drawImage(art.gate, X - G.x, foot - G.h + 1);
      G.lanterns.forEach(([dx, dy], i) => {
        const x = X + dx + Math.round(Math.sin(t * 1.1 + i * 1.7)), y = foot + dy + 9;
        px(X + dx, y - 11, 1, 4, '#1c1233'); glow(lamp, x, y, 0.5 + 0.05 * Math.sin(t * 3 + i * 2)); sprite('lantern', 4 + (Math.floor(t * 5 + i) % 2), x, y);
      });
    });
    spots.forEach((name, i) => each(street.at[i], L, 1, 110, X => {
      const p = PLACES[name];
      g.drawImage(art[name], X - (p.w >> 1), foot - p.h + 1);
      p.glows.forEach(([dx, dy, a], k) => glow(lamp, X + dx, foot + dy, a + 0.04 * Math.sin(t * 2.9 + k * 2)));
      p.lamps?.forEach(([dx, dy], k) => {
        if (!live.lamps[k]) return;
        px(X + dx - 3, foot + dy - 3, 7, 7, '#ffb04c'); px(X + dx - 2, foot + dy - 2, 5, 5, '#ffe08a'); px(X + dx - 1, foot + dy - 1, 3, 3, '#fffbe0');
        glow(lamp, X + dx, foot + dy, 0.75 + 0.08 * Math.sin(t * 3.3 + k * 2.2));
      });
      if (p.lantern) skyLantern(X + p.lantern[0], foot + p.lantern[1]);
      if (name === 'machine') {
        glow(neon, X - 6, foot - 54, 0.55 + 0.05 * Math.sin(t * 2.1)); glow(neon, X, foot - 91, 0.4);
        if (t % 1.6 < 0.8) glow(small, X - 14, foot - 104, 0.8);      // the light on its antenna
      }
    }));
    tile('ground', 1);
    if (pad) px(0, h - pad, w, pad, PLAIN_SOIL);
    scene.lamps.forEach(([x, y, tall], i) => each(x, GP, 1, 30, X => {
      glow(lamp, X, base + y, 0.62 + 0.07 * Math.sin(t * 2.7 + i * 4) + 0.04 * Math.sin(t * 9.1 + i));
      if (tall) for (let k = 0; k < 2; k++) { const a = t * (1.7 + k * 0.6) + i * 3 + k * 2.4; px(X + Math.cos(a) * (9 + 3 * Math.sin(a * 0.7)), base + y + Math.sin(a * 1.6) * 7, 1, 1, '#fff3d0'); }
    }));
    for (let i = 0; i < 18; i++) {             // leaves let go of the trees
      const tree = scene.trees[i % scene.trees.length], a = mod(t / 8 + hash(i, 4), 1), fall = 84 * a, turn = Math.floor(t / 8 + hash(i, 4));
      each(tree.x + (hash(i, turn) - 0.5) * 70 + a * 34 + Math.sin(a * 17 + i) * 6, GP, 1, 8, X => sprite('leaf', Math.floor(t * 4 + i) % 4, X, base + GROUND - 4 - 84 + fall));
    }
    walker(base);

    // ---- nearest grass, leaning with the same breeze ----
    for (let y = 222; y < H; y += 4) {
      const img = art.grass, dx = Math.round(Math.sin(t * 1.3 + y * 0.04) * 2 * ((H - y) / 48));
      for (let x = -mod(Math.floor(cam * 1.4), img.width) - img.width; x < w + 4; x += img.width) g.drawImage(img, 0, y, img.width, 4, x + dx, base + y, img.width, 4);
    }

    sparks();

    /** The stars of everything picked up so far, with a signal running through the ones that are joined. */
    function constellation() {
      const isLit = (i: number) => live.litAt[i] !== undefined, key = live.litAt.map(v => (v === undefined ? 0 : 1)).join('');
      if (key !== brightFor) { brightFor = key; bright = netLines(net, 'rgb(255 222 150 / .5)', (a, b) => isLit(a) && isLit(b)); }
      g.drawImage(faint, netX, netY);
      if (key.includes('1')) g.drawImage(bright, netX, netY);
      const beat = t / (party ? 2 : 4.4), pass = Math.floor(beat), phase = (beat - pass) * 4.6;
      net.edges.forEach(([a, b], e) => {
        const [ax, ay, c] = net.nodes[a], [bx, by] = net.nodes[b], u = phase - c - 0.1;
        if (u <= 0 || u >= 0.95 || !isLit(a) || !isLit(b) || hash(e, pass) > (party ? 1 : 0.7)) return;
        for (let k = 0; k < 6; k++) { const v = u - k * 0.028; if (v > 0.04) px(netX + ax + (bx - ax) * v, netY + ay + (by - ay) * v, 1, 1, k < 2 ? '#f4fffa' : k < 4 ? '#8fe6d4' : '#5f8fb8'); }
      });
      net.nodes.forEach(([x, y, c], i) => {
        const X = netX + x, Y = netY + y, lit = live.litAt[i];
        if (lit === undefined) { px(X - 1, Y, 3, 1, '#7c6cba'); px(X, Y - 1, 1, 3, '#7c6cba'); px(X, Y, 1, 1, '#b4a8e6'); return; }
        const age = live.clock - lit, hot = Math.max(0, 1 - Math.abs(phase - c - 0.05) * 3);
        glow(small, X, Y, Math.min(1, 0.42 + hot * 0.3 + Math.max(0, 1 - age) * 0.6 + (party ? 0.25 : 0)));
        if (age < 0.7) for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2, r = 3 + age * 22; px(X + Math.cos(a) * r, Y + Math.sin(a) * r, age < 0.35 ? 2 : 1, age < 0.35 ? 2 : 1, '#ffe89a'); }
        px(X - 3, Y, 7, 1, '#ffd27a'); px(X, Y - 3, 1, 7, '#ffd27a'); px(X - 1, Y - 1, 3, 3, '#fff3c8'); px(X, Y, 1, 1, '#ffffff');
      });
    }

    /** The whole town lets its lanterns go at once: small ones behind the viaduct, larger ones in front. */
    function release(near: 0 | 1) {
      const n = [44, 22][near], span = w + 60, speed = [0.2, 0.45][near];
      for (let i = 0; i < n; i++) {
        const age = show - 0.6 - hash(i, near + 60) * 11, size = near ? 1 + (hash(i, 8) < 0.35 ? 1 : 0) : 0;
        const y = base + 208 - age * (15 + hash(i, near + 70) * 9 + near * 5), x = mod(hash(i, near + 80) * span - cam * speed + Math.sin(age * 0.7 + i) * 6 + age * 1.2, span) - 30;
        if (age < 0 || y < -20) continue;
        g.globalAlpha = Math.min(1, age / 0.8);
        sprite('lantern', size * 2 + (Math.floor(t * 5 + i * 1.7) % 2), x, y);
        glow(size ? lamp : small, x, y, 0.36 * Math.min(1, age / 0.8));
      }
    }

    function fireworks() {
      for (const [at, across, up, colour] of FIREWORKS) {
        const age = show - at, x = across * w, y = base + scene.lake.y - up - Math.max(0, base) * 0.5;   // higher where there is more sky
        if (age < -0.8 || age > 1.9) continue;
        if (age < 0) {                             // climbing
          const p = (age + 0.8) / 0.8, at = y + 110 * (1 - p) ** 1.6;
          px(x + Math.sin(p * 9), at, 2, 3, '#fff3d0'); px(x, at + 5, 1, 3, '#ffb04c');
          continue;
        }
        glow(flash[colour], x, y, Math.max(0, 1 - age / 1.3));
        for (let k = 0; k < 66; k++) {             // three rings of sparks, each with a tail
          const ring = k % 3, a = (k / 66) * Math.PI * 2 + ring * 0.4, reach = [52, 37, 21][ring] * (0.9 + hash(k, at) * 0.2), late = age / (1.15 + hash(k, at + 1) * 0.75);
          if (late > 1 || (late > 0.75 && (k + Math.floor(t * 14)) % 3 === 0)) continue;   // they twinkle out
          for (let back = 4; back >= 0; back--) {
            const q = Math.max(0, age - back * 0.045), r = reach * (1 - (1 - Math.min(1, q / 1.5)) ** 3), s = back || late > 0.6 ? 1 : 2;
            px(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.92 + 13 * q * q, s, s, age < 0.2 ? '#ffffff' : late > 0.8 ? '#c8708a' : back > 2 ? '#8a4a78' : back ? colour : ring === 1 || late < 0.35 ? '#fffbe0' : colour);
          }
        }
      }
    }

    /** The big lantern tied up by the lake, or on its way into the sky. */
    function skyLantern(x: number, y: number) {
      const age = live.clock - live.sent, gone = age >= 0 && age < AWAY - 1.6, up = gone ? 5 * age + 3.4 * age * age : 0;
      const a = age < 0 || gone ? 1 : Math.min(1, (age - AWAY + 1.6) / 1.6); // the next one glows up slowly
      const X = x + (gone ? Math.sin(age * 0.9) * Math.min(14, age * 4) + age * 1.6 : Math.sin(t * 0.8)), Y = y - up + (gone ? 0 : Math.sin(t * 1.4)), s = sprites['sky-lantern'];
      if (Y < -60) return;
      g.globalAlpha = a;
      g.drawImage(art['sky-lantern'], (Math.floor(t * 5) % 2) * s.w, 0, s.w, s.h, Math.round(X - s.w / 2), Math.round(Y - s.h / 2), s.w, s.h);
      g.globalAlpha = 1;
      glow(huge, X, Y + 4, 0.5 * a + 0.04 * Math.sin(t * 4));
    }

    /** A spark leaves the place it was found in and climbs to its star. */
    function sparks() {
      for (const s of live.sparks) {
        const p = Math.min(1, (live.clock - s.from) / FLIGHT), [nx, ny] = net.nodes[s.star], [sx, sy] = PLACES[spots[s.place]].spark;
        each(street.at[s.place], street.length, 1, 400, X => {
          const x0 = X + sx, y0 = base + GROUND + sy, x1 = netX + nx, y1 = netY + ny;
          for (let k = 12; k >= 0; k--) {
            const q = Math.max(0, p - k * 0.016), e = q * q * (3 - 2 * q), x = x0 + (x1 - x0) * e + Math.sin(q * Math.PI) * 26, y = y0 + (y1 - y0) * q ** 1.3 + Math.sin(q * 22) * 2;
            if (k) px(x, y, k < 5 ? 2 : 1, k < 5 ? 2 : 1, k < 4 ? '#ffe89a' : k < 8 ? '#ffb04c' : '#d9657a');
            else { glow(lamp, x, y, 0.8); px(x - 2, y - 1, 5, 3, '#fff3c8'); px(x - 1, y - 2, 3, 5, '#fff3c8'); }
          }
        });
      }
    }

    function birds() {
      const a = mod(t + 34, 46) / 24;          // one flock now and then
      if (a > 1) return;
      for (let i = 0; i < 6; i++) sprite('bird', Math.floor(t * 7 + i * 1.3) % 4, w + 60 - a * (w + 130) + Math.abs(i - 2) * 11 + i * 2, base + 74 + (i - 2) * 7 + Math.sin(t + i) * 2 - a * 16);
    }

    /** Sky lanterns at three distances: small and slow far away, large and quicker up close. */
    function lanterns(size: 0 | 1 | 2) {
      const n = [13, 7, 4][size], speed = [0.1, 0.24, 0.52][size], span = w + 80, rise = [3.4, 5.6, 8.5][size], height = h - pad - 30;
      for (let i = 0; i < n; i++) {
        const y = height - mod(t * rise * (0.8 + hash(i, size) * 0.4) + hash(i, size + 7) * (height + 30), height + 30);
        const x = mod(hash(i, size + 3) * span - cam * speed + t * 0.8 + Math.sin(t * 0.5 + i * 2) * 5, span) - 40;
        glow(size ? lamp : small, x, y, [0.35, 0.3, 0.42][size]);
        sprite('lantern', size * 2 + (Math.floor(t * 5 + i * 1.7) % 2), x, y);
      }
    }

    function train() {
      const img = art.train, { x0, x1, y } = scene.rail, from = x0 - 78, to = x1 + 34, P = layers.viaduct.w;
      const along = mod(t - 1, 46) * 30, lead = from + along;     // where the engine's nose is on the line
      each(from, P, 0.4, to - from + 40, X => {
        for (let k = 0; k < 11; k++) {                             // steam, left hanging where it was made
          const age = mod(t, 0.34) + k * 0.34, sx = lead - 14 - age * 30;
          if (sx > from && sx < to) sprite('puff', Math.min(5, Math.floor(age * 1.7)), X + sx - from - age * 3, base + y - 24 - 9 * Math.sqrt(age * 2));
        }
        if (along > to - from + img.width) return;
        g.save(); g.beginPath(); g.rect(X, 0, to - from, h); g.clip();
        const tx = Math.round(X + along - img.width), ty = base + y - 21;
        g.drawImage(img, tx, ty);
        glow(small, tx + scene.train.lampX, ty + 11, 0.7);
        g.restore();
      });
    }
  };
}
