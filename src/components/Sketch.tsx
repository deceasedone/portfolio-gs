import type { ReactNode } from 'react';

const R = ({ x, y, w, h, n }: { x: number; y: number; w: number; h: number; n: number }) =>
  <rect x={x} y={y} width={w} height={h} rx={4} pathLength={1} style={{ ['--n' as string]: n }} />;
const P = ({ d, n, accent }: { d: string; n: number; accent?: boolean }) =>
  <path d={d} pathLength={1} className={accent ? 'acc' : undefined} style={{ ['--n' as string]: n }} />;

const DRAWINGS: ReactNode[] = [
  <><R x={30} y={30} w={130} h={210} n={0} /><R x={180} y={30} w={270} h={95} n={1} /><R x={180} y={145} w={125} h={95} n={2} /><R x={325} y={145} w={125} h={95} n={3} /><P d="M198 105 L240 78 L282 92 L330 58 L376 72 L432 46" n={4} accent /></>,
  <><P d="M240 55 a80 80 0 1 1 0 160 a80 80 0 1 1 0 -160" n={0} /><P d="M240 90 a45 45 0 1 1 0 90 a45 45 0 1 1 0 -90" n={1} /><P d="M30 220 L130 150 L200 185 L310 95 L450 130" n={2} accent /></>,
  <><R x={30} y={30} w={420} h={42} n={0} /><R x={30} y={92} w={128} h={148} n={1} /><R x={176} y={92} w={128} h={148} n={2} /><R x={322} y={92} w={128} h={148} n={3} /><P d="M46 51 H190" n={4} accent /></>,
  <><R x={30} y={30} w={190} h={30} n={0} /><R x={30} y={72} w={115} h={14} n={1} /><P d="M30 230 V110 M30 230 H450" n={2} /><P d="M48 210 H120 V170 H196 V124 H272 V190 H350 V150 H440" n={3} accent /></>,
];

/** Stands in for a missing picture: a wireframe that keeps drawing itself. Styled in globals.css. */
export function Sketch({ i }: { i: number }) {
  return (
    <svg className="sketch" viewBox="0 0 480 270" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {DRAWINGS[i % DRAWINGS.length]}
    </svg>
  );
}
