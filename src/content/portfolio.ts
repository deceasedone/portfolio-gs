// Every mode (Classic, Desktop, Play) reads from this one file.
// Edit your bio, links and stack here. Projects and AI work are edited at /admin (run the site locally),
// which saves them to projects.json and ai.json next to this file.
import ai from './ai.json';
import projects from './projects.json';

export type TimelineItem = { when: string; title: string; org: string; note: string; tools?: string };
export type Project = {
  id: string;
  title: string;
  year: number;
  desc: string;
  stack: string[];
  links: { live: string; source: string }; // leave empty to hide the link
  image?: string;   // screenshot, 16:9
  dark?: boolean;   // mostly dark picture, set on upload
  lines?: string;   // line drawing traced from the screenshot by /admin
  home: boolean;    // show in the homepage carousel
};
export type AiExperiment = {
  id: string;
  title: string;
  status: 'Live' | 'Prototype' | 'Experiment';
  desc: string;
  stack: string[];
  links?: { live: string; source: string };
  image?: string;   // 2:1
  dark?: boolean;
  home: boolean;
};

export const portfolio = {
  url: 'https://gsinha-portfolio.vercel.app', // the live address, used for link previews and search engines
  name: 'Gaurav Sinha',
  first: 'Gaurav',
  last: 'Sinha',
  role: 'Software Engineer',
  company: 'Material',
  status: 'Software Development Engineer at Material',
  focus: 'Full-stack, machine learning and game design',
  email: 'gauravsinha01ft@gmail.com',
  tagline: 'I turn ideas into things people enjoy using, from web apps and AI tools to games.',
  revised: '12 Dec 2026', // shown in the Classic title block; static so pages can be prerendered
  year: 2026,
  bio: [
    "I'm a full-stack engineer who loves blending creativity with technology. Front end or back end, I'll pick up whatever a problem needs, as long as it solves something real for the people using it.",
    "I'm most drawn to the places where logic and creativity overlap: machine learning, game design, and tools that simply feel good to use. Art, music and great design shape a lot of what I make.",
  ],
  // Short on purpose. The full detail lives in the résumé PDF.
  experience: [
    { when: 'Nov 2025 – Present', title: 'Software Development Engineer', org: 'Material',
      note: 'I work across the stack on high-traffic enterprise web apps. On the front end, I turn Figma designs into working UI and keep older code modern and fast. On the back end, I build custom modules, task queues, database schemas and two-factor login, and look after caching and deployments on AWS.',
      tools: 'JavaScript, React, AWS, Docker, Cloudflare, Git, Drupal' },
    { when: 'Apr – Oct 2025', title: 'Software Development Engineer Intern', org: 'Material',
      note: 'I focused on backend services and data. I built secure REST APIs with role-based access for a multi-tenant platform, shipped its services through automated pipelines, and brought in ad data from Google, Meta and Amazon for campaign analytics.',
      tools: 'Java, Spring Boot, MongoDB, PostgreSQL, CI/CD' },
  ] as TimelineItem[],
  education: [
    { when: '2021 – 2025', title: 'B.Tech, Information Technology', org: 'Netaji Subhas University of Technology', note: 'Specialised in machine learning.' },
  ] as TimelineItem[],
  stack: {
    Languages: ['Python', 'Java', 'JavaScript', 'TypeScript', 'C++', 'C#'],
    Web: ['React', 'Next.js', 'Node.js', 'Express', 'Spring Boot', 'FastAPI', 'REST APIs', 'Drupal', 'Three.js'],
    Data: ['SQL', 'PostgreSQL', 'MongoDB', 'BigQuery', 'dbt', 'Airflow'],
    AI: ['LangGraph', 'LangChain', 'RAG', 'Vector search', 'Gemini', 'OpenAI', 'Tavily', 'TensorFlow', 'scikit-learn', 'OpenCV'],
    Cloud: ['Google Cloud', 'AWS EKS', 'Docker', 'Cloudflare', 'CI/CD'],
    Tools: ['Git and GitHub', 'Figma', 'Claude Code', 'Cursor'],
  } as Record<string, string[]>,
  projects: projects as Project[],
  ai: ai as AiExperiment[],
  // Empty for now: both modes say "coming soon" for each until pieces are added
  designs: [] as { title: string; image: string }[],
  art: [] as { title: string; image: string }[],
  links: {
    github: 'https://github.com/deceasedone',
    linkedin: 'https://www.linkedin.com/in/gaurav-sinha-aa4706270/',
    coding: 'https://deceasedone.github.io/hl-page/', // LeetCode, Codeforces and CSES profiles
    resume: '/Gaurav_Sinha_Resume.pdf',
  },
};

export type Portfolio = typeof portfolio;
