import type { Metadata } from 'next';
import Link from 'next/link';
import { portfolio as P } from '@/content/portfolio';
import { AiCard } from '../cards';

export const metadata: Metadata = { title: 'AI Lab', description: `AI experiments by ${P.name}.` };

export default function AllExperiments() {
  return (
    <main className="all">
      <Link className="back" href="/classic#ai">Back to portfolio</Link>
      <div className="sh"><h1>AI Lab</h1><p>{P.ai.length} experiments with language and vision models.</p></div>
      <div className="notebook">{P.ai.map(a => <AiCard key={a.id} item={a} />)}</div>
      <p className="more">More experiments to be added soon.</p>
    </main>
  );
}
