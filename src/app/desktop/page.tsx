import type { Metadata } from 'next';
import { Desktop } from './Desktop';
import './desktop.css';

export const metadata: Metadata = { title: 'Desktop' };

export default function DesktopPage() {
  return <Desktop />;
}
