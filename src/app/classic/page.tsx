import type { Metadata } from 'next';
import { portfolio as P, type TimelineItem } from '@/content/portfolio';
import { AiCard, ProjectCard } from './cards';
import { Carousel } from './Carousel';
import { CopyEmail } from '@/components/CopyEmail';
import { Plotter } from './Plotter';
import { TechStack } from './TechStack';

export const metadata: Metadata = {
  title: { absolute: `${P.name} | ${P.role}: projects, experience and contact` },
  description: `${P.tagline} See my projects, experience, tech stack and AI experiments.`,
  alternates: { canonical: '/classic' },
};

export default function ClassicPage() {
  return (
    <main>
      <header className="hero" id="top">
        <div className="hero-text">
          <h1>
            {P.first}<br />{P.last}
            <span className="dim" aria-hidden="true"><i /><span>{P.role}</span><b /></span>
          </h1>
          <p className="intro">{P.tagline}</p>
          <p className="acts"><a className="solid" href={P.links.resume} download>Download résumé</a><a href="#contact">Get in touch</a></p>
        </div>
        <Plotter />
        <dl className="tblock">
          <div><dt>Drawn by</dt><dd>{P.name}</dd></div>
          <div><dt>Role</dt><dd>{P.role}</dd></div>
          <div><dt>Works at</dt><dd>{P.company}</dd></div>
          <div><dt>Revised</dt><dd>{P.revised}</dd></div>
          <div><dt>Focus</dt><dd className="live">{P.focus}</dd></div>
        </dl>
      </header>

      <section id="about">
        <div className="sh"><h2>About</h2><p>A bit about me, and where I have worked and studied.</p></div>
        <div className="about">
          <div className="bio">{P.bio.map(t => <p key={t}>{t}</p>)}</div>
          <div>
            <Timeline caption="Experience" col="Role" rows={P.experience} />
            <Timeline caption="Education" col="Degree" rows={P.education} />
          </div>
        </div>
      </section>

      <section id="work">
        <div className="sh"><h2>Projects</h2><p>Web apps, data tools and machine learning projects.</p></div>
        <Carousel label="Projects" per={2} viewAll={{ href: '/classic/projects', text: 'View all projects' }}>
          {P.projects.flatMap((p, i) => (p.home ? [<ProjectCard key={p.id} project={p} i={i} />] : []))}
        </Carousel>
      </section>

      <section id="stack">
        <div className="sh"><h2>Tech Stack</h2><p>What I build with most often.</p></div>
        <TechStack stack={P.stack} />
      </section>

      <section id="ai">
        <div className="sh"><h2>AI Lab</h2><p>Games and experiments I built with AI.</p></div>
        <Carousel label="Experiments" per={3} viewAll={{ href: '/classic/ai-lab', text: 'View all experiments' }}>
          {P.ai.flatMap((a, i) => (a.home ? [<AiCard key={a.id} item={a} i={i} />] : []))}
        </Carousel>
      </section>

      <section id="designs" className="tight">
        <div className="sh"><h2>Design and Art</h2></div>
        <div className="slots">
          <div className="slot">
            <div className="swatch hatch" aria-hidden="true" />
            <div><h3>Design</h3><p>UI/UX studies and game design. Coming soon.</p></div>
          </div>
          <div className="slot">
            <div className="swatch stipple" aria-hidden="true" />
            <div><h3>Art</h3><p>Illustration, sketches and 3D. Coming soon.</p></div>
          </div>
        </div>
      </section>

      <section id="contact">
        <div className="sh"><h2>Contact</h2><p>I reply within a day.</p></div>
        <div className="contact">
          <div className="say">
            <p>Hiring, collaborating, or curious about something here? Email is fastest.</p>
            <CopyEmail email={P.email} />
            <a className="dl" href={P.links.resume} download>Download résumé (PDF)</a>
          </div>
          <ul>
            <li><span>GitHub</span><a href={P.links.github} target="_blank" rel="noreferrer">deceasedone</a></li>
            <li><span>LinkedIn</span><a href={P.links.linkedin} target="_blank" rel="noreferrer">gaurav-sinha</a></li>
            <li><span>Coding</span><a href={P.links.coding} target="_blank" rel="noreferrer">LeetCode, Codeforces, CSES</a></li>
            <li><span>Now</span>{P.status}</li>
          </ul>
        </div>
      </section>
    </main>
  );
}

function Timeline({ caption, col, rows }: { caption: string; col: string; rows: TimelineItem[] }) {
  return (
    <table>
      <caption>{caption}</caption>
      <thead><tr><th>When</th><th>{col}</th></tr></thead>
      <tbody>
        {rows.map(r => (
          <tr key={r.title}>
            <td className="when">{r.when}</td>
            <td>
              <div className="t">{r.title}</div><div className="o">{r.org}</div>
              <p>{r.note}</p>
              {r.tools && <p className="mono">{r.tools}</p>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
