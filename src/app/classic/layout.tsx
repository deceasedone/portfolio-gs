import Link from 'next/link';
import { portfolio as P } from '@/content/portfolio';
import { ThemeSwitch } from './ThemeSwitch';
import { CLASSIC_ROOT } from './theme';
import { Crosshair } from './Crosshair';
import { InkLayer } from './InkLayer';
import { NavWave } from '@/components/NavWave';
import '../drafting.css';
import './classic.css';

export default function ClassicLayout({ children }: LayoutProps<'/classic'>) {
  return (
    <div id={CLASSIC_ROOT} className="drafting classic">
      <div className="sheet" aria-hidden="true" />
      <div className="zones" aria-hidden="true">{'ABCDEF'.split('').map(l => <span key={l}>{l}</span>)}</div>
      <Crosshair />
      <InkLayer />

      <div className="page">
        <nav aria-label="Main">
          <Link className="mark" href="/classic#top">G. Sinha</Link>
          <ul>
            <li><Link href="/classic#about">About</Link></li>
            <li><Link href="/classic#work">Projects</Link></li>
            <li><Link href="/classic#stack">Stack</Link></li>
            <li><Link href="/classic#ai">AI Lab</Link></li>
            <li><Link href="/classic#designs">Design & Art</Link></li>
            <li><Link href="/classic#contact">Contact</Link></li>
          </ul>
          <NavWave id="classic" className="controls">
            <div className="modesw" role="group" aria-label="Mode">
              <Link className="tbtn" href="/desktop">Desktop mode</Link>
              <Link className="tbtn" href="/play">Play mode</Link>
            </div>
            <ThemeSwitch />
          </NavWave>
        </nav>

        {children}

        <footer className="mono">
          <span>{P.name}, {P.year}</span>
          <span><Link href="/">Change mode</Link> &nbsp; <Link href="/desktop">Desktop</Link> &nbsp; <Link href="/play">Play</Link></span>
        </footer>
      </div>
    </div>
  );
}
