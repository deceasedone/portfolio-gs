import type { Metadata } from 'next';
import { portfolio as P } from '@/content/portfolio';
import { Editor } from './Editor';
import '../drafting.css';
import './editor.css';

export const metadata: Metadata = { title: 'Edit portfolio' };

/** Private editor for projects and AI work. The ".dev.tsx" name keeps it out of production (see next.config.ts). */
export default function AdminPage() {
  return <Editor projects={P.projects} ai={P.ai} />;
}
