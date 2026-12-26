import Link from 'next/link';
import { portfolio as P } from '@/content/portfolio';
import { ThemeSwitch } from './ThemeSwitch';
import { CLASSIC_ROOT } from './theme';
import { Crosshair } from './Crosshair';
import { InkLayer } from './InkLayer';
import { PhoneMenu } from './PhoneMenu';
import { NavWave } from '@/components/NavWave';
import '../drafting.css';
import './classic.css';

const SECTIONS = [
  { href: '/classic#about', text: 'About' }, { href: '/classic#work', text: 'Projects' }, { href: '/classic#stack', text: 'Stack' },
  { href: '/classic#ai', text: 'AI Lab' }, { href: '/classic#designs', text: 'Design & Art' }, { href: '/classic#contact', text: 'Contact' },
];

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
          <ul>{SECTIONS.map(s => <li key={s.href}><Link href={s.href}>{s.text}</Link></li>)}</ul>
          <NavWave id="classic" className="controls">
            <div className="modesw" role="group" aria-label="Mode">
              <Link className="tbtn" href="/desktop">Desktop mode</Link>
              <Link className="tbtn" href="/play">Play mode</Link>
            </div>
            <ThemeSwitch />
          </NavWave>
          <PhoneMenu sections={SECTIONS} resume={P.links.resume} />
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
