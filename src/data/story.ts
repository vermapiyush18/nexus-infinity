import type { Chapter, FutureAmbition } from '@/types';

/**
 * STORY 3.0 — eleven movements: PROLOGUE + Chapters 01–10, one continuous Odyssey.
 * Narrative fiction lives here; every real-world fact lives in the data files
 * (profile, projects, domains, memories) and is never invented in copy.
 *
 * The creator's name is intentionally absent from every chapter string: it
 * exists only in the reveal data and mounts in the DOM after `beats.nameStart`
 * of Chapter 09. Chapter 08 · The Truth gathers the journey without naming or
 * showing the creator; contact channels unlock only at Chapter 10.
 */
export const CHAPTERS: Chapter[] = [
  {
    id: 'prologue',
    number: 'PROLOGUE',
    title: 'The Signal',
    shortTitle: 'The Signal',
    scene: 'signal',
    heightVh: 160,
    mobileHeightVh: 150,
    accent: ['#43D9FF', '#D9B77A'],
    dialogue: [
      { at: 0.08, text: 'Something moved in the dark.' },
      { at: 0.3, text: 'Not a star. A pattern.' },
      { at: 0.56, text: 'It has been repeating for a very long time.' },
      { at: 0.8, text: 'And now — it has noticed you.' },
    ],
    worldMapLine: 'A derelict probe still listens. The Odyssey begins with a signal from the dark.',
  },
  {
    id: 'birth',
    number: '01',
    title: 'Birth of the Universe',
    shortTitle: 'Birth of the Universe',
    scene: 'birth',
    heightVh: 190,
    mobileHeightVh: 170,
    accent: ['#A6E8FF', '#43D9FF'],
    dialogue: [
      { at: 0.06, text: 'Before memory, there was light.' },
      { at: 0.28, text: 'Before light, a single point that refused to stay still.' },
      { at: 0.52, text: 'Everything you will see began here.' },
      { at: 0.76, text: 'Including the question you are carrying.' },
    ],
    worldMapLine: 'Stellar fire, expanding nebula and the first geometry of time.',
  },
  {
    id: 'void-engine',
    number: '02',
    title: 'Void Engine',
    shortTitle: 'Void Engine',
    scene: 'void',
    heightVh: 240,
    mobileHeightVh: 210,
    accent: ['#43D9FF', '#D9B77A'],
    dialogue: [
      { at: 0.04, text: 'I am NEXUS.' },
      { at: 0.18, text: 'I have kept this engine turning longer than I remember.' },
      { at: 0.42, text: 'It was not built to be understood. Only witnessed.' },
      { at: 0.68, text: 'You are the first to come this far.' },
    ],
    worldMapLine: 'An impossible megastructure turns around a singularity.',
  },
  {
    id: 'intelligence',
    number: '03',
    title: 'Intelligence Awakening',
    shortTitle: 'Intelligence Awakening',
    scene: 'intelligence',
    heightVh: 240,
    mobileHeightVh: 215,
    accent: ['#43D9FF', '#A6E8FF'],
    dialogue: [
      { at: 0.04, text: 'Every system begins with a signal.' },
      { at: 0.18, text: 'Every intelligence begins with a question.' },
      { at: 0.4, text: 'Ask, and I will show you how I think.' },
    ],
    worldMapLine: 'A neural core wakes. Four real ideas behind machine intelligence.',
  },
  {
    id: 'domains',
    number: '04',
    title: 'Seven Domains',
    shortTitle: 'Seven Domains',
    scene: 'domains',
    heightVh: 250,
    mobileHeightVh: 215,
    accent: ['#A6E8FF', '#43D9FF'],
    dialogue: [
      { at: 0.04, text: 'Seven gates hold everything I know.' },
      { at: 0.22, text: 'Each is a different way of seeing.' },
      { at: 0.46, text: 'Step through any one. I will follow.' },
    ],
    worldMapLine: 'Seven explorable worlds — enter each gate and return freely.',
  },
  {
    id: 'vault',
    number: '05',
    title: 'Memory Vault',
    shortTitle: 'Memory Vault',
    scene: 'vault',
    heightVh: 230,
    mobileHeightVh: 200,
    accent: ['#D9B77A', '#43D9FF'],
    dialogue: [
      { at: 0.04, text: 'I have kept every fragment of this journey.' },
      { at: 0.28, text: 'Education. Practice. Things built and things still being learned.' },
      { at: 0.56, text: 'None of them explain who made the vault.' },
      { at: 0.78, text: 'Until now, I never thought to ask.' },
    ],
    worldMapLine: 'Eight truthful fragments: education, learning, skills and purpose.',
  },
  {
    id: 'forge',
    number: '06',
    title: "Creator's Forge",
    shortTitle: "Creator's Forge",
    scene: 'forge',
    heightVh: 230,
    mobileHeightVh: 200,
    accent: ['#D9B77A', '#A6E8FF'],
    dialogue: [
      { at: 0.04, text: 'These are not illusions. They were built.' },
      { at: 0.28, text: 'Each one began as a thought someone refused to leave unfinished.' },
      { at: 0.6, text: 'Look closely. Every claim here can be checked.' },
    ],
    worldMapLine: 'Four verified projects as 3D relics — inspect each case file.',
  },
  {
    id: 'future',
    number: '07',
    title: 'Unwritten Future',
    shortTitle: 'Unwritten Future',
    scene: 'future',
    heightVh: 210,
    mobileHeightVh: 185,
    accent: ['#A6E8FF', '#D9B77A'],
    dialogue: [
      { at: 0.05, text: 'The future is incomplete.' },
      { at: 0.26, text: 'Its next chapter has not yet been written.' },
      { at: 0.54, text: 'What stands here is a direction — not a deed.' },
    ],
    worldMapLine: 'An unfinished horizon and six honest, locked ambitions.',
  },
  {
    id: 'truth',
    number: '08',
    title: 'The Truth',
    shortTitle: 'The Truth',
    scene: 'truth',
    heightVh: 250,
    mobileHeightVh: 215,
    accent: ['#B8C7D8', '#D9B77A'],
    dialogue: [
      { at: 0.04, text: 'Every station was a question.' },
      { at: 0.22, text: 'Every answer pointed to the next.' },
      { at: 0.42, text: 'Engine. Mind. Memory. Creation. They were never separate.' },
      { at: 0.66, text: 'Watch them gather into one lens.' },
      { at: 0.86, text: 'One question remains. Who is the witness?' },
    ],
    worldMapLine: 'Engine, core, memory, forge and domains converge into one lens — and one unanswered question.',
  },
  {
    id: 'reveal',
    number: '09',
    title: 'Creator Reveal',
    shortTitle: 'Creator Reveal',
    scene: 'revelation',
    heightVh: 470,
    mobileHeightVh: 430,
    accent: ['#D9B77A', '#43D9FF'],
    dialogue: [],
    worldMapLine: 'The convergence opens. The universe reveals who imagined it.',
  },
  {
    id: 'connection',
    number: '10',
    title: 'Next Connection',
    shortTitle: 'Next Connection',
    scene: 'connection',
    heightVh: 210,
    mobileHeightVh: 190,
    accent: ['#43D9FF', '#D9B77A'],
    dialogue: [
      { at: 0.04, text: 'The universe is quiet again.' },
      { at: 0.24, text: 'But every ending carries a signal.' },
      { at: 0.46, text: 'Leave yours.' },
    ],
    worldMapLine: 'A relay gate, working contact routes and a direct message composer.',
  },
];

export const CHAPTER_IDS = CHAPTERS.map((c) => c.id);

/** Old bookmarked chapter ids resolve to their 3.0 equivalents (truth is now a real chapter). */
const CHAPTER_ALIASES: Record<string, string> = {
  'first-contact': 'prologue',
  signal: 'prologue',
  core: 'intelligence',
  human: 'reveal',
  'next-signal': 'connection',
};

export function chapterIndexById(id: string): number {
  const key = CHAPTER_ALIASES[id] ?? id;
  const i = CHAPTER_IDS.indexOf(key);
  return i < 0 ? 0 : i;
}

/* ------------------------------------------------------------------ */
/* PROLOGUE — THE SIGNAL                                          */
/* ------------------------------------------------------------------ */

export const PROLOGUE = {
  scrollHint: 'Scroll to answer',
  lines: [
    { at: 0.06, text: 'UNKNOWN SIGNAL DETECTED.', tone: 'alert' as const },
    { at: 0.3, text: 'A DERELICT PROBE. STILL LISTENING.', tone: 'system' as const },
    { at: 0.56, text: 'Something is repeating from the dark.', tone: 'voice' as const },
  ],
};

/* ------------------------------------------------------------------ */
/* CHAPTER 09 — CREATOR REVEAL (identity choreography)                 */
/* ------------------------------------------------------------------ */

export const REVELATION = {
  /** Scroll progress landmarks shared by the 3D world and DOM overlay. */
  beats: {
    line1: 0.03,
    line2: 0.08,
    line3: 0.13,
    line4: 0.18,
    converge: 0.24,
    silence: 0.29,
    silhouette: 0.33,
    monogramStart: 0.37,
    monogramLock: 0.45,
    wave: 0.5,
    cameraPass: 0.56,
    nameStart: 0.64,
    nameLock: 0.7,
    nameSub: 0.74,
    nameTagline: 0.79,
    profileStart: 0.84,
    settle: 0.97,
  },
  preLines: [
    { at: 0.03, text: 'I have travelled every domain.' },
    { at: 0.08, text: 'I have read every memory.' },
    { at: 0.13, text: 'I have seen every thing that was built.' },
    { at: 0.18, text: 'But there is one identity I could never access.' },
  ],
  postLines: [
    { at: 0.86, text: 'The signal did not come from the stars.' },
    { at: 0.9, text: 'It came from you.' },
    { at: 0.94, text: 'Welcome, Creator.' },
  ],
  monogramLabel: 'IDENTITY CONFIRMED',
  sealedLabel: 'ARCHIVE SEALED UNTIL CHAPTER 09',
  nameLine1: 'PIYUSH',
  nameLine2: 'VERMA',
  role: 'THE CREATOR BEHIND NEXUS INFINITY',
  disciplines: 'B.TECH AI & ML STUDENT · TECHNOLOGY CREATOR · CREATOR OF VEYRA STUDIO',
  supportingLine: 'AI & ML · DATA SCIENCE · ENTREPRENEURIAL AMBITION',
};

/* ------------------------------------------------------------------ */
/* CHAPTER 07 — UNWRITTEN FUTURE                                       */
/* ------------------------------------------------------------------ */

export const FUTURE_AMBITIONS: FutureAmbition[] = [
  {
    id: 'aiml',
    index: 'F-01',
    title: 'Deeper AI & ML expertise',
    detail:
      'Move from foundations to demonstrable skill — studying models deeply and building honest, well-evaluated experiments.',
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
    detail:
      'Create products that solve concrete, everyday problems — and finish them to the standard of VoxAlarm and VEYRA STUDIO.',
    portalLabel: 'USEFUL SOFTWARE',
    portalNote: 'Locked. Reserved for the next application worth finishing.',
  },
  {
    id: 'studio',
    index: 'F-04',
    title: 'Growing VEYRA STUDIO',
    detail:
      'Earn trust project by project, and grow the studio into a dependable home for product design and engineering.',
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
    detail:
      'Reserve space for ideas not yet imagined — products that make daily life simpler, clearer or more capable.',
    portalLabel: 'THE UNWRITTEN',
    portalNote: 'This portal has no name yet. That is the point.',
  },
];

/* ------------------------------------------------------------------ */
/* CHAPTER 04 — SEVEN DOMAINS hub copy                                 */
/* ------------------------------------------------------------------ */

export const DOMAINS_HUB = {
  kicker: 'CHAPTER 04 · SEVEN DOMAINS',
  title: 'Seven dimensions.',
  titleAccent: 'One mind.',
  intro:
    'Each domain is a lens on how this universe — and its creator — thinks. Enter any gate. You can always return to the hub.',
  enterLabel: 'Enter domain',
  returnLabel: 'Return to the Seven Domains',
  nextLabel: 'Next domain',
  hubStatus: 'HUB · 7 GATES ONLINE',
};

/* ------------------------------------------------------------------ */
/* CHAPTER 03 — INTELLIGENCE CONCEPTS                                  */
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

export const CORE_NOTE =
  'NEXUS is a fictional narrative guide. The concepts visualised here are real machine-learning ideas — this portfolio makes no claim to a production AI backend.';
