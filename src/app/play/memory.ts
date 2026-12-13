// What a visitor has found, kept in their own browser so the stars are still lit when they come back.
import { useSyncExternalStore } from 'react';

type Memory = { seen: ReadonlySet<string>; ended: boolean }; // ended: the all-stars ending has played

const KEY = 'pf-valley', NOTHING: Memory = { seen: new Set(), ended: false };
const listeners = new Set<() => void>();
let now: Memory | null = null;

function load(): Memory {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (Array.isArray(saved?.seen)) return { seen: new Set(saved.seen.filter((s: unknown) => typeof s === 'string')), ended: !!saved.ended };
  } catch {} // private mode or a damaged entry: start fresh
  return NOTHING;
}
const read = () => (now ??= load());
const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };

function save(next: Memory) {
  now = next;
  try {
    if (next === NOTHING) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, JSON.stringify({ seen: [...next.seen], ended: next.ended }));
  } catch {}
  listeners.forEach(cb => cb());
}

export const useMemory = () => useSyncExternalStore(subscribe, read, () => NOTHING);
export const remember = (id: string) => { if (!read().seen.has(id)) save({ ...read(), seen: new Set(read().seen).add(id) }); };
export const rememberEnding = () => save({ ...read(), ended: true });
export const forget = () => save(NOTHING);
