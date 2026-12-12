// Classic mode's look (Paper / Blueprint) lives on <html data-classic-theme="...">
// so the root layout can set it before first paint, whichever page the visitor lands on.
export const CLASSIC_ROOT = 'classic-root';
export const CLASSIC_KEY = 'pf-classic-theme';
export const CLASSIC_THEMES = [
  { id: 'light', label: 'Paper' },
  { id: 'dark', label: 'Blueprint' },
] as const;

/** Inline script for the root layout's <head>: applies the saved look without a flash. */
export const classicThemeBoot = `(function(){try{var t=localStorage.getItem('${CLASSIC_KEY}');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.classicTheme=t}catch(e){}})()`;
