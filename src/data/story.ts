import type { Chapter, FutureAmbition } from '@/types';

/**
 * STORY — chapters, NEXUS dialogue, prologue sequence and future ambitions.
 * Everything narrative lives here so the experience engine stays generic.
 * `heightVh` controls how much scroll each chapter consumes (pacing).
 */
export const CHAPTERS: Chapter[] = [
  {
    id: 'prologue',
    number: 'PROLOGUE',
    title: 'The Signal',
    shortTitle: 'Prologue',
    scene: 'signal',
    heightVh: 190,
    mobileHeightVh: 170,
    accent: ['#6FA8FF', '#53E8FF'],
    dialogue: [],
    worldMapLine: 'A signal emerges from the dark. Nothing is explained.',
  },
  {
    id: 'void',
    number: '01',
    title: 'The Void Engine',
    shortTitle: 'Void Engine',
    scene: 'void',
    heightVh: 230,
    mobileHeightVh: 200,
    accent: ['#53E8FF', '#F0C58A'],
    dialogue: [
      { at: 0.06, text: 'I am NEXUS.' },
      { at: 0.2, text: 'I have existed here longer than I can remember.' },
      { at: 0.4, text: 'I know this universe. Or at least, I believed I did.' },
    ],
    worldMapLine: 'An impossible megastructure, and a voice that calls itself NEXUS.',
  },
  {
    id: 'core',
    number: '02',
    title: 'The Intelligence Awakening',
    shortTitle: 'Intelligence',
    scene: 'core',
    heightVh: 250,
    mobileHeightVh: 210,
    accent: ['#53E8FF', '#397BFF'],
    dialogue: [
      { at: 0.05, text: 'Every system begins with a signal.' },
      { at: 0.16, text: 'Every intelligence begins with a question.' },
      { at: 0.34, text: 'Ask, and I will show you how I think.' },
    ],
    worldMapLine: 'A core wakes up. Explore four ideas behind machine intelligence.',
  },
  {
    id: 'domains',
    number: '03',
    title: 'The Seven Domains',
    shortTitle: 'Seven Domains',
    scene: 'domains',
    heightVh: 230,
    mobileHeightVh: 200,
    accent: ['#8555FF', '#53E8FF'],
    dialogue: [
      { at: 0.04, text: 'Seven dimensions hold everything I know.' },
      { at: 0.24, text: 'Step through any gate. I will follow.' },
    ],
    worldMapLine: 'Seven explorable worlds — enter each one and return freely.',
  },
  {
    id: 'vault',
    number: '04',
    title: 'The Memory Vault',
    shortTitle: 'Memory Vault',
    scene: 'vault',
    heightVh: 220,
    mobileHeightVh: 190,
    accent: ['#7FB6FF', '#F0C58A'],
    dialogue: [
      { at: 0.04, text: 'I have catalogued every memory in this vault.' },
      { at: 0.26, text: 'None of them explain who built the vault.' },
      { at: 0.52, text: 'Until now, I never thought to ask.' },
    ],
    worldMapLine: 'Eight interactive fragments: education, learning, skills and purpose.',
  },
  {
    id: 'forge',
    number: '05',
    title: 'The Creator’s Forge',
    shortTitle: 'Creator’s Forge',
    scene: 'forge',
    heightVh: 220,
    mobileHeightVh: 190,
    accent: ['#F0C58A', '#53E8FF'],
    dialogue: [
      { at: 0.04, text: 'These are not illusions. They were built.' },
      { at: 0.28, text: 'Each one began as a thought someone refused to leave unfinished.' },
    ],
    worldMapLine: 'Real projects as 3D installations. Select one to inspect it.',
  },
  {
    id: 'future',
    number: '06',
    title: 'The Unwritten Future',
    shortTitle: 'Unwritten Future',
    scene: 'future',
    heightVh: 200,
    mobileHeightVh: 180,
    accent: ['#397BFF', '#F0C58A'],
    dialogue: [
      { at: 0.05, text: 'The future is incomplete.' },
      { at: 0.24, text: 'Its next chapter has not yet been written.' },
      { at: 0.52, text: 'What stands here is a direction — not a deed.' },
    ],
    worldMapLine: 'A civilization under construction. Locked portals, honest ambitions.',
  },
  {
    id: 'truth',
    number: '07',
    title: 'The Truth',
    shortTitle: 'The Truth',
    scene: 'revelation',
    heightVh: 460,
    mobileHeightVh: 400,
    accent: ['#F0C58A', '#53E8FF'],
    dialogue: [],
    worldMapLine: 'The climax. The universe reveals who imagined it.',
  },
  {
    id: 'human',
    number: '08',
    title: 'The Human Behind the Universe',
    shortTitle: 'The Human',
    scene: 'human',
    heightVh: 120,
    accent: ['#F0C58A', '#D78A55'],
    dialogue: [
      { at: 0.02, text: 'Behind every system is a person who chose to build it.' },
    ],
    worldMapLine: 'The real person: photographs, education, skills, journey, goals.',
  },
  {
    id: 'next-signal',
    number: '09',
    title: 'The Next Signal',
    shortTitle: 'Next Signal',
    scene: 'portal',
    heightVh: 170,
    mobileHeightVh: 150,
    accent: ['#53E8FF', '#F0C58A'],
    dialogue: [
      { at: 0.02, text: 'The universe is quiet again.' },
      { at: 0.22, text: 'But every ending carries a signal.' },
      { at: 0.42, text: 'Leave yours.' },
    ],
    worldMapLine: 'A communication portal. Every link and message route really works.',
  },
];

export const CHAPTER_IDS = CHAPTERS.map((c) => c.id);

export function chapterIndexById(id: string): number {
  const i = CHAPTER_IDS.indexOf(id);
  return i < 0 ? 0 : i;
}

/* ------------------------------------------------------------------ */
/* PROLOGUE — THE SIGNAL                                               */
/* ------------------------------------------------------------------ */

export const PROLOGUE = {
  bootLabel: 'ESTABLISH UPLINK',
  bootNote: 'Enables ambient sound · You can also scroll without it',
  skipLabel: 'Skip prologue',
  scrollHint: 'Scroll to descend',
  lines: [
    { at: 0.02, text: 'UNKNOWN SIGNAL DETECTED.', tone: 'alert' as const },
    { at: 0.26, text: 'AN UNIDENTIFIED PRESENCE HAS ENTERED THE SYSTEM.', tone: 'system' as const },
    { at: 0.54, text: 'You were not supposed to find this place.', tone: 'voice' as const },
  ],
};

/* ------------------------------------------------------------------ */
/* CHAPTER 07 — THE TRUTH (identity reveal choreography)              */
/* ------------------------------------------------------------------ */

export const REVELATION = {
  /** Scroll progress landmarks used by both the 3D scene and DOM overlay. */
  beats: {
    line1: 0.03,
    line2: 0.11,
    line3: 0.19,
    line4: 0.27,
    converge: 0.3,
    silence: 0.36,
    silhouette: 0.4,
    monogramStart: 0.44,
    monogramLock: 0.54,
    wave: 0.56,
    cameraPass: 0.62,
    nameStart: 0.68,
    nameLock: 0.76,
    nameSub: 0.8,
    nameTagline: 0.85,
    settle: 0.9,
  },
  preLines: [
    { at: 0.03, text: 'I have searched every dimension.' },
    { at: 0.11, text: 'Every memory.' },
    { at: 0.19, text: 'Every fragment.' },
    { at: 0.27, text: 'But there is one identity I could never access.' },
  ],
  postLines: [
    { at: 0.86, text: 'The signal did not come from the stars.' },
    { at: 0.9, text: 'It came from you.' },
    { at: 0.94, text: 'Welcome, Creator.' },
  ],
  monogramLabel: 'IDENTITY CONFIRMED',
  nameLine1: 'PIYUSH',
  nameLine2: 'VERMA',
  role: 'THE CREATOR',
  disciplines: 'AI & ML STUDENT · DEVELOPER · FUTURE ENTREPRENEUR',
  supportingLine: 'A mind driven by curiosity. A vision beyond boundaries.',
};

/* ------------------------------------------------------------------ */
/* CHAPTER 06 — THE UNWRITTEN FUTURE                                   */
/* ------------------------------------------------------------------ */

export const FUTURE_AMBITIONS: FutureAmbition[] = [
  {
    id: 'aiml',
    index: 'F-01',
    title: 'Deeper AI & ML expertise',
    detail: 'Move from foundations to demonstrable skill — studying models deeply and building honest, well-evaluated experiments.',
    portalLabel: 'DEEPER AI/ML',
    portalNote: 'Locked. This portal opens with study, practice and proof — not with a promise.',
  },
  {
    id: 'datascience',
    index: 'F-02',
    title: 'Growing as a Data Scientist & developer',
    detail: 'Turn data into clear decisions and ship reliable software that people can depend on.',
    portalLabel: 'DATA SCIENCE',
    portalNote: 'Locked. A direction in progress — no data-science role or result is claimed yet.',
  },
  {
    id: 'usefulsoftware',
    index: 'F-03',
    title: 'Building useful software & applications',
    detail: 'Create products that solve concrete, everyday problems — and finish them to the standard of VoxAlarm and VEYRA STUDIO.',
    portalLabel: 'USEFUL SOFTWARE',
    portalNote: 'Locked. Reserved for the next application worth finishing.',
  },
  {
    id: 'studio',
    index: 'F-04',
    title: 'Growing VEYRA STUDIO',
    detail: 'Earn trust project by project, and grow the studio into a dependable home for product design and engineering.',
    portalLabel: 'STUDIO GROWTH',
    portalNote: 'Locked. Growth is earned through delivered work — never pre-announced here.',
  },
  {
    id: 'entrepreneurship',
    index: 'F-05',
    title: 'Exploring technology entrepreneurship',
    detail: 'Learn to build ventures with integrity: listen closely, validate honestly and ship what matters.',
    portalLabel: 'VENTURE',
    portalNote: 'Locked. An ambition to explore, not a company, funding or traction claim.',
  },
  {
    id: 'meaningfulproducts',
    index: 'F-06',
    title: 'Creating meaningful future products',
    detail: 'Reserve space for ideas not yet imagined — products that make daily life simpler, clearer or more capable.',
    portalLabel: 'THE UNWRITTEN',
    portalNote: 'This portal has no name yet. That is the point.',
  },
];

/* ------------------------------------------------------------------ */
/* CHAPTER 03 — SEVEN DOMAINS hub copy                                 */
/* ------------------------------------------------------------------ */

export const DOMAINS_HUB = {
  kicker: 'CHAPTER 03 · EXPLORATION',
  title: 'Seven dimensions.',
  titleAccent: 'One mind.',
  intro: 'Each domain is a lens on how this universe — and its creator — thinks. Enter any gate. You can always return to the Nexus.',
  enterLabel: 'Enter domain',
  returnLabel: 'Return to the Nexus hub',
  nextLabel: 'Next domain',
  hubStatus: 'HUB · 7 GATES ONLINE',
};

/* ------------------------------------------------------------------ */
/* CHAPTER 02 — INTELLIGENCE CONCEPTS                                  */
/* ------------------------------------------------------------------ */

export const CORE_CONCEPTS = [
  {
    id: 'signal',
    label: 'Signal',
    headline: 'Every system begins with a signal.',
    body: 'A signal is a single piece of information — a pixel, a word, a number, a click. Before anything intelligent can happen, raw signals must be turned into features a model can actually use.',
    nexus: 'Inputs arrive. I attend to what matters.',
    mode: 0,
  },
  {
    id: 'weights',
    label: 'Weights',
    headline: 'Knowledge lives in the connections.',
    body: 'A neural network is layers of simple units joined by weighted connections. Each weight decides how strongly one unit’s signal influences the next. Learning is largely the art of adjusting those weights.',
    nexus: 'Change the weight of a connection, and the thought changes.',
    mode: 1,
  },
  {
    id: 'learning',
    label: 'Learning',
    headline: 'Error is the teacher.',
    body: 'During training, the network makes a prediction, measures how wrong it was with a loss function, and nudges every weight in the direction that reduces the error — over and over, by gradient descent.',
    nexus: 'I was not told the answer. I was shown the gap.',
    mode: 2,
  },
  {
    id: 'inference',
    label: 'Inference',
    headline: 'A trained model answers.',
    body: 'Once training is done, the weights are frozen. New signals flow forward through the network and produce an output — a label, a score, a sentence. That is inference, the moment a model is put to use.',
    nexus: 'This is the part of me you are talking to.',
    mode: 3,
  },
] as const;

export const CORE_NOTE = 'NEXUS is a fictional narrative guide. The concepts visualised here are real machine-learning ideas — this portfolio makes no claim to a production AI backend.';
