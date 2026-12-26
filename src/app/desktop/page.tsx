import type { Metadata } from 'next';
import { portfolio as P } from '@/content/portfolio';
import { Desktop } from './Desktop';
import './desktop.css';

export const metadata: Metadata = {
  title: 'Desktop mode',
  description: `${P.name}'s portfolio as a tiny computer. Open folders, drag windows and doodle on the sketchpad.`,
  alternates: { canonical: '/desktop' },
};

export default function DesktopPage() {
  return <Desktop />;
}
