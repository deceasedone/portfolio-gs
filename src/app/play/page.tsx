import type { Metadata } from 'next';
import Link from 'next/link';
import { portfolio as P } from '@/content/portfolio';
import { Play } from './Play';
import { places, starCount } from './street';
import './play.css';

export const metadata: Metadata = {
  title: 'Lantern Valley, a portfolio you can walk through',
  description: `Take an evening walk through a pixel-art lantern festival and find ${P.name}'s projects, experience and AI experiments along the way.`,
  alternates: { canonical: '/play' },
};

/** Play mode: one evening walk through Lantern Valley, past everything in the portfolio. */
export default function PlayPage() {
  return (
    <div className="play">
      <nav className="bar" aria-label="Modes">
        <Link href="/">Change mode</Link><Link href="/classic">Classic</Link><Link href="/desktop">Desktop</Link>
      </nav>
      <Play places={places} stars={starCount} />
    </div>
  );
}
