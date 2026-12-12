import type { Metadata } from 'next';
import Link from 'next/link';
import { PlayTeaser } from './PlayTeaser';
import './play.css';

export const metadata: Metadata = { title: 'Play' };

/**
 * Play mode placeholder. The real pixel platformer is a separate task:
 * replace <PlayTeaser /> with the game (e.g. a canvas engine mounted in a client component)
 * and feed levels from src/content/portfolio.ts.
 */
export default function PlayPage() {
  return (
    <div className="play">
      <nav className="bar" aria-label="Modes">
        <Link href="/">Change mode</Link><Link href="/classic">Classic</Link><Link href="/desktop">Desktop</Link>
      </nav>
      <div className="cloud" style={{ top: '12%' }} />
      <div className="cloud" style={{ top: '24%', animationDelay: '-18s' }} />

      <main className="card">
        <h1>Play mode is coming</h1>
        <p>Soon you&apos;ll be able to explore this portfolio as a pixel platformer.</p>
        <ul>
          <li>Each project is a level</li>
          <li>Hit ? blocks to read about skills</li>
          <li>Reach the flag to get my contact details</li>
        </ul>
      </main>

      <div className="block" style={{ left: '56vw' }}>?</div>
      <div className="block" style={{ left: '64vw' }}>?</div>
      <div className="ground" />
      <PlayTeaser />
      <p className="hint">Try the arrow keys and space while you wait</p>
    </div>
  );
}
