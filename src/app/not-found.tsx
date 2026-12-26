import Link from 'next/link';
import './drafting.css';
import './not-found.css';

export default function NotFound() {
  return (
    <div className="drafting lost">
      <title>Page not found | Gaurav Sinha</title>
      <div className="sheet" aria-hidden="true" />
      <main>
        <svg viewBox="0 0 320 150" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14 92 L74 20 V128 M52 92 H96" /><path d="M160 20 c-30 0 -40 26 -40 54 s10 54 40 54 s40 -26 40 -54 s-10 -54 -40 -54" /><path d="M224 92 L284 20 V128 M262 92 H306" />
          <path className="acc" d="M142 74 H178 M160 56 V92" />
        </svg>
        <h1>This page isn&apos;t on the drawing</h1>
        <p>The link may be old, or there may be a typo in the address. Everything else is still where it should be.</p>
        <p className="ways"><Link href="/classic">Open the portfolio</Link><Link href="/">See all three modes</Link></p>
      </main>
    </div>
  );
}
