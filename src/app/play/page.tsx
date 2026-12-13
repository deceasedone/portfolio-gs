import type { Metadata } from 'next';
import Link from 'next/link';
import { Play } from './Play';
import { places, starCount } from './street';
import './play.css';

export const metadata: Metadata = { title: 'Play' };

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
