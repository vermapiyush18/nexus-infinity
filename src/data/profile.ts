import type { Milestone, SkillGroup, SocialLink } from '@/types';

/**
 * Verified personal content only. Nothing here is inferred from templates:
 * every fact below is supplied by the brief or evidenced by the shipped
 * projects in this repository's sibling folders.
 */
export const PROFILE = {
  name: 'Piyush Verma',
  firstName: 'Piyush',
  role: 'The Creator Behind NEXUS Infinity',
  disciplines: ['B.Tech AI & ML Student', 'Technology Creator', 'Creator of VEYRA STUDIO'],
  supportingLine: 'AI & ML · Data Science · Entrepreneurial ambition',
  email: 'piyush2007.dev@gmail.com',
  locationLine: 'India',
  education: {
    degree: 'B.Tech in Artificial Intelligence and Machine Learning',
    shortDegree: 'B.Tech — AI & ML',
    institution: 'JCDM College of Engineering, Sirsa',
    status: 'Undergraduate',
    note: 'Building foundations in artificial intelligence, machine learning, data and software engineering through coursework and hands-on building.',
  },
  about: [
    'Piyush Verma is an undergraduate pursuing a B.Tech in Artificial Intelligence and Machine Learning at JCDM College of Engineering, Sirsa. He is drawn to the point where intelligent systems, data and thoughtful software meet.',
    'He co-founded VEYRA STUDIO, a creative technology studio designing and building websites, applications and AI-enabled digital products. He also built VoxAlarm, a native Android alarm that speaks your own reminder aloud.',
    'His interests sit across AI & ML, data science, software development and technology entrepreneurship. NEXUS INFINITY is his most personal build yet — a universe imagined in code, designed and engineered from first principles.',
  ],
  /**
   * The single photograph selected for cinematic integration (Chapter 09).
   * 3.0 uses the supplied cinematic poster (root `Piyush Verma.png`),
   * converted to WebP without altering the face or composition. It is the
   * only portrait referenced by the 3.0 experience; all other photographs
   * remain archived on disk but unused.
   */
  photos: {
    selected: {
      src: '/images/piyush/piyush-verma.webp',
      alt: 'Piyush Verma in a cinematic portrait poster, seated in a dark jacket with the NEXUS ring light behind him',
      caption: 'Piyush Verma · selected portrait, unaltered',
      width: 1086,
      height: 1448,
    },
    /** @deprecated archive only — not rendered in NEXUS INFINITY 3.0. */
    primary: {
      src: '/images/piyush/portrait-primary.webp',
      alt: 'Piyush Verma in a dark suit and white shirt, looking at the camera',
      caption: 'Piyush Verma · portrait',
      width: 960,
      height: 1200,
    },
    /** @deprecated archive only — not rendered in NEXUS INFINITY 3.0. */
    full: {
      src: '/images/piyush/portrait-full.webp',
      alt: 'Piyush Verma standing full length in a dark suit',
      caption: 'Piyush Verma · full length',
      width: 900,
      height: 1200,
    },
    /** @deprecated archive only — not rendered in NEXUS INFINITY 3.0. */
    alt: {
      src: '/images/piyush/portrait-alt.webp',
      alt: 'Piyush Verma looking away, thoughtful, in a dark suit',
      caption: 'Piyush Verma · alternate portrait',
      width: 900,
      height: 1200,
    },
    /** @deprecated archive only — not rendered in NEXUS INFINITY 3.0. */
    avatar: {
      src: '/images/piyush/avatar-square.webp',
      alt: 'Piyush Verma',
      width: 720,
      height: 720,
    },
  },
} as const;

export const SOCIALS: SocialLink[] = [
  {
    id: 'email',
    label: 'Email',
    display: 'piyush2007.dev@gmail.com',
    href: 'mailto:piyush2007.dev@gmail.com',
    kind: 'email',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    display: '/in/piyush-verma-aiml',
    href: 'https://linkedin.com/in/piyush-verma-aiml',
    kind: 'linkedin',
  },
  {
    id: 'github',
    label: 'GitHub',
    display: '@vermapiyush18',
    href: 'https://github.com/vermapiyush18',
    kind: 'github',
  },
  {
    id: 'veyra',
    label: 'VEYRA STUDIO',
    display: 'veyra-studio-phi.vercel.app',
    href: 'https://veyra-studio-phi.vercel.app',
    kind: 'studio',
  },
];

/**
 * Grouped toolkit. Levels are intentionally not expressed as percentages —
 * every item is something actually used in study or shipped work.
 */
export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'intelligence',
    title: 'Intelligence & Data',
    note: 'Foundations built through B.Tech AI & ML coursework, self-study and practice. No production ML systems are claimed yet.',
    accent: '#43D9FF',
    skills: ['Python', 'SQL', 'Machine Learning fundamentals', 'Data analysis', 'Data visualisation', 'Neural network concepts'],
  },
  {
    id: 'engineering',
    title: 'Web Engineering',
    note: 'Used to design, build and ship VEYRA STUDIO, Skillora, QERIS Technologies and this experience.',
    accent: '#A6E8FF',
    skills: ['TypeScript', 'React', 'Next.js (App Router)', 'Tailwind CSS', 'Three.js', 'React Three Fiber', 'GSAP', 'HTML & CSS'],
  },
  {
    id: 'platforms',
    title: 'Backend & Platforms',
    note: 'Applied in production-style projects: authentication, row-level security, data modelling and deployment.',
    accent: '#A6E8FF',
    skills: ['Supabase', 'PostgreSQL', 'Row-Level Security', 'REST APIs', 'Zod validation', 'Vercel'],
  },
  {
    id: 'android',
    title: 'Android & Native',
    note: 'Evidenced by VoxAlarm: a native Kotlin application with a signed release build and 63 passing JVM tests.',
    accent: '#D9B77A',
    skills: ['Kotlin', 'Jetpack Compose', 'Android SDK', 'Room', 'AlarmManager', 'TextToSpeech', 'MediaPlayer', 'Foreground services', 'Gradle'],
  },
  {
    id: 'product',
    title: 'Design & Product',
    note: 'The studio and interface craft behind the products — from brand systems to motion.',
    accent: '#D9B77A',
    skills: ['UI/UX design', 'Design systems', 'Brand identity', 'Motion design', '3D interfaces', 'Technical documentation'],
  },
  {
    id: 'practice',
    title: 'Practice',
    note: 'How the work gets made, checked and shipped.',
    accent: '#B8C7D8',
    skills: ['Git & GitHub', 'Testing & QA', 'Performance thinking', 'Accessibility', 'Product research', 'Problem decomposition'],
  },
];

export const MILESTONES: Milestone[] = [
  {
    id: 'veyra',
    status: 'LIVE',
    title: 'Co-founded VEYRA STUDIO',
    detail:
      'A creative technology studio co-founded with Jashan — with a live public platform: cinematic custom-3D website, Supabase-backed CMS, inquiry workflow and private client workspace.',
    href: 'https://veyra-studio-phi.vercel.app',
    linkLabel: 'Visit VEYRA STUDIO',
  },
  {
    id: 'voxalarm',
    status: 'BUILT · PRE-RELEASE',
    title: 'Engineered VoxAlarm v1.0',
    detail:
      'A native Android voice reminder in Kotlin + Jetpack Compose. Debug and signed release APKs built, lint clean, 63 JVM unit tests passing. Real-device verification and store publishing are pending.',
  },
  {
    id: 'public-builds',
    status: 'PUBLIC REPOSITORIES',
    title: 'Shipped full-stack builds in public',
    detail:
      'Skillora — a freelance marketplace with Supabase and Razorpay — and QERIS Technologies — a technology services platform — are public on GitHub with live links.',
    href: 'https://github.com/vermapiyush18',
    linkLabel: 'View GitHub',
  },
  {
    id: 'nexus',
    status: 'THIS SITE',
    title: 'Created NEXUS INFINITY',
    detail:
      'An interactive cinematic universe built with Next.js, React Three Fiber, custom GLSL and Web Audio synthesis — procedural 3D environments, an authored identity reveal and real content.',
  },
];

export const EDUCATION_TIMELINE = [
  {
    phase: 'DEGREE · IN PROGRESS',
    title: 'B.Tech — Artificial Intelligence & Machine Learning',
    place: 'JCDM College of Engineering, Sirsa',
    note: 'Undergraduate study spanning programming, data, mathematics and intelligent systems.',
  },
  {
    phase: 'SELF-DIRECTED · CONTINUOUS',
    title: 'Building to learn',
    place: 'The studio, the terminal and the browser',
    note: 'Full-stack web engineering, native Android, 3D interaction and product design — learned by shipping real projects such as VEYRA STUDIO, VoxAlarm and NEXUS INFINITY.',
  },
];

export const JOURNEY = [
  {
    step: '01',
    title: 'Curiosity',
    text: 'A persistent question: how does a machine come to know something — and how can that knowledge become useful?',
  },
  {
    step: '02',
    title: 'Foundations',
    text: 'Choosing Artificial Intelligence & Machine Learning as a degree, then pairing coursework with deliberate practice in Python, data and software.',
  },
  {
    step: '03',
    title: 'Building',
    text: 'Turning study into shipped work: websites, full-stack products, a native Android app and real-time 3D experiences.',
  },
  {
    step: '04',
    title: 'Venturing',
    text: 'Co-founding VEYRA STUDIO to build digital products and intelligent systems for others — and learning entrepreneurship by doing it.',
  },
];

export const INTERESTS = [
  'Artificial intelligence & machine learning',
  'Data science & analytics',
  'Software engineering',
  'Real-time 3D & interactive web',
  'Interface & motion design',
  'Technology entrepreneurship',
  'Products that make daily life simpler',
];

export const GOALS = [
  'Develop deeper, demonstrable AI & ML expertise — through study and real experiments.',
  'Grow as a data scientist and developer who ships reliable, useful software.',
  'Build applications that solve concrete, everyday problems.',
  'Grow VEYRA STUDIO into a trusted product and technology studio.',
  'Explore technology entrepreneurship with patience and integrity.',
  'Create meaningful future products — and keep asking better questions.',
];
