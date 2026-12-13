// The valley's sound, made live with Web Audio so there is nothing to download: an evening (wind, water, crickets), a
// slow music box over soft chords that never repeats exactly, and small sounds for what you do.
export type Cue = 'open' | 'pick' | 'put' | 'star' | 'jump' | 'launch' | 'burst' | 'finale';

const BAR = 3.6; // seconds
const CHORDS = [[50, 57, 62, 66], [47, 54, 57, 62], [43, 50, 59, 66], [45, 52, 57, 62], [50, 57, 64, 66], [47, 54, 62, 69], [40, 52, 59, 67], [45, 57, 62, 64]];
const SCALE = [69, 71, 74, 76, 78, 81, 83, 86]; // D major without its 4th and 7th: no wrong notes
const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);
const hash = (a: number, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/** Builds the instruments on any audio context. Kept apart from the on/off switch so it can be rendered offline and checked. */
export function buildSound(ctx: BaseAudioContext) {
  const gain = (v: number, to: AudioNode) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -14; limiter.ratio.value = 6;
  limiter.connect(ctx.destination);
  const master = gain(0, limiter), dry = gain(1, master), wet = gain(0.55, master);

  const noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), n = noise.getChannelData(0);
  for (let i = 0, low = 0; i < n.length; i++) { low = low * 0.985 + (Math.random() * 2 - 1) * 0.015; n[i] = low * 7; }
  const fade = ctx.sampleRate / 4;
  for (let i = 0; i < fade; i++) n[i] = n[i] * (i / fade) + n[n.length - 1 - i] * (1 - i / fade); // no click where it loops

  // A wide, soft echo
  const room = ctx.createBuffer(2, ctx.sampleRate * 2.6, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = room.getChannelData(c);
    for (let i = 0, low = 0; i < d.length; i++) { const t = i / d.length; low += (Math.random() * 2 - 1 - low) * (0.5 - 0.42 * t); d[i] = low * (1 - t) ** 3.2 * 0.5; }
  }
  const echo = ctx.createConvolver();
  echo.buffer = room;
  echo.connect(wet);

  const hiss = (type: BiquadFilterType, freq: number, q: number, level: number, to: AudioNode, from: number, long?: number) => {
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = gain(level, to);
    src.buffer = noise; src.loop = true; src.playbackRate.value = 0.8 + Math.random() * 0.4;
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    src.connect(f).connect(g);
    src.start(from);
    if (long) src.stop(from + long);
    return { f, g };
  };
  const tone = (type: OscillatorType, freq: number, at: number, long: number, to: AudioNode) => {
    const o = ctx.createOscillator();
    o.type = type; o.frequency.value = freq;
    o.connect(to); o.start(at); o.stop(at + long);
    return o;
  };
  const side = (pan: number, to: AudioNode) => { const p = ctx.createStereoPanner(); p.pan.value = pan; p.connect(to); return p; };

  /** One plucked metal tongue, like a music box. */
  const pluck = (note: number, at: number, level: number, pan = 0) => {
    const out = side(pan, dry), send = gain(0.7, echo);
    for (const [times, amount, long] of [[1, 1, 1.7], [3.01, 0.22, 0.35], [5.4, 0.07, 0.12]]) {
      const g = ctx.createGain();
      g.connect(out); g.connect(send);
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(level * amount, at + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, at + long);
      tone('sine', hz(note) * times, at, long + 0.05, g);
    }
  };
  const pad = (notes: number[], at: number, long: number, level: number) => {
    const f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'lowpass'; f.frequency.value = 620;
    f.connect(g); g.connect(dry); g.connect(echo);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(level, at + long * 0.4);
    g.gain.linearRampToValueAtTime(0, at + long);
    for (const note of notes) for (const off of [-4, 4]) tone('triangle', hz(note), at, long + 0.05, f).detune.value = off;
  };

  return {
    master,
    evening(at: number) {
      const wind = hiss('lowpass', 340, 0.4, 0.04, dry, at), water = hiss('bandpass', 700, 0.7, 0.013, dry, at);   // well under the tune
      for (const [param, speed, depth] of [[wind.g.gain, 0.07, 0.022], [wind.f.frequency, 0.05, 130], [water.g.gain, 0.19, 0.008]] as const) {
        const lfo = ctx.createOscillator(), d = ctx.createGain();
        lfo.frequency.value = speed; d.gain.value = depth;
        lfo.connect(d).connect(param);
        lfo.start(at);
      }
    },

    /** One bar of the endless tune, with the crickets that go with it. */
    bar(i: number, at: number) {
      const chord = CHORDS[i % CHORDS.length], rest = i % 8 === 7;
      pad(chord, at, BAR * 1.5, 0.034);
      pluck(chord[0], at, 0.05, -0.2);
      let step = 2 + Math.floor(hash(i, 1) * 4);
      [0, 1, 2, 2.5, 3].forEach((beat, k) => {
        if (hash(i, k + 5) > [0.9, 0.45, 0.6, 0.35, 0.4][k] * (rest ? 0.3 : 1)) return;
        step = Math.max(0, Math.min(SCALE.length - 1, step + Math.round((hash(i, k + 20) - 0.5) * 4)));
        pluck(SCALE[step], at + (beat / 4) * BAR + hash(i, k + 40) * 0.03, 0.075 + hash(i, k + 60) * 0.03, hash(i, k + 80) * 0.8 - 0.4);
      });
      for (const [k, freq, pan] of [[0, 4180, -0.7], [1, 4620, 0.65]]) for (let c = 0; c < 2; c++) {
        if (hash(i * 2 + c, k + 100) < 0.35) continue;
        const from = at + ((c + hash(i, k * 3 + c + 110)) * BAR) / 2, g = ctx.createGain();
        g.gain.setValueAtTime(0, from);
        g.connect(side(pan, dry));
        for (let p = 0; p < 4; p++) { g.gain.linearRampToValueAtTime(0.008, from + p * 0.062 + 0.012); g.gain.linearRampToValueAtTime(0, from + p * 0.062 + 0.045); }
        tone('sine', freq, from, 0.3, g);
      }
    },

    cue(name: Cue, at: number, n = 0) {
      const play = (notes: number[], gap: number, level: number) => notes.forEach((note, k) => pluck(note, at + k * gap, level, (k / notes.length) * 0.6 - 0.3));
      if (name === 'open') play([62, 69], 0.07, 0.12);
      if (name === 'pick') play([78, 81], 0.06, 0.1);
      if (name === 'put') play([74, 69], 0.06, 0.08);
      if (name === 'star') play([[74, 78, 81, 86, 90], [71, 74, 78, 83, 86], [69, 74, 78, 81, 86]][n % 3], 0.075, 0.12);
      if (name === 'jump') {
        const g = ctx.createGain(), o = tone('sine', 300, at, 0.16, g);
        g.connect(dry);
        o.frequency.exponentialRampToValueAtTime(560, at + 0.12);
        g.gain.setValueAtTime(0.045, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.15);
      }
      if (name === 'launch') {
        const { f, g } = hiss('bandpass', 260, 0.8, 0, echo, at, 3);
        f.frequency.setValueAtTime(260, at); f.frequency.linearRampToValueAtTime(900, at + 2.6);
        g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.5, at + 0.5); g.gain.linearRampToValueAtTime(0, at + 2.8);
        play([57, 64, 69], 0.16, 0.08);
      }
      if (name === 'burst') {
        const pan = side(hash(n, 3) * 1.4 - 0.7, dry), boom = ctx.createGain();
        boom.connect(pan); boom.connect(echo);
        const low = tone('sine', 96, at, 0.6, boom);
        low.frequency.setValueAtTime(96, at); low.frequency.exponentialRampToValueAtTime(42, at + 0.4);
        boom.gain.setValueAtTime(0.3, at); boom.gain.exponentialRampToValueAtTime(0.0001, at + 0.55);
        const crackle = hiss('highpass', 2400, 0.5, 0, pan, at, 1.3).g.gain;
        crackle.setValueAtTime(0, at);
        for (let k = 0; k < 16; k++) { const s = at + 0.1 + (k + hash(n, k)) * 0.06; crackle.setTargetAtTime(1.6 * (1.1 - (s - at)), s, 0.002); crackle.setTargetAtTime(0, s + 0.008, 0.012); }
      }
      if (name === 'finale') { play([50, 57, 62, 66, 69, 74, 78, 81, 86, 90], 0.11, 0.13); pad([50, 57, 62, 66, 69], at, 9, 0.05); }
    },
  };
}

/** The switch. Create it from a click, because browsers keep pages silent until then. */
export function createSound() {
  const ctx = new AudioContext(), sound = buildSound(ctx);
  let next = 0, i = 0, timer = 0, off = 0, on = false;
  const fill = () => { while (next < ctx.currentTime + 2.5) { sound.bar(i++, next); next += BAR; } }; // always a little ahead
  const hush = () => { if (document.hidden) void ctx.suspend(); else if (on) void ctx.resume(); };
  document.addEventListener('visibilitychange', hush);
  sound.evening(0);

  return {
    turn(to: boolean) {
      const now = ctx.currentTime, level = sound.master.gain;
      on = to;
      clearTimeout(off); clearInterval(timer);
      level.cancelScheduledValues(now);
      level.setValueAtTime(level.value, now);
      level.linearRampToValueAtTime(to ? 0.9 : 0, now + (to ? 1.8 : 0.5));
      if (to) { void ctx.resume(); next = Math.max(next, now + 0.4); fill(); timer = window.setInterval(fill, 500); }
      else off = window.setTimeout(() => void ctx.suspend(), 700);
    },
    cue(name: Cue, n?: number) { if (on) sound.cue(name, ctx.currentTime + 0.02, n); },
    close() { clearInterval(timer); clearTimeout(off); document.removeEventListener('visibilitychange', hush); void ctx.close(); },
  };
}
export type Sound = ReturnType<typeof createSound>;
