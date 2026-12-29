import type { Memory } from '@/types';

/**
 * MEMORY VAULT — the human learning journey. Every memory is truthful:
 * sourced from the brief, the degree, or verified project facts.
 */
export const MEMORIES: Memory[] = [
  {
    id: 'origin',
    code: 'MEM-001',
    title: 'The First Question',
    kicker: 'ORIGIN',
    summary: 'Before the code, there was a question: how does a machine come to know something?',
    paragraphs: [
      'Every archive begins somewhere. This one began with curiosity about intelligent machines — not how they look in films, but how they actually work: how data becomes pattern, and pattern becomes a decision.',
      'That question never fully resolved. It became a direction: artificial intelligence and machine learning.',
    ],
    facts: [
      { label: 'Fuel', value: 'Curiosity' },
      { label: 'Direction', value: 'Artificial Intelligence & Machine Learning' },
    ],
    accent: '#D9B77A',
    glyph: 'spark',
  },
  {
    id: 'degree',
    code: 'MEM-002',
    title: 'The Path Chosen',
    kicker: 'EDUCATION',
    summary: 'B.Tech in Artificial Intelligence and Machine Learning at JCDM College of Engineering, Sirsa.',
    paragraphs: [
      'An undergraduate pursuing a B.Tech in Artificial Intelligence and Machine Learning at JCDM College of Engineering, Sirsa.',
      'The degree is the formal spine of the journey — a structure for learning programming, data, mathematics and the ideas behind intelligent systems, while building real things alongside it.',
    ],
    facts: [
      { label: 'Degree', value: 'B.Tech — Artificial Intelligence & Machine Learning' },
      { label: 'Institution', value: 'JCDM College of Engineering, Sirsa' },
      { label: 'Status', value: 'Undergraduate' },
    ],
    accent: '#43D9FF',
    glyph: 'path',
  },
  {
    id: 'foundations',
    code: 'MEM-003',
    title: 'Foundations of Intelligence',
    kicker: 'AI & ML',
    summary: 'Learning the grammar of machine learning: data, weights, training, inference and evaluation.',
    paragraphs: [
      'Through coursework and self-study, this journey is building foundations in machine learning — how models learn from data, how neural networks compose simple functions into complex behaviours, and why evaluation matters as much as excitement.',
      'This is a learning journey, stated honestly: the focus is understanding and practice, not claiming deployed AI systems that do not exist yet.',
    ],
    facts: [
      { label: 'Focus', value: 'Machine Learning · Neural Networks' },
      { label: 'Stage', value: 'Foundations in progress' },
    ],
    accent: '#A6E8FF',
    glyph: 'neural',
  },
  {
    id: 'data-lens',
    code: 'MEM-004',
    title: 'The Data Lens',
    kicker: 'DATA SCIENCE',
    summary: 'Python, SQL and visualisation — learning to see the story inside structured data.',
    paragraphs: [
      'Data is where intelligence begins. This data-science direction covers Python, SQL and data visualisation, with analytics as the lens that turns raw records into decisions.',
      'In practice, that instinct shows up in the studio’s platform work — relational data, row-level security and dashboards — and in the Data Ocean inside this universe.',
    ],
    facts: [
      { label: 'Tools', value: 'Python · SQL' },
      { label: 'Interest', value: 'Data Science & Analytics' },
    ],
    accent: '#43D9FF',
    glyph: 'data',
  },
  {
    id: 'web-engineering',
    code: 'MEM-005',
    title: 'Learning to Build',
    kicker: 'SOFTWARE',
    summary: 'From first lines of code to production-grade applications — web, full-stack and native Android.',
    paragraphs: [
      'Software engineering is learned here by shipping it. VEYRA STUDIO is built on Next.js, React, TypeScript, Tailwind CSS, Supabase and Three.js; Skillora adds a marketplace with payments and messaging; QERIS explores a monorepo with an edge backend.',
      'On Android, VoxAlarm is written in Kotlin with Jetpack Compose — a native app with an exact-alarm scheduler, a foreground audio service and a passing test suite.',
    ],
    facts: [
      { label: 'Web', value: 'Next.js · React · TypeScript · Supabase' },
      { label: 'Native', value: 'Kotlin · Jetpack Compose' },
    ],
    accent: '#A6E8FF',
    glyph: 'code',
  },
  {
    id: 'studio',
    code: 'MEM-006',
    title: 'The Studio',
    kicker: 'ENTREPRENEURSHIP',
    summary: 'Co-founding VEYRA STUDIO — turning craft into a studio that builds for others.',
    paragraphs: [
      'VEYRA STUDIO began as a shared ambition between its two co-founders, Jashan and the creator of this universe: a creative technology studio that designs, engineers and ships digital products with intention.',
      'Its live platform carries the VEYRA monogram, a cinematic 3D welcome, a Supabase CMS, an inquiry pipeline and a private client workspace — the studio practising what it offers.',
    ],
    facts: [
      { label: 'Role', value: 'Co-founder · VEYRA STUDIO' },
      { label: 'With', value: 'Jashan' },
      { label: 'Status', value: 'Live' },
    ],
    accent: '#43D9FF',
    glyph: 'studio',
  },
  {
    id: 'voxalarm',
    code: 'MEM-007',
    title: 'A Voice for the Morning',
    kicker: 'PRODUCT',
    summary: 'Building VoxAlarm — an offline Android alarm that speaks your own reminder aloud.',
    paragraphs: [
      'VoxAlarm started with a simple, human frustration: alarms ring, but they rarely tell you why they matter. The answer was an alarm that speaks your exact reminder in a voice you choose.',
      'It became an exercise in native engineering — exact alarms, TextToSpeech, ringtone playback, a foreground service, Room persistence and 63 passing JVM unit tests. Real-device verification is the next honest step.',
    ],
    facts: [
      { label: 'Platform', value: 'Android · Kotlin · Jetpack Compose' },
      { label: 'Build', value: 'v1.0 release APK signed' },
      { label: 'Tests', value: '63 JVM tests passing' },
    ],
    accent: '#A6E8FF',
    glyph: 'device',
  },
  {
    id: 'why',
    code: 'MEM-008',
    title: 'Why Build Anything',
    kicker: 'PURPOSE',
    summary: 'A mind driven by curiosity. A vision beyond boundaries — and a bias toward making things real.',
    paragraphs: [
      'Underneath the tools and the titles is a consistent motivation: to understand how intelligent systems work, to become genuinely good at building them, and to create products that make a difference to real people.',
      'The future is intentionally unwritten. The next chapter — deeper AI & ML, data science, useful software and a growing studio — is a direction, not a claim.',
    ],
    facts: [
      { label: 'Driven by', value: 'Curiosity' },
      { label: 'Building toward', value: 'AI · Data · Products · Studio' },
    ],
    accent: '#D9B77A',
    glyph: 'compass',
  },
];
