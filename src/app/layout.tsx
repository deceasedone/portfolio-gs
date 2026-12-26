import type { Metadata } from 'next';
import { Archivo, Inter, Instrument_Sans, JetBrains_Mono, Silkscreen } from 'next/font/google';
import { Stats } from '@/components/Stats';
import { portfolio } from '@/content/portfolio';
import { classicThemeBoot } from './classic/theme';
import './globals.css';

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const instrument = Instrument_Sans({ subsets: ['latin'], variable: '--font-instrument' });
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains' });
const silkscreen = Silkscreen({ subsets: ['latin'], weight: '400', variable: '--font-silkscreen' });

export const metadata: Metadata = {
  title: { default: `${portfolio.name}, ${portfolio.role}`, template: `%s | ${portfolio.name}` },
  description: portfolio.tagline,
  metadataBase: new URL(portfolio.url),
  openGraph: { siteName: portfolio.name, type: 'website', locale: 'en_GB' }, // titles, descriptions and pictures come from each page
  twitter: { card: 'summary_large_image' },
};

// Tells search engines who the site is about
const person = {
  '@context': 'https://schema.org', '@type': 'Person', name: portfolio.name, url: portfolio.url, jobTitle: portfolio.role,
  worksFor: { '@type': 'Organization', name: portfolio.company }, alumniOf: portfolio.education.map(e => ({ '@type': 'CollegeOrUniversity', name: e.org })),
  sameAs: [portfolio.links.github, portfolio.links.linkedin],
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning
      className={[archivo, inter, instrument, jetbrains, silkscreen].map(f => f.variable).join(' ')}>
      <head>
        {/* Sets Classic mode's saved look (data-classic-theme) before first paint */}
        <script dangerouslySetInnerHTML={{ __html: classicThemeBoot }} />
      </head>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }} />
        <Stats />
      </body>
    </html>
  );
}
