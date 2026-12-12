'use client';

import { useEffect, useRef, useState } from 'react';

export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try { await navigator.clipboard.writeText(email); setState('done'); } catch { setState('failed'); }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 2200);
  }

  return (
    <div className="mail">
      <a href={`mailto:${email}`}>{email}</a>
      <button type="button" onClick={copy}><span aria-live="polite">{state === 'done' ? 'Copied' : state === 'failed' ? 'Press Ctrl+C' : 'Copy'}</span></button>
    </div>
  );
}
