import { portfolio as P } from './portfolio';

// Where each tool in the tech stack was used. Projects and AI work come from their own "built with" lists,
// so anything added at /admin joins in by itself. This fills in what those short lists leave out.
const EXTRA: Record<string, string[]> = {
  Material: ['JavaScript', 'TypeScript', 'Java', 'React', 'Spring Boot', 'Drupal', 'REST APIs', 'SQL', 'PostgreSQL', 'MongoDB', 'AWS EKS', 'Docker', 'Cloudflare', 'CI/CD', 'Figma'],
  'Steam Pulse': ['SQL', 'dbt', 'Google Cloud'],
  'Argus Lite': ['Docker', 'Gemini'],
  Lumora: ['Docker', 'Node.js'],
  'Competitive programming': ['C++'],
  'Everything I build': ['Git and GitHub'],
};

// "React.js", "react" and "React" all count as the same tool
const key = (s: string) => s.toLowerCase().replace(/\.js$/, '').replace(/[^a-z0-9+#]/g, '');

const places = new Map<string, Set<string>>(Object.entries(EXTRA).map(([place, tools]) => [place, new Set(tools.map(key))]));
for (const p of [...P.projects, ...P.ai]) {
  const tools = places.get(p.title) ?? new Set();
  p.stack.forEach(t => tools.add(key(t)));
  places.set(p.title, tools);
}

/** One line saying where a tool was used. Stays short however many projects there are. */
export function usedIn(tool: string): string {
  const hits = [...places].filter(([, tools]) => tools.has(key(tool))).map(([place]) => place);
  if (!hits.length) return 'In my toolkit';
  if (hits.length <= 3) return hits.join(', ');
  return `${hits.slice(0, 3).join(', ')} and ${hits.length - 3} more`;
}
