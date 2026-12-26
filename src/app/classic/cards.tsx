import type { AiExperiment, Project } from '@/content/portfolio';
import { InView } from './InView';
import { Screen } from '@/components/Screen';
import { Sketch } from '@/components/Sketch';

/** Half sketch, half screenshot printed in ink; hovering wipes in the true colours. */
export function ProjectCard({ project: p, i, heading: H = 'h3' }: { project: Project; i: number; heading?: 'h2' | 'h3' }) {
  return (
    <article className="detail">
      <InView className="fig">
        <span className="dim" aria-hidden="true"><i /><span>1600 px</span><b /></span>
        <div className="browser">
          <div className="dots" aria-hidden="true"><i /><i /><i /></div>
          {p.image ? (
            <Screen image={p.image} lines={p.lines} dark={p.dark} alt={`Screenshot of ${p.title}`} sizes="(max-width: 720px) 85vw, 560px" />
          ) : (
            <div className="screen"><Sketch i={i} /></div>
          )}
        </div>
      </InView>
      <div className="cap">
        <div className="main">
          <span className="mono">Detail {String.fromCharCode(65 + (i % 26))}, {p.year}</span>
          <H>{p.title}</H>
          <p>{p.desc}</p>
        </div>
        <div className="meta">
          <span className="mono">{p.stack.map(s => <span key={s}>{s}<br /></span>)}</span>
          <div className="links">
            {p.links.live && <a href={p.links.live} target="_blank" rel="noreferrer">Live site</a>}
            {p.links.source && <a href={p.links.source} target="_blank" rel="noreferrer">Source</a>}
          </div>
        </div>
      </div>
    </article>
  );
}

/** Pictures are printed in the sheet's own ink; hovering wipes in the true colours. */
export function AiCard({ item: a, i, heading: H = 'h3' }: { item: AiExperiment; i: number; heading?: 'h2' | 'h3' }) {
  return (
    <article className="entry">
      {a.image
        ? <InView className="print"><Screen image={a.image} dark={a.dark} wide alt={`Screenshot of ${a.title}`} sizes="(max-width: 720px) 85vw, 420px" /></InView>
        : <div className="print"><Sketch i={i} /></div>}
      <div className="body">
        <span className="stamp">{a.status}</span>
        <H>{a.title}</H>
        <p>{a.desc}</p>
        {a.stack.length > 0 && <p className="mono uses">Uses {a.stack.join(', ')}</p>}
      </div>
      {(a.links?.live || a.links?.source) && (
        <div className="foot">
          {a.links.live && <a href={a.links.live} target="_blank" rel="noreferrer">Live site</a>}
          {a.links.source && <a href={a.links.source} target="_blank" rel="noreferrer">Source</a>}
        </div>
      )}
    </article>
  );
}
