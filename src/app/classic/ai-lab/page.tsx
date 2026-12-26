import type { Metadata } from 'next';
import Link from 'next/link';
import { portfolio as P } from '@/content/portfolio';
import { AiCard } from '../cards';

export const metadata: Metadata = {
  title: 'AI Lab',
  description: `Games and experiments ${P.name} built with AI, playable in the browser or with source code.`,
  alternates: { canonical: '/classic/ai-lab' },
};

export default function AllExperiments() {
  return (
    <main className="all">
      <Link className="back" href="/classic#ai">Back to portfolio</Link>
      <div className="sh"><h1>AI Lab</h1><p>{P.ai.length} games and experiments I built with AI.</p></div>
      <div className="notebook">{P.ai.map((a, i) => <AiCard key={a.id} item={a} i={i} heading="h2" />)}</div>
      <p className="more">More experiments to be added soon.</p>
    </main>
  );
}
