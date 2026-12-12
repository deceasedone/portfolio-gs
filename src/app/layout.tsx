import type { Metadata } from 'next';
import { Archivo, Inter, Instrument_Sans, JetBrains_Mono, Silkscreen } from 'next/font/google';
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
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning
      className={[archivo, inter, instrument, jetbrains, silkscreen].map(f => f.variable).join(' ')}>
      <head>
        {/* Sets Classic mode's saved look (data-classic-theme) before first paint */}
        <script dangerouslySetInnerHTML={{ __html: classicThemeBoot }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
