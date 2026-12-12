import Image from 'next/image';
import type { AiExperiment, Project } from '@/content/portfolio';
import { InView } from './InView';
import { ProjectScreen } from '@/components/ProjectScreen';

/** Half sketch, half screenshot printed in ink; hovering wipes in the true colours. */
export function ProjectCard({ project: p, i }: { project: Project; i: number }) {
  return (
    <article className="detail">
      <InView className="fig">
        <span className="dim" aria-hidden="true"><i /><span>1600 px</span><b /></span>
        <div className="browser">
          <div className="dots" aria-hidden="true"><i /><i /><i /></div>
          {p.image ? (
            <ProjectScreen image={p.image} lines={p.lines} dark={p.dark} title={p.title} />
          ) : (
            <div className="screen blank"><span>Screenshot to come</span></div>
          )}
        </div>
      </InView>
      <div className="cap">
        <div className="main">
          <span className="mono">Detail {String.fromCharCode(65 + (i % 26))}, {p.year}</span>
          <h3>{p.title}</h3>
          <p>{p.desc}</p>
        </div>
        <div className="meta">
          <span className="mono">{p.stack.map(s => <span key={s}>{s}<br /></span>)}</span>
          <div className="links">
            {p.links.live && <a href={p.links.live}>Live site</a>}
            {p.links.source && <a href={p.links.source}>Source</a>}
          </div>
        </div>
      </div>
    </article>
  );
}

/** Pictures are printed in the sheet's own ink, and turn full colour on hover. */
export function AiCard({ item: a }: { item: AiExperiment }) {
  return (
    <article className={a.image ? 'entry' : 'entry plain'}>
      {a.image && <InView className={a.dark ? 'print ink-print dark' : 'print ink-print'}><Image src={a.image} alt="" fill sizes="(max-width: 720px) 85vw, 420px" /></InView>}
      <div className="body">
        <span className="stamp">{a.status}</span>
        <h3>{a.title}</h3>
        <p>{a.desc}</p>
        {a.stack.length > 0 && <p className="mono uses">Uses {a.stack.join(', ')}</p>}
      </div>
    </article>
  );
}
