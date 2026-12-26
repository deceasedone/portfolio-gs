// Layout boxes with nothing of their own to click, select or read. Dragging on these draws.
const BLANK = '.classic, .page, main, section, .hero, .hero-text, .sh, .about, .about > div, .bio, .carousel, .carousel-bar, .details, .notebook, .slots, footer, .picker, .picker .wrap, .picker header, .picker .modes';

export const isBlank = (target: EventTarget | null) => target instanceof Element && target.matches(BLANK);
export const DREW = 'pf-drew'; // sessionStorage: the visitor has found drag-to-draw, so stop hinting
