import type { Metadata } from 'next';
import Link from 'next/link';
import { portfolio as P } from '@/content/portfolio';
import { ProjectCard } from '../cards';

export const metadata: Metadata = { title: 'All projects', description: `Every project by ${P.name}.` };

export default function AllProjects() {
  return (
    <main className="all">
      <Link className="back" href="/classic#work">Back to portfolio</Link>
      <div className="sh"><h1>All Projects</h1><p>{P.projects.length} projects, from first sketch to finished screen.</p></div>
      <div className="details">{P.projects.map((p, i) => <ProjectCard key={p.id} project={p} i={i} />)}</div>
      <p className="more">More projects to be added soon.</p>
    </main>
  );
}
