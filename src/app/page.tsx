import Link from 'next/link';
import { portfolio } from '@/content/portfolio';
import { PreviewFrame } from '@/components/PreviewFrame';
import { ThemeSwitch } from './classic/ThemeSwitch';
import './drafting.css';
import './picker.css';

export default function ModePicker() {
  return (
    <div className="drafting picker">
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
            <PreviewFrame src="/classic" title="Classic mode preview" />
            <div className="meta">
              <h2>Classic</h2><span className="note">Quickest read</span>
              <p>The full portfolio on one page, as a drawing sheet. Comes in Paper and Blueprint.</p>
            </div>
            <span className="go">Open Classic</span>
          </Link>
          <Link className="mode" href="/desktop">
            <PreviewFrame src="/desktop" title="Desktop mode preview" />
            <div className="meta">
              <h2>Desktop</h2><span className="note">Most to explore</span>
              <p>The portfolio as a tiny computer. Open folders, drag windows, doodle on the sketchpad.</p>
            </div>
            <span className="go">Open Desktop</span>
          </Link>
          <Link className="mode" href="/play">
            <div className="preview">
              <div className="pixel" aria-hidden="true">
                <div className="ground" />
                <div className="block" style={{ left: '48%' }}>?</div>
                <div className="block" style={{ left: '62%' }}>?</div>
                <div className="hero" />
              </div>
            </div>
            <div className="meta">
              <h2>Play</h2><span className="note stamp">Coming soon</span>
              <p>A pixel platformer where each project is a level. Being built.</p>
            </div>
            <span className="go">Preview Play</span>
          </Link>
        </main>
      </div>
    </div>
  );
}
