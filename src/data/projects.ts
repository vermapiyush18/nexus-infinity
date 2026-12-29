import type { Project } from '@/types';

/**
 * PROJECT REGISTRY — single source of truth for the Creator's Forge and every
 * project surface. To add a project, append an object below.
 *
 * - `installation` chooses the 3D archetype used in the Forge scene
 *   ('veyra' | 'voxalarm' | 'archive'); new objects are laid out automatically
 *   on the forge ring and given a procedural glyph when no bespoke one exists.
 * - `media` accepts { type: 'image', src } with files in /public/images and
 *   { type: 'schematic' } for the built-in VoxAlarm system diagram.
 * - Keep claims truthful: statusLabel, features and notes are shown verbatim.
 */
export const PROJECTS: Project[] = [
  {
    id: 'veyra',
    title: 'VEYRA STUDIO',
    subtitle: 'A creative technology studio for what comes next.',
    category: 'Studio · Digital Products',
    statusKind: 'live',
    statusLabel: 'LIVE · veyra-studio-phi.vercel.app',
    summary:
      'A creative technology studio co-founded with Jashan — designing and engineering websites, applications and AI-enabled digital products, with a live platform and CMS.',
    overview: [
      'VEYRA STUDIO is a creative technology studio co-founded with Jashan. It designs and builds digital products, websites, applications and intelligent systems for organisations that need clarity, craft and reliable engineering.',
      'The public platform pairs a cinematic, custom-3D welcome experience with a Supabase-powered CMS, a validated inquiry workflow and a private client workspace. Its brand system — the V monogram, emerald-and-obsidian palette and editorial typography — runs consistently from favicon to full page.',
    ],
    purpose:
      'Help organisations move from idea to shipped digital product — from the first strategy session through design, engineering, launch and support.',
    services: [
      'Website Development — fast, accessible marketing sites and content platforms.',
      'Web Application Development — dashboards, portals and internal tools built around real workflows.',
      'Mobile App Development — cross-platform products with considered offline states and store-ready builds.',
      'AI & Machine Learning — practical, evaluated integrations with human oversight and privacy boundaries.',
      'UI/UX Design — research-led interfaces, design systems and prototypes.',
      'E-commerce Solutions — storefronts engineered for discovery and dependable checkout.',
      'Automation & Business Tools — connected systems and reliable internal automation.',
      'Branding & Identity — marks, typography, colour and motion that stay consistent everywhere.',
    ],
    technologies: [
      'Next.js 15 (App Router)',
      'React 19',
      'TypeScript',
      'Tailwind CSS',
      'Three.js / React Three Fiber',
      'GSAP',
      'Supabase (PostgreSQL, Auth, Storage)',
      'Zod',
      'Vercel',
    ],
    media: [
      { type: 'image', src: '/images/veyra/home.webp', alt: 'VEYRA STUDIO welcome gate with a large metallic V monogram', caption: 'Welcome gate — the V monogram in real-time 3D.' },
      { type: 'image', src: '/images/veyra/services.webp', alt: 'VEYRA STUDIO services page with an abstract 3D capability illustration', caption: 'Services — capabilities shaped around the problem.' },
      { type: 'image', src: '/images/veyra/work.webp', alt: 'VEYRA STUDIO selected work page with floating archive frames', caption: 'Selected work — an exhibition vault of case studies.' },
      { type: 'image', src: '/images/veyra/studio.webp', alt: 'VEYRA STUDIO team page with orbit illustration', caption: 'Studio — the people behind the work.' },
    ],
    links: [
      { label: 'Visit live site', href: 'https://veyra-studio-phi.vercel.app', kind: 'live' },
      { label: 'GitHub repository', href: 'https://github.com/vermapiyush18/veyra', kind: 'github' },
    ],
    notes: [
      'Screenshots were captured from the live public site.',
      'Client names, revenue and business statistics are not shown because none have been verified or published.',
    ],
    installation: 'veyra',
    accent: '#56e8ff',
    featured: true,
  },
  {
    id: 'voxalarm',
    title: 'VOXALARM',
    subtitle: 'A native Android alarm that speaks your reminder aloud.',
    category: 'Android Application',
    statusKind: 'built',
    statusLabel: 'v1.0 · RELEASE BUILD SIGNED · NOT YET PUBLISHED',
    summary:
      'A voice-first alarm and reminder app in Kotlin + Jetpack Compose. It speaks your exact message at the scheduled time — fully offline, with no account, backend or network permission.',
    overview: [
      'VoxAlarm is a native Android alarm clock that speaks your own reminder message at the scheduled time. It schedules exact alarms with AlarmManager, speaks through Android TextToSpeech, and owns ringtone playback in a typed mediaPlayback foreground service.',
      'It is private by architecture: all data stays on the device in a Room database. No account, no backend, no analytics — and no network permission declared in the manifest.',
    ],
    purpose:
      'Make reminders impossible to ignore and personal to hear — the exact sentence you wrote, spoken at the moment it matters.',
    features: [
      { title: 'Custom alarms', detail: 'One-time (with optional date) or recurring with weekday selection; 12/24-hour time picker; title, required spoken text and a private note that is never read aloud.' },
      { title: 'Spoken reminders', detail: 'The exact saved message is spoken via TextToSpeech, with installed voice, language, speed and pitch controls and a test preview.' },
      { title: 'Sound & delivery', detail: 'Three bundled tones (Chime, Pulse, Bell) or any system ringtone; ring + voice, alternating, voice-only or ringtone-only modes; repetition, vibration and snooze limits.' },
      { title: 'Reliable scheduling', detail: 'AlarmManager setAlarmClock with an exact-alarm permission check and an inexact fallback; alarms re-arm after reboot, app update and time-zone change; duplicate triggers are guarded.' },
      { title: 'Ringing experience', detail: 'A full-screen ringing UI over the lock screen with Stop and Snooze actions, plus a history log of each occurrence and its outcome.' },
      { title: 'Offline by design', detail: 'Room database, DataStore settings, no network permission, no analytics and no account — everything remains on the phone.' },
    ],
    technologies: [
      'Kotlin 2.0.21',
      'Jetpack Compose',
      'Android SDK (min 26 · target 35)',
      'Room',
      'DataStore',
      'AlarmManager',
      'TextToSpeech',
      'MediaPlayer',
      'Foreground Service',
      'Gradle 8.9 · AGP 8.7.3',
    ],
    media: [
      {
        type: 'schematic',
        alt: 'VoxAlarm system schematic showing an alarm firing through AlarmManager, broadcast receiver, foreground service and audio engines',
        caption: 'System schematic — authored for this archive; not a device screenshot.',
      },
    ],
    links: [
      { label: 'GitHub profile (source not yet public)', href: 'https://github.com/vermapiyush18', kind: 'profile' },
    ],
    notes: [
      'Verified in the build reports: debug & signed release APKs assemble, Android Lint reports no issues, and 63 JVM unit tests pass with 0 failures.',
      '40 instrumented tests compile but have not been executed (no device or emulator available). Real-device ringing, TTS and audio output are not yet verified and the app is not published on Google Play.',
      'No device screenshots exist in the supplied assets, so this archive shows an authored schematic instead of a mock screenshot.',
    ],
    installation: 'voxalarm',
    accent: '#7655d9',
    featured: true,
  },
  {
    id: 'skillora',
    title: 'SKILLORA',
    subtitle: 'A full-stack freelance marketplace.',
    category: 'Web Application · Public Archive',
    statusKind: 'archive',
    statusLabel: 'PUBLIC REPOSITORY · LIVE LINK',
    summary:
      'A freelance marketplace connecting clients with skilled freelancers — authentication, services, orders, payments, messaging, reviews and a full admin panel on Next.js, Supabase and Razorpay.',
    overview: [
      'Skillora is a full-stack freelance marketplace built with Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Supabase and Razorpay. Clients discover services across categories such as data analysis, writing, design, programming and digital marketing, then order and pay through the platform.',
      'The repository documents authentication with email and Google OAuth, search and filters, service pages, orders, payments, messaging, reviews, favourites, notifications, dashboards and an admin panel — all backed by PostgreSQL with row-level security.',
    ],
    purpose: 'Give independent freelancers and clients one dependable place to discover, hire, pay and communicate.',
    features: [
      { title: 'Marketplace core', detail: 'Service catalogue, category and skill filters, service detail pages, favourites and search.' },
      { title: 'Accounts & trust', detail: 'Email and Google OAuth authentication, buyer and seller dashboards, reviews and notifications.' },
      { title: 'Orders & payments', detail: 'Order flow with Razorpay payments, messaging between buyers and sellers, and complaint handling.' },
      { title: 'Operations', detail: 'Admin panel, commission handling and Supabase row-level security across the schema.' },
    ],
    technologies: ['Next.js 16 (App Router)', 'React 19', 'TypeScript', 'Tailwind CSS v4', 'Supabase (Postgres, Auth, Storage, Realtime)', 'Razorpay'],
    media: [],
    links: [
      { label: 'GitHub repository', href: 'https://github.com/vermapiyush18/Skillora', kind: 'github' },
      { label: 'Live demo link from repository', href: 'https://skillora-chi-jet.vercel.app', kind: 'live' },
    ],
    notes: ['Included as an archive installation from a public GitHub profile. Description is taken from the repository README.'],
    installation: 'archive',
    accent: '#397BFF',
    featured: false,
    glyphSeed: 1,
  },
  {
    id: 'qeris',
    title: 'QERIS TECHNOLOGIES',
    subtitle: 'A technology services platform with a precision-in-motion identity.',
    category: 'Web Platform · Public Archive',
    statusKind: 'archive',
    statusLabel: 'PUBLIC REPOSITORY · LIVE LINK',
    summary:
      'A full company platform: editorial marketing site, procedural Three.js service scenes, CMS-backed portfolio, admin dashboard and a Cloudflare Worker API — built in TypeScript.',
    overview: [
      'QERIS Technologies is a technology services platform: a public marketing site in a precision-inspired visual system, five-phase and per-service procedural Three.js scenes, a CMS-backed portfolio and insights section, visitor accounts and a secure single-owner admin dashboard.',
      'Its backend is a Cloudflare Worker REST API with D1 and R2 storage, Zod validation and Firebase ID-token verification, with shared types and content in a monorepo.',
    ],
    purpose: 'Present a technology services company through an engineered, editorial digital platform rather than a template site.',
    features: [
      { title: 'Procedural 3D', detail: 'A staged hero sequence and per-service procedural Three.js scenes rendered in the browser.' },
      { title: 'Content platform', detail: 'CMS-backed portfolio and insights with an owner-only admin dashboard.' },
      { title: 'Edge backend', detail: 'Cloudflare Worker REST API on D1 and R2 with Zod validation and Firebase token verification.' },
      { title: 'Engineered quality', detail: 'Shared packages, Playwright end-to-end, accessibility, visual and security journeys.' },
    ],
    technologies: ['Next.js 16 (App Router)', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'Three.js', 'Cloudflare Workers · D1 · R2', 'Zod', 'Playwright'],
    media: [],
    links: [
      { label: 'GitHub repository', href: 'https://github.com/vermapiyush18/qeris-technologies', kind: 'github' },
      { label: 'Live site', href: 'https://qeris-technologies.vercel.app', kind: 'live' },
    ],
    notes: ['Included as an archive installation from a public GitHub profile. Description is taken from the repository README.'],
    installation: 'archive',
    accent: '#d5b27a',
    featured: false,
    glyphSeed: 2,
  },
];

export const FEATURED_PROJECTS = PROJECTS.filter((p) => p.featured);

export function projectIndex(id: string): string {
  const i = PROJECTS.findIndex((p) => p.id === id);
  return String(i + 1).padStart(2, '0');
}
