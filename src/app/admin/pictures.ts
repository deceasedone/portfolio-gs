// Runs in the browser: fits and shrinks an uploaded picture, and traces a line drawing from it.

/** Outlines of everything in the picture, as white on transparent. The site uses it as a mask, so it takes each theme's ink colour. */
function trace(src: ImageData): ImageData {
  const { width: w, height: h, data } = src;
  const n = w * h, mag = new Float32Array(n), dir = new Uint8Array(n), line = new Float32Array(n);

  // Light blur per channel, so photos don't turn into noise
  const ch = [0, 1, 2].map(c => {
    const out = new Float32Array(n);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, at = (d: number) => data[(i + d) * 4 + c];
      out[i] = (4 * at(0) + 2 * (at(-1) + at(1) + at(-w) + at(w)) + at(-w - 1) + at(-w + 1) + at(w - 1) + at(w + 1)) / 16;
    }
    return out;
  });

  // Strongest edge across the three channels, and which way it runs
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
    const i = y * w + x;
    for (const a of ch) {
      const gx = a[i - w + 1] + 2 * a[i + 1] + a[i + w + 1] - a[i - w - 1] - 2 * a[i - 1] - a[i + w - 1];
      const gy = a[i + w - 1] + 2 * a[i + w] + a[i + w + 1] - a[i - w - 1] - 2 * a[i - w] - a[i - w + 1];
      const m = Math.hypot(gx, gy);
      if (m > mag[i]) { mag[i] = m; dir[i] = Math.round(((Math.atan2(gy, gx) + Math.PI) / Math.PI) * 4) % 4; }
    }
  }

  // Keep only the crest of each edge, so lines come out thin
  const step = [1, w + 1, w, w - 1];
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
    const i = y * w + x, d = step[dir[i]];
    if (mag[i] > mag[i - d] && mag[i] >= mag[i + d]) line[i] = Math.min(1, Math.max(0, (mag[i] - 26) / 90));
  }

  const out = new ImageData(w, h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    const a = Math.max(line[i], 0.3 * Math.max(line[i - 1], line[i + 1], line[i - w], line[i + w])); // soften and thicken a little
    out.data.set([255, 255, 255, a * 255], i * 4);
  }
  return out;
}

/** Fits the whole picture into w x h. Any space left over is filled with a soft, blurred copy of it. */
function draw(img: ImageBitmap, w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  const place = (s: number) => ctx.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s);
  const cover = Math.max(w / img.width, h / img.height), contain = Math.min(w / img.width, h / img.height);
  if (cover / contain < 1.03) { place(cover); return { canvas, ctx }; } // already the right shape, give or take a few pixels
  ctx.filter = `blur(${Math.round(w / 30)}px)`;
  place(cover * 1.2); // oversized, so the blur has no pale edge
  ctx.filter = 'none';
  place(contain);
  return { canvas, ctx };
}

const blob = (c: HTMLCanvasElement, type: string, q?: number) =>
  new Promise<Blob>((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('Could not read that picture.'))), type, q));

/** True when the picture is mostly dark, so the Blueprint look knows not to invert it. */
function isDark(img: ImageBitmap) {
  const { data } = draw(img, 32, 18).ctx.getImageData(0, 0, 32, 18);
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  return sum / (data.length / 4) < 100;
}

export async function preparePictures(kind: 'projects' | 'ai', file: File): Promise<FormData> {
  const img = await createImageBitmap(file).catch(() => { throw new Error('That file is not a picture this browser can open. Try a PNG or JPG.'); });
  const form = new FormData();
  form.set('dark', isDark(img) ? 'yes' : 'no');
  if (kind === 'ai') {
    form.set('image', await blob(draw(img, 1200, 600).canvas, 'image/webp', 0.88), 'image.webp');
    return form;
  }
  form.set('image', await blob(draw(img, 1600, 900).canvas, 'image/webp', 0.88), 'image.webp');
  const { canvas, ctx } = draw(img, 960, 540);
  ctx.putImageData(trace(ctx.getImageData(0, 0, 960, 540)), 0, 0);
  form.set('lines', await blob(canvas, 'image/webp', 0.8), 'lines.webp');
  return form;
}
