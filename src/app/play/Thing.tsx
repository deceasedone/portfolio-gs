import type { CSSProperties } from 'react';
import scene from './scene.json';

/** One painted object, cut from things.webp. Its size comes from --k in play.css. */
export const Thing = ({ name }: { name: string }) =>
  <span className="thing" aria-hidden="true" style={{ '--i': scene.things.indexOf(name), '--n': scene.things.length } as CSSProperties} />;
