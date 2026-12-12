'use client';

/* eslint-disable @next/next/no-img-element -- local-only tool, no need to optimise its thumbnails */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { AiExperiment, Project } from '@/content/portfolio';
import type { Kind } from './files';
import { preparePictures } from './pictures';

type Item = Project | AiExperiment;
type Lists = { projects: Project[]; ai: AiExperiment[] };
const NAMES = { projects: { one: 'project', tab: 'Projects', page: '/classic/projects' }, ai: { one: 'experiment', tab: 'AI Lab', page: '/classic/ai-lab' } };

// Plain requests rather than Server Actions: saving changes a content file, and the dev server's
// refresh can swallow a Server Action's reply.
async function post<T>(form: FormData): Promise<T> {
  const res = await fetch('/admin/save', { method: 'POST', body: form });
  const body = await res.json().catch(() => ({ error: 'Is the dev server still running?' }));
  if (!res.ok) throw new Error(body.error);
  return body;
}
function saveList(kind: Kind, items: Item[]) {
  const form = new FormData();
  form.set('kind', kind);
  form.set('items', JSON.stringify(items));
  return post<Item[]>(form);
}
function savePictures(kind: Kind, id: string, form: FormData) {
  form.set('kind', kind);
  form.set('id', id);
  return post<{ image: string; dark: boolean; lines?: string }>(form);
}

const slug = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'item';

export function Editor({ projects, ai }: Lists) {
  const [lists, setLists] = useState<Lists>({ projects, ai });
  const [kind, setKind] = useState<Kind>('projects');
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  const [note, setNote] = useState<{ text: string; bad?: boolean }>({ text: '' });
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState<number | null>(null);
  const drag = useRef<number | null>(null);
  const items: Item[] = lists[kind];
  const name = NAMES[kind];

  async function save(next: Item[], done: string) {
    const before = lists;
    setLists({ ...lists, [kind]: next });
    setBusy(true);
    try {
      const saved = await saveList(kind, next);
      setLists(l => ({ ...l, [kind]: saved }));
      setNote({ text: done });
      return true;
    } catch (e) {
      setLists(before);
      setNote({ text: `Not saved. ${e instanceof Error ? e.message : ''}`, bad: true });
      return false;
    } finally { setBusy(false); }
  }

  function moveTo(from: number, to: number) {
    if (to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    save(next, `Moved ${items[from].title} to position ${to + 1}.`);
  }

  const current = editing === 'new' ? undefined : items.find(i => i.id === editing);

  return (
    <div className="drafting admin">
      <header>
        <h1>Edit portfolio</h1>
        <p>Changes save to this project straight away. To put them on the live site, commit and push.</p>
      </header>

      <div className="bar">
        <div className="seg" role="group" aria-label="List">
          {(Object.keys(NAMES) as Kind[]).map(k => (
            <button key={k} type="button" aria-pressed={k === kind} onClick={() => { setKind(k); setEditing(null); setNote({ text: '' }); }}>{NAMES[k].tab}</button>
          ))}
        </div>
        <button type="button" className="primary" onClick={() => setEditing('new')}>Add {name.one}</button>
        <span className={note.bad ? 'note bad' : 'note'} role="status">{busy ? 'Saving…' : note.text}</span>
        <a href="/classic" target="_blank">Open homepage</a>
        <a href={name.page} target="_blank">Open all {name.tab === 'AI Lab' ? 'experiments' : 'projects'}</a>
      </div>

      <div className="cols">
        <div>
          <p className="hint">Drag to reorder. This order is used on the homepage and the &ldquo;view all&rdquo; page.</p>
          <ol className="list">
            {items.map((item, i) => (
              <li key={item.id} draggable={!busy} className={[editing === item.id && 'on', over === i && 'over'].filter(Boolean).join(' ')}
                onDragStart={e => { drag.current = i; e.dataTransfer.effectAllowed = 'move'; }}
                onDragOver={e => { e.preventDefault(); if (over !== i) setOver(i); }}
                onDragEnd={() => { drag.current = null; setOver(null); }}
                onDrop={e => { e.preventDefault(); if (drag.current !== null) moveTo(drag.current, i); setOver(null); }}>
                <span className="grip" aria-hidden="true" />
                {item.image ? <img src={item.image} alt="" /> : <span className="noimg">No image</span>}
                <button type="button" className="name" onClick={() => setEditing(item.id)}>{item.title}<small>{'year' in item ? item.year : item.status}</small></button>
                <label><input type="checkbox" checked={item.home} disabled={busy}
                  onChange={e => { const home = e.target.checked; save(items.map(x => (x.id === item.id ? { ...x, home } : x)), home ? `${item.title} now shows on the homepage.` : `${item.title} is only on the "view all" page now.`); }} /> Homepage</label>
                <span className="arrows">
                  <button type="button" aria-label={`Move ${item.title} up`} disabled={busy || i === 0} onClick={() => moveTo(i, i - 1)}>↑</button>
                  <button type="button" aria-label={`Move ${item.title} down`} disabled={busy || i === items.length - 1} onClick={() => moveTo(i, i + 1)}>↓</button>
                </span>
              </li>
            ))}
          </ol>
          {!items.length && <p className="hint">Nothing here yet. Add your first {name.one}.</p>}
        </div>

        {editing === null ? (
          <p className="pick">Choose {kind === 'ai' ? 'an experiment' : 'a project'} to edit, or add a new one.</p>
        ) : (
          <ItemForm key={`${kind}-${editing}`} kind={kind} item={current} busy={busy}
            onCancel={() => setEditing(null)}
            onDelete={async () => {
              if (!current || !confirm(`Delete "${current.title}" and its picture?`)) return;
              if (await save(items.filter(i => i.id !== current.id), `Deleted ${current.title}.`)) setEditing(null);
            }}
            onSave={async (draft, picture) => {
              let id = current?.id ?? slug(draft.title);
              if (!current) for (let n = 2, base = id; items.some(i => i.id === id); n++) id = `${base}-${n}`;
              let full = { ...draft, id } as Item;
              if (picture) {
                setBusy(true);
                try { full = { ...full, ...(await savePictures(kind, id, await preparePictures(kind, picture))) }; }
                catch (e) { setNote({ text: `Not saved. ${e instanceof Error ? e.message : ''}`, bad: true }); setBusy(false); return; }
              }
              const next = current ? items.map(i => (i.id === id ? full : i)) : [full, ...items];
              if (await save(next, current ? `Saved ${full.title}.` : `Added ${full.title} at the top.`)) setEditing(id);
            }} />
        )}
      </div>
    </div>
  );
}

type FormProps = {
  kind: Kind; item?: Item; busy: boolean;
  onSave: (draft: Omit<Project, 'id'> | Omit<AiExperiment, 'id'>, picture: File | null) => void;
  onDelete: () => void; onCancel: () => void;
};

function ItemForm({ kind, item, busy, onSave, onDelete, onCancel }: FormProps) {
  const [picture, setPicture] = useState<{ file: File; url: string } | null>(null);
  const [pasteNote, setPasteNote] = useState('');
  useEffect(() => () => { if (picture) URL.revokeObjectURL(picture.url); }, [picture]);

  const choose = (file: File) => { setPicture({ file, url: URL.createObjectURL(file) }); setPasteNote(''); };

  // Ctrl+V anywhere while the form is open
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const file = [...(e.clipboardData?.files ?? [])].find(f => f.type.startsWith('image/'));
      const typing = (e.target as HTMLElement).closest?.('input, textarea') && e.clipboardData?.getData('text/plain');
      if (!file || typing) return; // copied text (some apps attach a picture of it) still goes into the field
      e.preventDefault();
      choose(file);
    };
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, []);

  async function pasteButton() {
    try {
      for (const item of await navigator.clipboard.read()) {
        const type = item.types.find(t => t.startsWith('image/'));
        if (type) return choose(new File([await item.getType(type)], 'pasted', { type }));
      }
      setPasteNote('There is no picture on your clipboard. Copy or snip one first.');
    } catch {
      setPasteNote('The browser blocked clipboard access. Press Ctrl+V instead.');
    }
  }

  const project = kind === 'projects' ? (item as Project | undefined) : undefined;
  const ai = kind === 'ai' ? (item as AiExperiment | undefined) : undefined;

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget), s = (k: string) => String(f.get(k) ?? '').trim();
    const base = { title: s('title'), desc: s('desc'), stack: s('stack').split(',').map(x => x.trim()).filter(Boolean), links: { live: s('live'), source: s('source') }, image: item?.image, dark: item?.dark, home: item?.home ?? true };
    onSave(kind === 'ai'
      ? { ...base, status: s('status') as AiExperiment['status'] }
      : { ...base, year: Number(s('year')), lines: project?.lines }, picture?.file ?? null);
  }

  const shown = picture?.url ?? item?.image;
  return (
    <form onSubmit={submit}>
      <h2>{item ? `Edit ${item.title}` : kind === 'ai' ? 'New experiment' : 'New project'}</h2>

      <label className="drop" onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) choose(f); }}>
        {shown ? <img src={shown} alt="" className={kind} /> : <span className={`empty ${kind}`}>Click to choose a picture, drop one here, or paste it</span>}
        <span className="mono">{kind === 'ai' ? 'Any shape works, the whole picture is shown. Twice as wide as tall fills the card.' : 'Any shape works, the whole picture is shown. 16:9 fills the card. The line drawing is traced for you.'}</span>
        <input type="file" accept="image/*" onChange={e => { const f = e.target.files?.[0]; if (f) choose(f); }} />
      </label>
      <div className="paste">
        <button type="button" onClick={pasteButton}>Paste image</button>
        <span role="status">{pasteNote || 'or press Ctrl+V'}</span>
      </div>

      <div className="two">
        <label>Title<input name="title" required defaultValue={item?.title} /></label>
        {kind === 'ai'
          ? <label>Status<select name="status" defaultValue={ai?.status ?? 'Experiment'}><option>Live</option><option>Prototype</option><option>Experiment</option></select></label>
          : <label>Year<input name="year" type="number" min="2000" max="2100" required defaultValue={project?.year ?? new Date().getFullYear()} /></label>}
      </div>
      <label>Description<textarea name="desc" rows={3} required defaultValue={item?.desc} /></label>
      <label>Built with, separated by commas<input name="stack" defaultValue={item?.stack.join(', ')} /></label>
      <div className="two">
        <label>Live site link<input name="live" defaultValue={item?.links?.live} placeholder="Leave empty to hide" /></label>
        <label>Source link<input name="source" defaultValue={item?.links?.source} placeholder="Leave empty to hide" /></label>
      </div>
      <div className="actions">
        <button type="submit" className="primary" disabled={busy}>{item ? 'Save' : kind === 'ai' ? 'Add experiment' : 'Add project'}</button>
        <button type="button" onClick={onCancel}>Close</button>
        {item && <button type="button" className="danger" disabled={busy} onClick={onDelete}>Delete</button>}
      </div>
    </form>
  );
}
