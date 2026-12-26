// What the street holds, in walking order. Everything comes from the shared content file, so it stays in step with Classic
// and Desktop. Projects and experiments are the ones ticked "Homepage" in /admin; each of those has its own star in the sky.
import { portfolio as P } from '@/content/portfolio';
import { usedIn } from '@/content/usedIn';

/** Something on a shelf that can be picked up. */
export type Item = {
  id: string; title: string; note: string;
  thing?: string;                            // its picture on the shelf (play-art/things.mjs); without one, `image` is shown
  desc?: string; stack?: string[]; image?: string; links?: { live: string; source: string };
  tools?: { name: string; where: string }[];
  star?: number;
};
/** What a place shows when it has no shelf. */
export type Page =
  | { kind: 'about'; status: string; bio: string[]; resume: string }
  | { kind: 'trip'; stops: { when: string; title: string; org: string; note: string; tools?: string; thing: string }[] }
  | { kind: 'contact'; email: string; resume: string; links: { label: string; text: string; href: string }[] };
export type Place = {
  id: string; title: string;
  art: 'welcome' | 'shop' | 'machine' | 'garden' | 'station' | 'gallery-shut' | 'gallery-open' | 'launch';
  icon: string;                              // its picture on the map
  invite: string;                            // the line under its name
  items?: Item[];
  page?: Page;
  all?: { href: string; label: string };     // where the rest can be seen
};
/** What the drawing needs to know about a place. */
export type Spot = Pick<Place, 'id' | 'title' | 'art'>;

// The object for each project and experiment, by id so renaming one keeps it. Some experiments were renamed after they
// were added, so their ids say something else; the comments say which is which. Anything not listed is a parcel or a capsule.
const THING: Record<string, string> = {
  'steam-pulse': 'arcade', 'argus-lite': 'magnifier', lumora: 'candle', 'second-brain': 'jar', 'semantic-search-service': 'scroll',
  learnai: 'books', 'funky-camera': 'camera', 'bone-fracture-detection': 'xray', 'sign-language-recognition': 'hand', 'wallpaper-go': 'monitor', 'tune-it': 'vinyl',
  'ask-my-repo': 'cube',          // Perspective Shift
  'ascii-gen': 'terminal',
  'notes-to-quiz': 'drone',       // Undercroft Nine
  'voice-standup': 'database',    // SQL Hub
  'sketch-to-ui': 'prism',        // Lumina-Shift
  echolith: 'monolith', 'the-endless-archipelago': 'bottle', 'planet-fates': 'planet', 'web-companion': 'robot', 'anime-mirror': 'mirror', 'opus-5-6-demo': 'toybox', 'element-city': 'element', 'clipboard-sanitizer': 'shield',
};
const LAMP: Record<string, string> = { Languages: 'lamp-code', Web: 'lamp-web', Data: 'lamp-data', AI: 'lamp-ai', Cloud: 'lamp-cloud', Tools: 'lamp-tools' };

const shown = P.projects.filter(p => p.home), tried = P.ai.filter(a => a.home);
const pictures: Item[] = [['Design', P.designs] as const, ['Art', P.art] as const].flatMap(([note, list]) => list.map((d, i) => ({ id: `${note}-${i}`, note, title: d.title, image: d.image })));

export const places: Place[] = [
  { id: 'about', title: 'About me', art: 'welcome', icon: 'sign', invite: P.status, page: { kind: 'about', status: P.status, bio: P.bio, resume: P.links.resume } },
  {
    id: 'projects', title: 'Projects', art: 'shop', icon: 'stall', invite: 'Pick something up to see what it is.',
    items: shown.map((p, i) => ({ id: p.id, title: p.title, note: `${p.year}`, desc: p.desc, stack: p.stack, image: p.image, links: p.links, thing: THING[p.id] ?? 'parcel', star: i })),
    all: P.projects.length > shown.length ? { href: '/classic/projects', label: `See all ${P.projects.length} projects` } : undefined,
  },
  {
    id: 'ai-lab', title: 'AI Lab', art: 'machine', icon: 'vending', invite: 'Games and experiments I built with AI. Choose one.',
    items: tried.map((a, i) => ({ id: a.id, title: a.title, note: a.status, desc: a.desc, stack: a.stack, image: a.image, links: a.links, thing: THING[a.id] ?? 'capsule', star: shown.length + i })),
    all: P.ai.length > tried.length ? { href: '/classic/ai-lab', label: `See all ${P.ai.length} experiments` } : undefined,
  },
  {
    id: 'stack', title: 'Tech stack', art: 'garden', icon: 'lamp-data', invite: 'Light a lantern to see what I use, and where I used it.',
    items: Object.entries(P.stack).map(([group, tools]) => ({ id: `stack-${group}`, title: group, note: `${tools.length} tools`, thing: LAMP[group] ?? 'lamp-tools', tools: tools.map(name => ({ name, where: usedIn(name) })) })),
  },
  {
    id: 'experience', title: 'Experience', art: 'station', icon: 'train', invite: 'Where I have worked and studied.',
    page: { kind: 'trip', stops: [...P.experience.map((e, i) => ({ ...e, thing: i ? 'laptop' : 'briefcase' })), ...P.education.map(e => ({ ...e, thing: 'cap' }))] },
  },
  {
    id: 'design', title: 'Design & Art', art: pictures.length ? 'gallery-open' : 'gallery-shut', icon: 'easel', items: pictures,
    invite: pictures.length ? 'Pick a picture to see it up close.' : 'This stall is still being set up. UI/UX studies, game design, illustration and 3D work will hang here.',
  },
  {
    id: 'contact', title: 'Contact', art: 'launch', icon: 'letter', invite: 'Hiring, collaborating, or curious about something here? Email is fastest. I reply within a day.',
    page: {
      kind: 'contact', email: P.email, resume: P.links.resume,
      links: [{ label: 'GitHub', text: 'deceasedone', href: P.links.github }, { label: 'LinkedIn', text: 'gaurav-sinha', href: P.links.linkedin }, { label: 'Coding', text: 'LeetCode, Codeforces, CSES', href: P.links.coding }],
    },
  },
];
export const spots: Spot[] = places.map(({ id, title, art }) => ({ id, title, art }));
export const starCount = shown.length + tried.length;
