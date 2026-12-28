# NEXUS INFINITY — A Living Universe

An interactive, cinematic portfolio for **Piyush Verma**: one connected, scroll-driven 3D universe of ten chapters, seven explorable domains, real projects, and a signal that reveals its creator only in **Chapter 07 — The Truth**.

Built with Next.js (App Router), React Three Fiber / Three.js, GSAP, Tailwind CSS, Zustand and the Web Audio API. Every 3D object, texture and sound is generated in code — there are no model, texture or audio files to download.

> NEXUS is an explicitly fictional narrative guide inside the story. All real claims (education, projects, links, statuses) come from the data registry in `src/data/` and are written to be verifiable. See [Known limitations & honest notes](#known-limitations--honest-notes).

---

## Quick start

Requirements: **Node.js 22.x** and **npm ≥ 9**.

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build and local server:

```bash
npm run build
npm run start -- -p 3000
```

Verification (type-check + ESLint + production build):

```bash
npm run verify
```

Optional environment: copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SITE_URL` to your production origin so metadata, `robots.txt` and `sitemap.xml` point at it. No other variables are required.

---

## What is inside

| # | Chapter | 3D centrepiece | What the visitor can do |
|---|---------|----------------|-------------------------|
| — | **Prologue — The Signal** | Dust starfield, pulsing signal node, distant megastructure silhouette | Enter the universe; the HUD, orbit sigil and a silent NEXUS introduction appear |
| 01 | **The Void Engine** | Ring gate, ribbed corridor, floating slabs and travelling energy pulses | Scroll through the scale beat that sets the visual language |
| 02 | **The Intelligence Awakening** | Pulsing ML core, orbiting rings and a neural lattice with distinct modes | Switch between four real concepts (Signal, Weights, Learning, Inference) via tabs — each remodels the lattice and camera framing |
| 03 | **The Seven Domains** | Hub with seven portal gates leading to seven worlds | Open a domain dossier from the orbit strip or the World Map, then step through dossiers with *Next domain*; jump straight into any of the seven 3D worlds |
| 04 | **The Memory Vault** | Archive canyon, floating tablets and eight memory shards | Open any memory fragment (DOM card or 3D shard) in a sheet with prev/next navigation |
| 05 | **The Creator's Forge** | Forge hall with four installations (VEYRA, VoxAlarm, Skillora, Qeris) | Inspect each project in a full overlay: real screenshots, authored schematic, live/GitHub links, verification notes |
| 06 | **The Unwritten Future** | Half-built city, scaffolds, locked portals and a dawn horizon | Explore six ambition portals that honestly name what is *not built yet* |
| 07 | **The Truth** | Destabilising core → converging domains → energy wave → 3D **PV** monogram → name, title and identity crest | The creator is revealed here for the first time. Scroll progress drives the reveal: monogram (~0.20), wave (~0.42), name (~0.68) |
| 08 | **The Human Behind the Universe** | Warm horizon pool, copper halo rings and drifting motes | Human profile: portrait photography, education, skills, journey, goals and interests |
| 09 | **The Next Signal** | Beacon ring radiating signal waves and message shards | Working contact portal: composer that prepares a pre-filled email draft, copy-to-clipboard, real LinkedIn/GitHub links |

Each chapter has its own scroll length (desktop and phone variants) and a dedicated `NexusDialogue` script keyed to scroll progress. Chapters 08 and 09 are scrollable panels inside the pinned stage; the rest use a sticky copy column laid over the live 3D scene.

---

## URL controls & keyboard

| Control | Effect |
|---------|--------|
| `/?editorial=1` | Force the static **Editorial Edition** (full document, no WebGL) |
| `/?webgl=off` | Same as above, for testing the no-WebGL fallback |
| `/?quality=high\|balanced\|performance` | Override the render tier for this visit (also written to preferences) |
| `/?chapter=<id>&p=<0..1>` | Deep link to a chapter and scroll progress, e.g. `/?chapter=truth&p=0.72` or `/?chapter=next-signal&p=0.5`. IDs: `prologue`, `void`, `core`, `domains`, `vault`, `forge`, `future`, `truth`, `human`, `next-signal` |
| `M` | Open / close the World Map (Esc closes it) |
| `Esc` | Close any overlay, panel or menu; focus returns to the control that opened it |
| `Tab` / `Shift+Tab` | First Tab reveals the skip link → jumps to `#main-content`. Overlays trap focus while open |
| `←` / `→` (and `↑` / `↓`) on concept tabs | Move between the four Core concepts with automatic activation |
| Any scroll key / wheel / touch | Releases the cinematic tour immediately |

Preferences (quality tier, sound on/off, volume, reduced-motion toggle) are stored in `localStorage` under `nexus-infinity:prefs:v1`. The OS-level `prefers-reduced-motion: reduce` is respected separately and always wins for first load.

The HUD's bottom-right control dock contains: cinematic tour, sound, volume, World Map, render quality, reduced motion (opens the Editorial Edition), and a "Skip prologue" button that jumps to Chapter 01 while you are in the Prologue.

---

## Architecture

```
src/
  app/
    layout.tsx          fonts (next/font/local), metadata, no author/creator tags
    page.tsx            server shell, <noscript> fallback, JSON-free pre-reveal markup
    globals.css         complete design system (editorial edition included, ~3.7k lines)
    icon.svg            letter-less origin sigil (pre-reveal favicon)
    manifest.ts         PWA manifest (only /icon.svg)
    robots.ts, sitemap.ts, not-found.tsx
  data/                 single source of truth (see "Extending")
    story.ts            10 chapters, dialogue, Core concepts, future ambitions, revelation beats
    profile.ts          person, socials, skills, milestones, education, journey, goals
    domains.ts          7 domains: dossiers, palettes, related projects
    projects.ts         4 projects: media, links, verification notes
    memories.ts         8 memory fragments
  lib/
    store.ts            Zustand store (chapter state, overlays, prefs, reveal, editorial flags)
    quality.ts          quality tiers + WebGL / reduced-motion / device detection
    scroll.ts           scroll runtime shared between director, HUD and scenes
    audio/AudioEngine.ts procedural Web Audio synthesis (no files, gesture-gated)
    three/              gear geometry, monogram builder, GLSL helpers, procedural textures,
                        useCinematicCamera (GSAP-driven camera rig)
  hooks/
    useScrollDirector.ts  rAF loop: metrics, chapter/progress, pointer parallax, autopilot,
                          deep links, reveal cues, audio mood + ducking, scroll lock
    useChapterStage.ts    per-scene chapter-progress subscription
    useQuality.ts         quality config selector
  components/
    ExperienceRoot.tsx    runtime switch: editorial vs immersive, URL params, favicon swap
    Experience.tsx        persistent canvas + 10 semantic scroll sections + HUD + overlays
    ExperienceCanvas.tsx  single fixed R3F <Canvas>, fog, lights, postprocessing, active scene
    scenes/               17 scenes (10 chapter scenes incl. the domain hub + 7 domain worlds)
    sections/             DOM copy and interactive UI for every chapter + ContactForm
    overlays/             Overlay shell (focus trap), ProjectOverlay, DomainDossier,
                          MemoryOverlay, VoxAlarmSchematic
    hud/                  Hud, ChapterRail, ControlDock, WorldMap, WarpVeil, NexusDialogue
    identity/Mark.tsx     OriginSigil + PVMonogram (SVG)
    CanvasBoundary.tsx    React error boundary that falls back to the editorial edition
    EditorialExperience.tsx  accessible static document edition
  types/index.ts          typed content contracts
public/
  brand/                  origin-sigil.svg, pv-monogram.svg
  fonts/                  three self-hosted variable WOFF2 files
  images/piyush/          four portrait WebP files
  images/veyra/           four live-site screenshots (WebP)
  og.jpg                  1200×630 name-free orbital OG image
docs/PLAN.md              original production plan and chapter map
```

**How the universe runs.** There is exactly one persistent WebGL canvas fixed behind the page. Ten tall semantic `<section data-chapter>` elements form the scroll track; scroll position is mapped to a chapter index and a `0..1` progress. The experience mounts only the active chapter's scene (plus the active domain world when a domain is open). Chapter and domain changes trigger a short warp veil and a synthesised whoosh. Camera drift, pointer parallax and reveal beats are driven by GSAP inside a single `requestAnimationFrame` loop (`useScrollDirector`), which also handles scroll locking while an overlay or the World Map is open.

**Postprocessing.** High and Balanced tiers use `@react-three/postprocessing` (`EffectComposer` with ACES filmic tone mapping, Bloom, ChromaticAberration and Vignette; High adds film Noise). Performance renders without postprocessing and uses a CSS grain overlay instead. All materials are physically based or custom-shaded with fixed seeds; nothing loads from a CDN at runtime.

### Quality tiers

| Tier | DPR range | Post FX | Bloom | Particle density | IBL environment | MSAA | CSS grain |
|------|-----------|---------|-------|------------------|-----------------|------|-----------|
| High fidelity | `1 – 1.75` | on | on | 1.00 | on | on | off |
| Balanced | `0.8 – 1.25` | on | on | 0.68 | off | on | on |
| Performance | `0.65 – 1.0` | off | off | 0.42 | off | off | on |

The default tier is detected from pointer type, CPU cores and device memory (then persisted). Changing the tier from the dock remounts the canvas with the new DPR, density and effects; it is a real rendering change, not a label. `?quality=` on the URL takes precedence for that visit.

### Sound design

`src/lib/audio/AudioEngine.ts` synthesises every sound with the Web Audio API: detuned drone oscillators, a filtered noise "air" layer, shimmer partials, a mechanical pulse and layered one-shots (`click`, `open`, `close`, `warp`, `activate`, `surge`, `reveal`, `boom`, `chime`, `portal`). Each scene has a mood (root frequency, filter cutoff, air/shimmer/mech/sub levels); Chapter 07 ducks the bed around the reveal. **No AudioContext is created until the visitor clicks the sound button** — there is no autoplay, no audio files, and volume/mute persist. The sound toggle, volume slider and their focus states live in the dock.

### Reveal integrity (no creator name before Chapter 07)

The name Piyush Verma (and the PV monogram) must not exist anywhere in the immersive document before the visitor scrolls Chapter 07 past the name beat (`REVELATION.beats.nameStart` = 0.68). Guarantees in the code:

- `layout.tsx` metadata sets no `authors` or `creator`; title, description, Open Graph copy and `og.jpg` are name-free.
- The favicon, manifest and apple touch icon are the letter-less origin sigil (`/icon.svg`, `/brand/origin-sigil.svg`). The favicon swaps to `/brand/pv-monogram.svg` only when `revealed` becomes true.
- `memories.ts`, `projects.ts`, `domains.ts` and `story.ts` contain no creator name; project links that happen to contain a username are URLs only.
- `TruthSection`, `HumanSection` and `PortalSection` render creator-specific content only when revealed (or are gated in code), so the name and identity copy are not present in the DOM pre-reveal.
- The HUD brand, World Map, overlays, dialogue, document `<title>` and (by default) the screen-reader text are all name-free until the reveal.

**Two intentional exceptions — please read:**

1. **The Editorial Edition** (`?editorial=1`, `?webgl=off`, `prefers-reduced-motion: reduce`, WebGL unsupported, or the "Reduced motion" dock toggle) is a full static document and **does show the creator's name immediately**. That is a deliberate accessibility / fallback decision: readers who cannot run the immersive experience get the whole portfolio without a scroll-gated reveal.
2. **The `<noscript>` fallback and Next.js Flight payload.** `src/app/page.tsx` includes an accessible `<noscript>` document with the full portfolio content, including the creator's name. Next.js also serialises that content into its inline RSC/Flight `<script>` payload in the initial HTML. A visitor with JavaScript disabled (or anyone running "View Source" / reading `view-source:`) can therefore find the name before scrolling; nothing is *displayed* pre-reveal. This is an accepted trade-off for no-JS accessibility and static prerendering. If a strict "not in HTML source" guarantee is ever required, remove the `<noscript>` block and gate the RSC payload (for example by loading Human/Portal content via a client fetch after reveal) — at the cost of the no-JS edition. This is documented in [Known limitations](#known-limitations--honest-notes).

---

## Extending

All content lives in typed data files (`src/types/index.ts`). In most cases you only edit `src/data/*`; the UI, overlays, editorial edition and deep links read from the same registry.

### Add or edit a project

Edit `PROJECTS` in `src/data/projects.ts` (order defines the index and Forge layout):

```ts
{
  id: 'my-project',                 // unique; used by domain relatedProjectIds
  title: 'My Project',
  subtitle: 'One-line hook',
  category: 'Web app · 2026',
  statusKind: 'live',               // 'live' | 'built' | 'archive' | 'concept'
  statusLabel: 'Live — ...',
  summary: 'Short card summary.',
  overview: ['Paragraph one.', 'Paragraph two.'],
  purpose: 'Why it exists.',
  features: [{ title: 'Feature', detail: 'What it does.' }],
  technologies: ['Next.js', 'TypeScript'],
  media: [
    { type: 'image', src: '/images/my-project/home.webp', alt: '…', caption: '…' },
    { type: 'schematic', alt: '…', caption: '…' },   // renders VoxAlarmSchematic — only for VoxAlarm, or add your own component in ProjectOverlay
  ],
  links: [{ label: 'Visit live site', href: 'https://…', kind: 'live' }],
  notes: ['Anything unverified or private — say it here.'],
  installation: 'archive',          // 'veyra' | 'voxalarm' | 'archive' (3D archetype in ForgeScene)
  accent: '#53e8ff',
  featured: false,
}
```

- `statusKind` drives the footer label ("Live installation", "Signed release build", "Archive installation", "Concept").
- `image` media is shown in a tabbed gallery; `schematic` renders the authored schematic and must be labelled as such. If you add a non-image/non-schematic asset, extend `ProjectMedia` and `ProjectOverlay` styles together.
- Put new images in `public/images/<project>/` (WebP recommended, 1600 px wide). Keep them truthful: use real captures for shipped work, authored diagrams labelled "schematic" otherwise, and the empty-archive card when no public media exists.
- Related projects appear in domain dossiers via `relatedProjectIds` in `domains.ts`.

### Add or edit a domain

Edit `DOMAINS` in `src/data/domains.ts`. The seven domains each have a bespoke 3D world (`DomainScenesA.tsx` / `DomainScenesB.tsx`) mapped by `DomainId` in `types/index.ts` and `ExperienceCanvas.tsx`. Fields: `id`, `index`, `name`, `epithet`, `represents`, `summary`, `experience`, `signals` (grouped lists shown in the dossier), `nexusLine`, optional `honesty` boundary note, `palette` (`primary`, `secondary`, `background`), `relatedProjectIds`.

To add an eighth domain you would: extend `DomainId` in `src/types/index.ts`, add the data entry, create a world component and register it in `ExperienceCanvas.tsx` (`SCENES`), and add a shard to the hub ring in `DomainHubScene.tsx`. The orbit strip, dossier switcher, World Map and editorial cards pick it up automatically. For a palette-only variant, reuse an existing world instead.

### Add or edit a memory fragment

Edit `MEMORIES` in `src/data/memories.ts`: `id`, `code` (`MEM-001`…), `title`, `kicker`, `summary`, `paragraphs`, `facts` (`label`/`value` pairs), `accent`, and `glyph` (`spark` | `path` | `neural` | `data` | `code` | `studio` | `device` | `compass`). Cards, the 3D shard grid (`MemoryVaultScene` reads the array length), the memory sheet and the editorial archive update together. The grid is designed for 8 items; multiples of 4 look best.

### Add or edit a chapter

Chapters are defined in `CHAPTERS` in `src/data/story.ts`: `id`, `number`, `title`, `shortTitle`, `scene`, `heightVh`, `mobileHeightVh`, `accent`, `dialogue` (lines keyed to `at` progress), `worldMapLine`. Because each chapter has bespoke 3D art and DOM copy, a new chapter also needs:

1. a scene component registered in `ExperienceCanvas.tsx` under a new `SceneId`,
2. a section component mapped in `ChapterContent` in `Experience.tsx` (and a matching branch for mobile top-alignment if it is a dense control panel),
3. copy for the editorial edition in `EditorialExperience.tsx`,
4. optional reveal gating if it shows identity content.

Chapter lengths (`heightVh`, `mobileHeightVh`) tune pacing without touching any code. The reveal threshold lives in `REVELATION.beats` (`story.ts`) and must stay in Chapter 07.

### Edit the person, links and social presence

`src/data/profile.ts` holds `PROFILE` (name, role, location, education, email, availability), `SOCIALS` (contact/social links — replace `mailto:` and URLs here; the Portal, form and editorial footer read from it), `SKILL_GROUPS`, `MILESTONES`, `EDUCATION_TIMELINE`, `JOURNEY`, `INTERESTS`, `GOALS`. Use verified facts only and keep the honesty notes intact.

### Replace brand assets and media

- Portraits: `public/images/piyush/{avatar-square,portrait-primary,portrait-alt,portrait-full}.webp` (keep the names; update `alt` in `profile.ts` / `HumanSection.tsx` if the content changes).
- VEYRA screenshots: `public/images/veyra/{home,services,work,studio}.webp`; captions live in `projects.ts`.
- Favicons/monogram: `public/brand/origin-sigil.svg` (letter-less pre-reveal mark, also `src/app/icon.svg`), `public/brand/pv-monogram.svg` (favicon swapped in after the reveal). The in-app marks (header, Truth scene, editorial top bar) are inline React SVG components in `src/components/identity/Mark.tsx`, so keep the two icon files and those components in sync when the mark changes.
- Social image: `public/og.jpg` — 1200×630, must stay name-free to preserve the reveal.

### Quality, sound, and camera tuning

- Tier values: `QUALITY_CONFIG` in `src/lib/quality.ts` (DPR range, postprocessing, density, environment, antialias, grain overlay). Density multiplies particle/instance counts in scenes that consume `useQuality()`.
- Sound: moods per scene in `MOODS` + `moodForScene` in `src/lib/audio/AudioEngine.ts`; one-shot design in `play()`.
- Camera: `src/lib/three/useCinematicCamera.ts`; per-scene staging is in each scene's `useFrame`.
- Chapter pacing and dialogue beats: `CHAPTERS[*].heightVh` / `dialogue`.

### A real contact backend

The shipped composer validates the form in the browser and then opens a pre-filled `mailto:` draft (plus a "Copy message" fallback). It never claims a message was sent. If you add a backend:

1. create an API route (e.g. `src/app/api/contact/route.ts`) with server-side validation, rate limiting and a real email provider,
2. replace the draft step in `ContactForm.tsx` with a `fetch` POST and show a truthful success/error state,
3. remove the `mailto:` fallback status copy and update the editorials' contact notes and this README.

---

## Accessibility & resilience

- **Keyboard-first parity.** Skip link as the first focusable element; overlays are `role="dialog" aria-modal="true"` with focus trapping, initial focus, Esc-to-close and focus restoration; tabs implement `aria-selected`/`aria-controls` and arrow-key activation; dock panels are labelled dialogs; form errors use `aria-invalid`, `aria-describedby` and move focus to the first invalid field.
- **Reduced motion.** `prefers-reduced-motion: reduce` (and the dock toggle) routes to the static Editorial Edition — no autoplaying motion, no WebGL.
- **No WebGL.** A capability probe runs before mounting the canvas; unsupported devices get the Editorial Edition with a note explaining why. A React error boundary around the canvas also falls back to the editorial edition if the context is lost or the scene throws.
- **No JavaScript.** `src/app/page.tsx` renders a semantic `<noscript>` document containing the complete portfolio (bio, work, links, contact) so the content is still reachable.
- **Semantic structure.** Ten labelled `<section>` landmarks (`aria-label="04 — The Memory Vault"` etc.), a single `<main id="main-content">`, headings in order, field errors announced with `role="alert"` and composer feedback with `role="status"` (or `role="alert"` on error) in `ContactForm.tsx`, and screen-reader-only labels on every icon button.
- **Pointer/touch.** All 3D interactions have DOM equivalents; mobile layouts pin dense chapters below the HUD, compact the cards to 2-column grids, and pad scrollable panels above the floating dock. Focus-visible outlines are never removed without a replacement.

---

## Asset inventory

| Asset | Location | Notes |
|-------|----------|-------|
| Display font | `public/fonts/SpaceGrotesk-Variable.woff2` (22 KB) | SIL Open Font License 1.1 |
| Text font | `public/fonts/Inter-Variable.woff2` (48 KB) | SIL Open Font License 1.1 |
| Mono font | `public/fonts/JetBrainsMono-Variable.woff2` (31 KB) | SIL Open Font License 1.1 |
| Portraits | `public/images/piyush/` — 4 WebP files (~552 KB total) | avatar-square, portrait-primary, portrait-alt, portrait-full |
| VEYRA screenshots | `public/images/veyra/` — home, services, work, studio WebP (~149 KB total) | Captured from the live VEYRA STUDIO site |
| Brand SVGs | `public/brand/` — origin-sigil.svg, pv-monogram.svg | Inline React versions live in `src/components/identity/Mark.tsx` |
| Favicon | `src/app/icon.svg` → `/icon.svg` | Letter-less origin sigil |
| Social image | `public/og.jpg` (92 KB, 1200×630) | Name-free orbital artwork |
| 3D models / textures | none on disk | All geometry, procedural textures, shaders and particles are generated at runtime |
| Audio | none on disk | 100% Web Audio synthesis in `AudioEngine.ts` |

Total `public/` payload: ≈ 0.9 MB including `og.jpg` (≈ 790 KB without it). Fonts are self-hosted via `next/font/local`; there are no third-party runtime scripts, analytics or font CDNs.

---

## Verification & QA

`npm run verify` (`tsc --noEmit` → `next lint` → `next build`) completes cleanly; the app builds as statically prerendered routes (`/`, `/icon.svg`, `/manifest.webmanifest`, `/robots.txt`, `/sitemap.xml`, `/_not-found`).

Browser QA was performed with **Playwright (playwright-core) driving headless Chromium** against the production server (`next start`) on this repository. Scripts and screenshots are development artifacts (not shipped); results:

| Area | Result |
|------|--------|
| Chapter gallery, desktop 1440×900 | All 10 chapters render with zero console errors; full-res screenshots reviewed for composition and legibility |
| Deep links | `?chapter=<id>&p=<p>` lands on the right chapter and progress for every chapter; pointer/wheel interaction resumes naturally |
| Viewports | 1920×1080, 1440×900, tablet 834×1112 (DPR 1.5), phone 390×844 (DPR 2 touch): no horizontal overflow, no console errors, no clipped panels after the phone/HUD fixes |
| Editorial edition | `?editorial=1`, `?webgl=off`, and emulated `prefers-reduced-motion` all show the full editorial document, no canvas, name present, zero console errors; "Enter immersive edition" removes the URL override and reload stays immersive |
| Pre-reveal name gating | `document.body.innerText` matches no `piyush|verma` at `prologue`, `void`, `core`, `domains`, `vault`, `forge`, `future`, and `truth` at `p ≤ 0.68`; at `p = 0.685` and above the name is present, the HUD reports `data-revealed="true"` and the favicon has swapped to `/brand/pv-monogram.svg` (the beat is authored at `nameStart = 0.68`, reached through scroll smoothing). Dossier, World Map, project overlays and memory overlays were checked pre-reveal too |
| HTML head & assets | No creator name in `<head>`, no `author`/`creator` meta tags; manifest references only `/icon.svg`; apple-touch-icon is the origin sigil; all `/icon.svg`, `/brand/*.svg`, `/og.jpg`, `/manifest.webmanifest`, `/robots.txt`, `/sitemap.xml` return 200 |
| Overlays | Dossier opens/closes with Esc and focus restored; dossier *Next domain* steps to the next world; VEYRA overlay switches four screenshot tabs and scrolls; VoxAlarm schematic renders; Skillora/Qeris show the labelled archive card; memory sheet prev/next works; World Map jumps to chapters and domain gates (e.g. gate 03 opens the Machine Kingdom dossier) |
| Contact composer | Empty submit: 3 inline errors, `aria-invalid` on all three, focus moved to name, status "Please fix the highlighted fields first. Nothing has been sent or opened."; invalid email: one error and focus on email; valid submit: status "Draft prepared — not sent yet.", a `mailto:piyush2007.dev@gmail.com?subject=…` draft link is built, no HTTP POST is made; "Copy message" writes "To / Subject / body" to the clipboard and flips to "Copied" (verified with clipboard permissions granted) |
| Sound gating | With `AudioContext` instrumented, 0 constructions before any gesture; 1 after clicking the sound button; aria-label flips "Turn sound on" → "Mute sound" with `aria-pressed`; volume panel opens, slider updates, state persists in `localStorage`; Esc closes the panel and mute toggles back |
| Cinematic tour | Clicking "Start cinematic tour" advances `window.scrollY` while running and flips to "Pause cinematic tour"; wheel/pointer/key input releases autopilot and scrolling stops immediately |
| Quality tiers (1440×900, DPR 2, Core p=0.5) | High: canvas backing 2520×1575, post-FX on, grain overlay off, ~50 fps; Balanced: 1800×1125, post-FX on, grain overlay on, ~60 fps; Performance: 1440×900, post-FX off, grain overlay on, ~60 fps. No WebGL context loss, no console errors. Headless numbers are indicative, not a real-GPU benchmark |
| Quality persistence | Switching to Performance in the dock changes canvas size/grain immediately; preferences survive reload without URL override; `?quality=high` overrides a stored lower tier for that visit |
| Keyboard & focus | First Tab lands on the skip link and Enter moves focus to `#main-content`; the concept tabs respond to ArrowRight with selection + panel heading update; `M` opens the World Map; 28 consecutive Tabs stay inside the overlay; Esc closes and restores focus to the trigger |
| Scroll panels | On Chapter 08 and 09, wheel input scrolls the inner panel to its end before the page scroll resumes (no trap) |
| Scroll-panel / wheel / touch smoke tests | Wheel, touch and keyboard-driven scrolling all exercised in the chapter gallery and autopilot tests |
| External links | All 8 outbound URLs in the data registry returned HTTP 200 during the audit (VEYRA live + repo, Skillora live + repo, Qeris live + repo, LinkedIn, GitHub profile); `mailto:` opened as a draft in the contact test |
| Security headers | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` present; `X-Powered-By` removed |

**Not tested / not claimed:** real iOS Safari, Android Chrome or Firefox on physical devices; screen readers (VoiceOver/NVDA/TalkBack); real-GPU frame rates; Safari's `AudioContext` unlocking nuances; Windows high-contrast mode; Lighthouse scores. The QA above is Chromium-only on a single Linux workstation and is reported as such.

---

## Known limitations & honest notes

- **No form backend.** The contact composer never sends anything itself — it validates, then opens a pre-filled `mailto:` draft with a copy-to-clipboard fallback. Status copy is explicit: "Draft prepared — not sent yet."
- **Reveal integrity covers the rendered experience, not the HTML source.** As described above, the `<noscript>` fallback and Next.js Flight payload include full content (including the creator's name) in the initial HTML, and the Editorial Edition shows it by design. Nothing visible in the immersive edition reveals the name before the Chapter 07 beat.
- **VoxAlarm media is an authored schematic.** The VoxAlarm source repository and on-device screenshots are not public (and no real-device testing was done for that Android project). The overlay shows `VoxAlarmSchematic.tsx`, labelled "Authored schematic — not a device screenshot", and the copy states the real verification boundary: 63 JVM tests pass, 40 instrumented tests not run, debug and signed release APKs built, lint clean, not on Google Play.
- **Skillora and Qeris are archive records.** No public UI captures exist for them; both show a "PUBLIC ARCHIVE · README-DERIVED RECORD" card rather than a fabricated screenshot. Their repositories and live links are real and verified.
- **VEYRA screenshots are real captures** of `veyra-studio-phi.vercel.app` at build time; if the live site changes, refresh `public/images/veyra/*.webp` and the captions in `projects.ts`.
- **Several domains are explicitly imaginative.** The data layer tags boundaries (e.g. "The Cosmic Frontier is explicitly fictional…"), and the Core chapter carries a persistent note that NEXUS is a fictional narrative guide and no production AI backend is claimed.
- **No Blender / external 3D authoring.** All geometry is procedural Three.js primitives, custom gear/monogram builders and GLSL — intentional for portability, but it limits sculpted hero assets. Adding GLB files is possible via `useGLTF` but they would need a feature/quality budget and a loading state.
- **Fonts and images** were self-hosted from open-licensed or self-owned sources; there is no licence file in the repo for the fonts beyond this note (Space Grotesk, Inter and JetBrains Mono are SIL OFL 1.1).
- **Preferences and URL features are client-side only.** `?chapter=` deep links are applied on first load after layout settles; they are not reflected back into the URL while scrolling. `?quality=`/`?editorial=` overrides aside, nothing is server-rendered dynamically — every route is static.
- **HUD and phone layout** were tuned against 390×844, 834×1112, 1440×900 and 1920×1080. Very short landscape phones (e.g. 667×375) and unusual aspect ratios were not exhaustively profiled; the sticky copy column may need further compaction there.
- **No analytics, no cookies, no tracking.** Only `localStorage` for preferences.

---

## Deployment

### Vercel (recommended)

1. Push this directory to a Git repository.
2. Import it in Vercel — the Next.js framework preset is detected automatically (build `npm run build`, Node 22).
3. Add the environment variable `NEXT_PUBLIC_SITE_URL=https://<your-production-domain>` (Project → Settings → Environment Variables) so OG URLs, `robots.txt` and `sitemap.xml` use the real origin. If unset, they fall back to `https://nexus-infinity.vercel.app`.
4. Deploy. No secrets, databases or external services are required. Security and cache headers come from `next.config.ts`; no `vercel.json` is needed.

### Any Node host

```bash
npm ci
npm run build
NEXT_PUBLIC_SITE_URL=https://your-domain.example npm run start -- -p 3000
```

Run behind an HTTPS reverse proxy (nginx, Caddy, etc.). The app only needs Node 22 at runtime; there are no native dependencies beyond the standard Next.js toolchain. The server must be restarted after a rebuild. Ensure gzip/brotli is enabled and `/fonts/*` is served with long-lived immutable caching (configured in `next.config.ts`).

Before going live, re-check the links and contact email in `src/data/profile.ts`, `src/data/projects.ts` and `public/og.jpg`, and skim the [Known limitations](#known-limitations--honest-notes) section so the live site's claims stay truthful.

---

## Credits & provenance

- **Design, build, content and QA:** Piyush Verma.
- **Open-source dependencies:** Next.js, React, React Three Fiber, Drei, postprocessing, Three.js, GSAP, Zustand, Tailwind CSS, clsx; `playwright-core` for QA only. Versions are pinned in `package.json`.
- **Fonts:** Space Grotesk (Florian Karsten), Inter (Rasmus Andersson / The Inter Project Authors), JetBrains Mono (JetBrains) — SIL Open Font License 1.1.
- **Narrative note:** The voice named NEXUS, VEYRA STUDIO's document, and the generated 3D universe are part of the portfolio's own fiction and visual direction; real-world claims about the creator and his projects are limited to what is recorded in `src/data/` with its honesty notes.

The original experience plan is preserved in [`docs/PLAN.md`](docs/PLAN.md).
