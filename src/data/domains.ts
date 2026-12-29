import type { Domain } from '@/types';

/**
 * The Seven Domains. Each domain is an explorable environment inside Chapter 03.
 * `relatedProjectIds` references entries in `projects.ts`.
 */
export const DOMAINS: Domain[] = [
  {
    id: 'intelligence',
    index: '01',
    name: 'The Intelligence Realm',
    epithet: 'Where signals learn to mean something',
    represents: ['Artificial Intelligence', 'Neural networks', 'Machine Learning', 'Deep Learning', 'Intelligent systems'],
    summary:
      'A forest of thinking structures. Every node is a small decision; every connection is a weight that experience can reshape.',
    experience:
      'Layered lattices of light stretch into fog while pulses travel from layer to layer. This is where the portfolio’s AI & ML direction lives.',
    signals: [
      { label: 'In study', items: ['Neural network concepts', 'Machine Learning fundamentals', 'Python'] },
      { label: 'In this universe', items: ['The NEXUS intelligence core', 'Neural lattice visualisation'] },
    ],
    nexusLine: 'This is where I began — with a signal, and a question.',
    honesty:
      'These are conceptual visualisations of real machine-learning ideas. No production AI system is claimed by the portfolio.',
    palette: { primary: '#43D9FF', secondary: '#A6E8FF', background: '#030711' },
  },
  {
    id: 'data',
    index: '02',
    name: 'The Data Ocean',
    epithet: 'Every current carries a pattern',
    represents: ['Data Science', 'Analytics', 'Python', 'SQL', 'Data visualisation'],
    summary:
      'A boundless sea of moving records. Raw rows drift like currents until structure — and then meaning — emerges from the noise.',
    experience:
      'Streams of light flow under floating analytical panes. Bars, waves and scattered points recompose as you move through the ocean.',
    signals: [
      { label: 'In study', items: ['Python', 'SQL', 'Data analysis', 'Data visualisation'] },
      { label: 'In practice', items: ['Dashboard-style visualisation', 'Structured data in Supabase & PostgreSQL'] },
    ],
    nexusLine: 'I read the currents. You ask the questions that give them direction.',
    honesty: 'No data-science benchmarks or dataset results are claimed here — this is a study direction in active progress.',
    palette: { primary: '#43D9FF', secondary: '#43D9FF', background: '#030711' },
  },
  {
    id: 'machine',
    index: '03',
    name: 'The Machine Kingdom',
    epithet: 'Precision, set in motion',
    represents: ['Software engineering', 'Application development', 'Robotics concepts', 'Automation', 'Systems architecture'],
    summary:
      'A kingdom of moving mechanisms. Gears mesh, bridges align and code becomes structure that behaves exactly as designed.',
    experience:
      'Rotating assemblies and engineered arches turn around a central powerhouse — an homage to systems that work quietly and on time.',
    signals: [
      { label: 'Shipped', items: ['VoxAlarm — Kotlin · Jetpack Compose · Android', 'VEYRA STUDIO — Next.js · Supabase · TypeScript'] },
      { label: 'Also built', items: ['Skillora marketplace', 'QERIS Technologies platform'] },
    ],
    nexusLine: 'A machine is an argument made of motion. These ones hold.',
    palette: { primary: '#D9B77A', secondary: '#43D9FF', background: '#030711' },
  },
  {
    id: 'cosmic',
    index: '04',
    name: 'The Cosmic Frontier',
    epithet: 'Scale beyond the comfort of the known',
    represents: ['Imagination', 'Interstellar technology concepts', 'Future engineering', 'Large-scale systems'],
    summary:
      'A ringed world and the silhouettes of orbital architecture. Not a roadmap — a horizon for ambition.',
    experience:
      'A slow planetary horizon, orbital rings and a distant star describe the scale this universe aspires to.',
    signals: [
      { label: 'What this is', items: ['Fictional visual concepts', 'A place for long-horizon imagination'] },
      { label: 'What it is not', items: ['No real aerospace or engineering achievement is claimed'] },
    ],
    nexusLine: 'I was not built to reach these distances yet. I was built to imagine them.',
    honesty: 'The Cosmic Frontier is explicitly fictional — visual worldbuilding, not a claim of engineering capability.',
    palette: { primary: '#D9B77A', secondary: '#A6E8FF', background: '#030711' },
  },
  {
    id: 'digital',
    index: '05',
    name: 'The Digital Realm',
    epithet: 'Every world deserves a reflection',
    represents: ['Digital twins', 'Simulations', 'Virtual environments', 'Interactive digital experiences'],
    summary:
      'A mirrored city of lattice and light, where a simulated twin behaves like its original and interfaces float in space.',
    experience:
      'A wireframe skyline and its translucent counterpart rise from a shared grid — a visual meditation on simulation and digital twins.',
    signals: [
      { label: 'In practice', items: ['Real-time 3D interfaces — React Three Fiber, Three.js', 'Scroll-driven simulation (this site)'] },
      { label: 'In study', items: ['Simulation thinking', 'Interactive experience design'] },
    ],
    nexusLine: 'A twin is not a copy. It is a way of understanding the original.',
    palette: { primary: '#A6E8FF', secondary: '#43D9FF', background: '#030711' },
  },
  {
    id: 'quantum',
    index: '06',
    name: 'The Quantum Frontier',
    epithet: 'Possibility, held in superposition',
    represents: ['Scientific curiosity', 'Quantum-inspired visual concepts', 'Complex systems', 'Exploration of the unknown'],
    summary:
      'An energy field that refuses to settle. Interference patterns ripple through layered geometry, never fully here nor there.',
    experience:
      'Probability-like clouds and interference rings breathe over an uncertain lattice — an artistic interpretation, not a laboratory.',
    signals: [
      { label: 'What this is', items: ['Quantum-inspired art', 'A metaphor for uncertainty and complexity'] },
      { label: 'What it is not', items: ['No physics simulation', 'No quantum-computing claim'] },
    ],
    nexusLine: 'Some questions are more honest when they remain open.',
    honesty: 'This dimension is an artistic interpretation inspired by quantum ideas — not a scientific simulation or claim.',
    palette: { primary: '#A6E8FF', secondary: '#43D9FF', background: '#030711' },
  },
  {
    id: 'creation',
    index: '07',
    name: 'The Creation Dimension',
    epithet: 'Where ideas are forced into form',
    represents: ['Original ideas', 'Software products', 'Digital experiences', 'Personal projects', 'Entrepreneurship'],
    summary:
      'The engine room of the universe. Here, abstract ideas are heated, shaped and released as real products.',
    experience:
      'An immense creation engine turns around floating product installations — the same works you can inspect in the Creator’s Forge.',
    signals: [
      { label: 'Original works', items: ['VEYRA STUDIO — studio & platform', 'VoxAlarm — native Android application'] },
      { label: 'Public builds', items: ['Skillora — freelance marketplace', 'QERIS Technologies — technology services platform'] },
    ],
    nexusLine: 'Everything you have explored so far began as something someone chose to make.',
    relatedProjectIds: ['veyra', 'voxalarm'],
    palette: { primary: '#D9B77A', secondary: '#43D9FF', background: '#030711' },
  },
];

export const DOMAIN_BY_ID = Object.fromEntries(DOMAINS.map((d) => [d.id, d])) as Record<Domain['id'], Domain>;
