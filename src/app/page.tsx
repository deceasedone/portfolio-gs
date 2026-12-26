import type { Metadata } from 'next';
import Link from 'next/link';
import { portfolio } from '@/content/portfolio';
import { PreviewFrame } from '@/components/PreviewFrame';
import { spots, starCount } from './play/street';
import { Valley } from './play/Valley';
import { ThemeSwitch } from './classic/ThemeSwitch';
import { Crosshair } from './classic/Crosshair';
import { InkLayer } from './classic/InkLayer';
import './drafting.css';
import './picker.css';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function ModePicker() {
  return (
    <div id="home-root" className="drafting picker">
      <Crosshair rootId="home-root" />
      <InkLayer rootId="home-root" />
      <div className="sheet" aria-hidden="true" />
      <div className="zones" aria-hidden="true">{'ABCDEF'.split('').map(l => <span key={l}>{l}</span>)}</div>

      <div className="wrap">
        <header>
          <div>
            <h1>{portfolio.name}</h1>
            <p>{portfolio.role}. Pick how you&apos;d like to look around. You can switch any time.</p>
          </div>
          <ThemeSwitch />
        </header>

        <main className="modes">
          <Link className="mode" href="/classic">
            <PreviewFrame src="/classic" title="Classic mode preview" pictures={{ light: '/previews/classic-light.webp', dark: '/previews/classic-dark.webp' }} />
            <div className="meta">
              <h2>Classic</h2><span className="note">Quickest read</span>
              <p>The full portfolio on one page, as a drawing sheet. Comes in Paper and Blueprint.</p>
            </div>
            <span className="go">Open Classic</span>
          </Link>
          <Link className="mode" href="/desktop">
            <PreviewFrame src="/desktop" title="Desktop mode preview" pictures={{ light: '/previews/desktop.webp' }} />
            <div className="meta">
              <h2>Desktop</h2><span className="note">Most to explore</span>
              <p>The portfolio as a tiny computer. Open folders, drag windows, doodle on the sketchpad.</p>
            </div>
            <span className="go">Open Desktop</span>
          </Link>
          <Link className="mode" href="/play">
            <div className="preview">
              <Valley spots={spots} stars={starCount} preview />
            </div>
            <div className="meta">
              <h2>Play</h2><span className="note">Most playful</span>
              <p>Take an evening walk through a lantern festival and find my work along the way.</p>
            </div>
            <span className="go">Open Play</span>
          </Link>
        </main>
      </div>
    </div>
  );
}
