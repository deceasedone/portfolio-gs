'use client';

import Image from 'next/image';
import { useId, useState } from 'react';

// Back-and-forth strokes of a duster across a 160 x 90 slate. They overlap, so the whole picture ends up clear.
const WIPE = 'M-14 4 C40 -2 110 2 174 10 C120 12 50 14 -14 24 C44 20 116 22 174 32 C116 32 46 36 -14 46 C46 42 114 44 174 54 C114 54 46 58 -14 68 C48 64 114 66 174 76 C118 76 50 80 -14 88 C50 86 116 86 174 92';

type Props = { image: string; lines?: string; dark?: boolean; title: string };

/** Layers for the sketch-to-screenshot effect: traced sketch, ink print, and the true colours under a wipe mask.
 *  Each mode's CSS decides what shows and when the wipe runs. */
export function ProjectScreen({ image, lines, dark, title }: Props) {
  const mask = useId();
  // The colour layer reuses the exact file the browser picked for the <img>, so nothing downloads twice
  const [src, setSrc] = useState<string | null>(null);
  return (
    <div className="screen" data-ready={src ? '' : undefined}>
      {lines && <div className="trace" style={{ maskImage: `url(${lines})`, WebkitMaskImage: `url(${lines})` }} />}
      <div className={dark ? 'photo ink-print dark' : 'photo ink-print'}>
        <Image src={image} alt={`Screenshot of ${title}`} fill sizes="(max-width: 720px) 85vw, 560px" onLoad={e => setSrc(e.currentTarget.currentSrc)} />
      </div>
      <span className="scan" aria-hidden="true" />
      {src && (
        <svg className="colour" viewBox="0 0 160 90" preserveAspectRatio="none" aria-hidden="true">
          <mask id={mask} maskUnits="userSpaceOnUse" x="-4" y="-4" width="168" height="98">
            <path d={WIPE} pathLength={1} fill="none" stroke="#fff" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round" />
          </mask>
          <image href={src} width="160" height="90" preserveAspectRatio="xMidYMin slice" mask={`url(#${mask})`} />
        </svg>
      )}
    </div>
  );
}
