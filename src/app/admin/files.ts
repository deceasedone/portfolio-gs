// File writes for the editor. Only called from save/route.dev.ts, which exists only under `npm run dev`.
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { AiExperiment, Project } from '@/content/portfolio';

export type Kind = 'projects' | 'ai';

const KINDS: Kind[] = ['projects', 'ai'];
const STATUSES = ['Live', 'Prototype', 'Experiment'] as const;
const dataFile = (kind: Kind) => path.join(process.cwd(), 'src', 'content', `${kind}.json`);

function guard(kind: Kind) {
  if (process.env.NODE_ENV !== 'development') throw new Error('The editor only runs locally.');
  if (!KINDS.includes(kind)) throw new Error('Unknown list.');
}

const text = (v: unknown) => String(v ?? '').trim();
const link = (v: unknown) => { const s = text(v); return s === '' || s === '#' || /^https?:\/\//i.test(s) ? s : `https://${s}`; };
const file = (kind: Kind, v: unknown) => { const s = text(v); return new RegExp(`^/${kind}/[a-z0-9-]+\\.(webp|png)$`).test(s) ? s : undefined; };

function clean(kind: Kind, raw: Project | AiExperiment): Project | AiExperiment {
  const id = text(raw.id), title = text(raw.title);
  if (!/^[a-z0-9-]+$/.test(id) || !title) throw new Error('Every item needs a title.');
  const base = { id, title, desc: text(raw.desc), stack: raw.stack.map(text).filter(Boolean), links: { live: link(raw.links?.live), source: link(raw.links?.source) }, image: file(kind, raw.image), dark: raw.dark === true || undefined, home: Boolean(raw.home) };
  if (kind === 'ai') {
    const status = STATUSES.find(s => s === (raw as AiExperiment).status) ?? 'Experiment';
    return { ...base, status };
  }
  const p = raw as Project;
  return { ...base, year: Number(p.year) || new Date().getFullYear(), lines: file(kind, p.lines) };
}

/** Saves a whole list, in order, and removes pictures nothing uses any more. */
export async function saveList(kind: Kind, items: (Project | AiExperiment)[]) {
  guard(kind);
  const next = items.map(i => clean(kind, i));
  if (new Set(next.map(i => i.id)).size !== next.length) throw new Error('Two items have the same id.');

  const pictures = (list: (Project | AiExperiment)[]) => list.flatMap(i => [i.image, 'lines' in i ? i.lines : undefined]).filter((p): p is string => Boolean(p));
  const before = pictures(JSON.parse(await readFile(dataFile(kind), 'utf8')));

  // Write beside the real file, then swap, so a crash can't leave it half written
  const tmp = `${dataFile(kind)}.tmp`;
  await writeFile(tmp, JSON.stringify(next, null, 2) + '\n');
  await rename(tmp, dataFile(kind));

  const keep = new Set(pictures(next));
  for (const p of before) if (!keep.has(p) && file(kind, p)) await unlink(path.join(process.cwd(), 'public', p)).catch(() => {});
  return next;
}

/** Stores a picture (and its traced drawing) under public/ and returns the paths to save with the item. */
export async function savePictures(kind: Kind, id: string, form: FormData): Promise<{ image: string; dark: boolean; lines?: string }> {
  guard(kind);
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error('Bad id.');
  const dir = path.join(process.cwd(), 'public', kind);
  await mkdir(dir, { recursive: true });
  const stamp = Date.now().toString(36); // new name each time, so browsers never show the old picture
  const put = async (field: string, name: string) => {
    const blob = form.get(field);
    if (!(blob instanceof Blob)) return undefined;
    await writeFile(path.join(dir, name), Buffer.from(await blob.arrayBuffer()));
    return `/${kind}/${name}`;
  };
  const image = await put('image', `${id}-${stamp}.webp`);
  if (!image) throw new Error('No picture received.');
  return { image, dark: form.get('dark') === 'yes', lines: await put('lines', `${id}-${stamp}-lines.webp`) };
}
