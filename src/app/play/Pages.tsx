import { CopyEmail } from '@/components/CopyEmail';
import type { Page } from './street';
import { Thing } from './Thing';

/** What you read at the places that have no shelf: the welcome sign, the station and the lakeside. */
export function PageView({ page }: { page: Page }) {
  if (page.kind === 'about') return (
    <div className="words">
      {page.bio.map(p => <p key={p}>{p}</p>)}
      <p className="links"><a className="main" href={page.resume} download>Download résumé</a></p>
    </div>
  );

  if (page.kind === 'trip') return (
    <ol className="trip">
      {page.stops.map(s => (
        <li key={s.when}>
          <div className="head"><Thing name={s.thing} /><div><p className="note">{s.when}</p><h3>{s.title}</h3><p className="org">{s.org}</p></div></div>
          <p>{s.note}</p>
          {s.tools && <p className="with">{s.tools}</p>}
        </li>
      ))}
    </ol>
  );

  return (
    <div className="words">
      <div className="head"><Thing name="letter" /><CopyEmail email={page.email} /></div>
      <dl>{page.links.map(l => <div key={l.label}><dt>{l.label}</dt><dd><a href={l.href} target="_blank" rel="noreferrer">{l.text}</a></dd></div>)}</dl>
      <p className="links"><a href={page.resume} download>Download résumé</a></p>
    </div>
  );
}
