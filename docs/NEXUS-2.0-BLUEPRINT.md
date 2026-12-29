# NEXUS INFINITY 2.0 — Audit, Creative Blueprint & Production Record

> Status: implemented (working tree, not yet pushed/deployed). Blueprint + QA record below.
> This document separates **fiction** (the NEXUS narrative and speculative worldbuilding) from **verified fact** (Piyush Verma's profile, education and built work).

---

## 1. Audit of NEXUS INFINITY 1.0 (commit `1d22b58`)

### What existed

- Next.js 15.5.29 / React 19 / TypeScript 5.7 / Tailwind 3.4 / Three.js 0.171 / React Three Fiber 10.3 / Drei / postprocessing / Zustand 5.1 / GSAP 3.12.
- A single `/` route, statically prerendered, with a tall scroll track and one fixed R3F Canvas.
- Ten scroll sections named: Prologue, Void Engine, Intelligence Awakening, Seven Domains, Memory Vault, Creator's Forge, Unwritten Future, The Truth, The Human, Next Signal.
- A separate scene component per chapter, swapped through a `SCENES` registry on chapter change.
- A minimal black boot veil with the old origin sigil and a thin line; no task-driven progress.
- Four portraits used across the profile; a 4342-line stylesheet; a well-built editorial fallback; a 680-line procedural Web Audio engine; accessible modal overlays with focus traps; URL deep links (`?chapter=`, `?p=`, `?editorial=1`, `?quality=`, `?webgl=off`).
- All 3D geometry was runtime Three.js primitives, custom shaders and procedural GLSL. No authored 3D asset files existed.

### Baseline verification (run before any 2.0 edit)

- `npm run verify` passed (tsc, `next lint`, production build); `/` = 44.8 kB route, 148 kB First Load JS.
- Headless Chrome (SwiftShader WebGL 2) rendered 14 baseline checkpoints with **0 console/page errors**.
- Baseline captures at `/tmp/opencode/audit/*.png` confirmed the strengths (UI polish, legible overlays, working interactions) and the gaps below.

### Gaps against the 2.0 brief

| Area | 1.0 finding | 2.0 requirement |
| --- | --- | --- |
| Narrative order | Name revealed in Chapter 07, followed by two more chapters; "The Human" was a post-reveal chapter. | 10 exact chapters; **Creator Reveal is Chapter 09**; PIYUSH VERMA appears there and nowhere before; Chapter 10 is Next Connection. |
| Continuity | Every chapter **unmounted and remounted** a separate scene; a warp veil hid cuts. | One persistent world, one camera journey, one light/dust language, physical travel between stations; no fade-to-black cuts. |
| Loading | A ~480 ms black veil with fixed delay. | 5-stage cinematic loading (Unknown → Signal → Awakening → Intelligence Core → Entry) driven by real tasks, skip option, shorter repeat visits, graceful failure. |
| Identity | Geometric cube/line "PV monogram" and circle/crosshair origin sigil, rejected as generic. | New original insignia system: primary, monochrome, favicon, animated and final-reveal versions, plus 3D relief asset. |
| 3D assets | Primitives and shaders only; no inventory. | Original asset pipeline with authored files, textures, inventory, and honest Blender limitation. |
| Visual direction | Dark, glowy and competent, but neon-cyan dominated and primitive-led. | Photoreal-leaning lighting, premium restrained sci-fi, exact 8-colour palette, monumental scale, tactile metal surfaces. |
| Photography | Four portraits distributed across UI/profile. | Exactly **one** untouched existing photo integrated cinematically into the reveal. |
| Scene motion | Scenes snapped in/out; some hidden HUD rails; separate domain scenes mounted in place. | Persistent procedural world corridor + domain worldlets; labels and chapter order aligned throughout. |

### Existing assets worth preserving

- Verified data model (`profile.ts`, `projects.ts`, `domains.ts`, `memories.ts`) — reused with truthful updates.
- Procedural Web Audio engine — extended with 2.0 scene moods; no audio files or third-party samples.
- Accessible overlay primitives, project and memory sheets, contact composer, editorial fallback.
- Quality tiers, reduced-motion / WebGL fallbacks, URL deep-link mechanics, static prerender.

---

## 2. Creative Blueprint — "The Long Meridian"

### Premise

NEXUS INFINITY 2.0 is **one continuous descent through a single cosmic structure**, the *Meridian*: a 440-unit-long corridor of gravity, memory and light. The visitor is not browsing pages; they are travelling inward aboard a single camera. Every chapter is a physical station in the same dark ocean. A thin signal filament runs between stations; dust, starlight, deep-blue fog and the drone score never cut. The reveal is the climax of the journey, after every real thing has been shown; contact is the quiet threshold after it.

NEXUS is a **fictional narrative guide**. Every claim about Piyush Verma, his study, projects and goals comes only from verified repository data.

### The ten stations

| # | Chapter | World station (centre z) | Visual language | Narrative function |
| --- | --- | --- | --- | --- |
| 01 | First Contact | Listening Array (`z = -8`) | A lone derelict probe, needle hull, parabolic dish, debris fields, four expanding signal wavefronts; deep indigo and a single cyan flare. | Something answers. No explanation. The journey begins with a signal. |
| 02 | Birth of the Universe | Stellar Nursery (`z = -56`) | A protostar with volumetric plasma shells, a 1,700-seed spiral accretion field, twin polar jets and a nebula backdrop; violet, electric blue, molten gold. | Scale and origin. The universe is born around the traveller. |
| 03 | Void Engine | The Engine (`z = -104`) | Authored GLB megastructure: layered gyroscopic rings, toothed clamps, gold-alloy ribs, obsidian armor; a gravitational singularity shader at its heart; cool rim + warm furnace core. | The first monumental "aha": a machine older than its stars. |
| 04 | Intelligence Awakening | Neural Cortex (`z = -152`) | Authored GLB neural cage wrapped around a breathing luminous core; thousands of instanced synaptic filaments; four live modes (Signal, Weights, Learning, Inference) reconfigure pulse direction/intensity. | Real machine-learning ideas visualised honestly. |
| 05 | Seven Domains | Hall of Seven Gates (`z = -200`) | Seven authored gate monoliths in a ring, each tinted and sigil-marked; entering one physically flies the camera to a dedicated worldlet (lattice, ocean, orrery, ringed giant, mirror city, interference cloud, foundry) while its dossier opens. | Seven lenses on how the creator thinks; each bound by an explicit honesty note. |
| 06 | Memory Vault | Archive Canyon (`z = -248`) | Rows of authored obelisk tablets with gold inlay, drifting crystal shards, a sealed identity vessel (no name, no photo yet). | Eight truthful fragments of a real learning journey. |
| 07 | Creator's Forge | The Foundry (`z = -296`) | Authored forge dais and project relics: VEYRA prism, VoxAlarm voice monolith, archive core obelisks; ember stream, crucible ring, warm copper light. | Four verified projects; each opens its case file. |
| 08 | Unwritten Future | The Open Horizon (`z = -344`) | Unfinished orbital arc, skeletal scaffolds, six locked light portals receding into golden-blue dawn fog. | Six ambitions deliberately left unwritten; no fake achievements. |
| 09 | Creator Reveal | The Aperture (`z = -392`) | Authored 3D PV insignia relief hanging in a ringed aperture; seven domain beams converge; the selected portrait resolves on an archival plate; DOM name choreography locks **PIYUSH VERMA** last. Profile appears only after the reveal. | The climax. The story's author steps forward. |
| 10 | Next Connection | The Relay Gate (`z = -440`) | Authored signal-gate ring with turning armatures, flowing aperture shader, a warm horizon; calm, open. | Real contact routes and working mailto composer. |

**World spacing:** stations sit 48 world units apart. The camera is driven by a single centripetal Catmull-Rom spline through 31 authored pose knots (a shared threshold pose + two interior poses per chapter + one final exit boundary). Chapter progress is mapped through that spline, so crossing a chapter boundary is a continuous glide, never a remount or fade. Pointer parallax layers on top. Domain entry overrides the spline with a damped flight to the chosen worldlet; exit flies back to the hall.

### Camera choreography

- Wide establishing approach → lateral orbit / push-in → departure toward the seam of the next station.
- Per-chapter FOV curves between 38° and 52° (base values 45–48°) for compression and expansion.
- No abrupt cuts; no black veil. Loading uses its own distinct visual grammar and hands off once.
- Portrait viewports: camera target pulls back so the subject stays in frame; chapter UI docks to the lower third.
- Reduced motion: the experience routes to the calm Editorial Edition (unchanged content, no motion loops, selected photo once).

### Lighting & materials

- Environment: procedural studio panels baked once into a PMREM environment map via Three.js `PMREMGenerator` in `PersistentCosmos.tsx` (deep blue ambient, warm gold rim cards, cyan strip) for PBR metal reflections with no external HDRI.
- Shared fog: `#03040A`, exponential; distant stations appear as ghostly silhouettes.
- Per-station local lighting: at most 2 moving point/directional rigs per visible station; emissive strips + bloom carry the glow.
- Palette tokens exactly: `#03040A`, `#080D19`, `#101B31`, `#397BFF`, `#56E8FF`, `#7655D9`, `#D5B27A`, `#A96C4C`, `#F2F4F8`, `#A5AFBF`.
- Authored PBR materials in GLBs: obsidian alloy, brushed titanium, warm gold/copper, emissive energy.
- Original generated texture maps: panel normal / roughness and brushed-metal micro-detail, produced by `scripts/build-assets.mjs`.

### Original identity system — "The Meridian Seal"

The old cube/crosshair mark is retired. The new insignia is built around **one continuous ascent**:

- Outer form: a bevelled **eight-point meridian lozenge** — a shield drawn from two offset compass points, signifying the crossing of the personal (P) and the vector (V).
- Inner form: the **P** upright and orbital bowl fuse into the left **V** arm that descends to a single vanishing point; the right arm rises out of the frame. One continuous ribbon: origin → orbit → ascent.
- Four small witness points at the cardinal edges mark the four ideas of intelligence (signal, weights, learning, inference); a single apex star marks the creator.
- Variants: **Primary** (full colour, gold + cyan on ink), **Monochrome** (currentColor), **Favicon** (optimised simplified product), **Animated** (SVG stroke draw + star ignition, CSS reduced-motion aware), **Final Reveal** (metal-gradient version with rotating halo rings), plus a **3D relief GLB** for Chapter 09.
- Files: `public/brand/insignia-primary.svg`, `insignia-mono.svg`, `insignia-animated.svg`, `insignia-final.svg`, `favicon.svg`; React components in `src/components/identity/Insignia.tsx` (replacing `Mark.tsx`).

### Selected photograph

- **One file only** is integrated: `public/images/piyush/avatar-square.webp` (720×720, untouched).
- Reason: direct gaze and tight framing read as a cinematic portrait plate; square aspect suits both the 3D archival plate and DOM profile frame.
- The file is never edited, recoloured, filtered, AI-altered or re-cropped in a way that changes identity; presentation uses an outer frame and dark surround only.
- It is withheld from the DOM until the Chapter 09 reveal, then appears once in the 3D plate and once in the profile.
- Other portrait files remain untouched on disk as archive originals but are no longer referenced by the experience or editorial edition.

### Loading experience storyboard

| Stage | Name | Real tasks (13 total) | Visual |
| --- | --- | --- | --- |
| 1 | Unknown | Probe render environment; read visit session. | Black field, dim star seed, thin scanning arc, "UNKNOWN" index. |
| 2 | Signal | Load display fonts; check audio engine capability; validate signal manifest. | Signal waveform resolves, meridian sigil traces itself, pulse ring. |
| 3 | Awakening | Decode selected portrait; preload VEYRA STUDIO imagery; check procedural texture cache. | Counter-rotating gold/cyan arcs, stars bloom, telemetry lines. |
| 4 | Intelligence Core | Fetch + parse all 12 authored GLBs into the shared cache; warm audio engine module; index render tiers. | Orbital ring system locks, centre ignition, data readout. |
| 5 | Entry | Commit visit session; settle layout. Entry choice: enter with sound / enter in silence. | Complete seal, title, active "Enter" threshold; skip remains available. |

Progress reports 13 / 13 real tasks; every percentage point comes from a resolved promise with timeout and failure capture.

- Every stage and the percentage derive from real task promises with error/timeout handling (no infinite trap; any failed task degrades gracefully).
- **Repeat visits** read the local session flag and remove cinematic stage dwell, so cached loads finish near-instantly.
- **Skip** is present from the first frame; skips to the experience in silence. Deep links (`?chapter=`, `?p=`) bypass the loader for QA and sharing.
- After Entry, the loader dissolves with a directional light/scale transition, never a fade-to-black cut between chapters.
- `prefers-reduced-motion` users bypass the cinematic loader and go straight to the calm edition.

### Accessibility & fallbacks

- Semantic sections, skip link, focus-trapped dialogs with Esc, keyboard-navigable chapter rail, world map and tabs.
- `aria-live` for loader stage/progress and reveal lines.
- Editorial Edition preserved for no-WebGL, reduced-motion, `?editorial=1` and context loss.
- Contact:
  - Loader skip + task timeouts + graceful fallback.
  - WebGL context loss → editorial edition.
  - Per-tier particle density, DPR caps, postprocessing and shadow-like budgets.
- Truthfulness: NEXUS is labelled a fictional narrative guide; "honest boundary" notes remain in domains; project notes remain in case files.

### Architecture (2.0)

```
src/
  app/                  layout, page, globals.css (base), v2.css (2.0 layer), manifest/icons
  data/                 story, profile, projects, domains, memories (truth sources)
  world/                layout.ts (stations, camera spline, domain worldlets)
  lib/
    assets.ts           GLB manifest, shared loader cache, useGlb hook
    loader.ts           5-stage task engine
    scroll.ts           continuous progress snapshot
    store.ts            runtime/navigation state
    audio/AudioEngine.ts
    three/              env, glsl, helpers
  components/
    loading/NexusLoader.tsx
    identity/Insignia.tsx
    scenes/             persistent world + station components + domain worldlets
    sections/           DOM chapter panels
    hud/                brand, rail, dock, dialogue, world map
    overlays/           project/dossier/memory sheets
    ExperienceRoot / Experience / ExperienceCanvas / EditorialExperience
scripts/build-assets.mjs  original GLB + texture generation (+ inventory)
public/models/            authored GLB assets
public/textures/          generated texture maps
public/brand/             insignia SVG variants
docs/                     blueprint, asset inventory, QA record
qa/                       Playwright browser QA scripts + screenshots
```

### Performance strategy

- One Canvas, one world, one persistent camera; no per-chapter scene remounts or shader recompilation.
- Authored GLBs use merged geometry where possible; repeated elements (gates, vault tablets, shards, stars) use instancing.
- Shared GLB geometries/materials; only tinted instances clone their own material.
- DPR caps: high 1.75 / balanced 1.25 / performance 1.0; particle density 1 / 0.68 / 0.42.
- Postprocessing (Bloom + CA + Noise + Vignette + ACES) only high/balanced; performance tier uses CSS grain and emissive materials.
- Station visibility culling beyond fog distance; hidden domain worldlets only mounted while a domain is active.
- Static route prerender; loader warms GLBs while UI is still hidden so first scene appears complete.

### Delivery phases

1. Audit + blueprint (this document).
2. Original asset pipeline (12 GLBs, textures, brand SVGs, inventory) + Blender limitation note.
3. Identity + 5-stage / 13-task loader + runtime gate.
4. Persistent world, 31-knot camera spline, 10 stations, 7 domain worldlets.
5. Narrative/chapter DOM, HUD, overlays, editorial parity, data truth update.
6. Integration, QA (typecheck/lint/build/Playwright desktop+mobile+fallbacks), fixes, final report.

---

## 3. Final QA & visual record

### Static verification

- `npm run verify` (`tsc --noEmit`, `next lint`, `next build`) passes with 0 errors and 0 lint warnings.
- `/` is statically prerendered; `/icon.svg`, `/manifest.webmanifest`, `/robots.txt`, `/sitemap.xml`, `/_not-found` are generated.

### Browser QA (headless Chromium, production `next start`)

`qa/qa-v2.mjs` — **147 / 147 checks passed**. Coverage:

| Area | Checks |
| --- | --- |
| Loading theatre | 5 stages rendered, monotonic real-task progress, 13/13 count, skip on first frame, Enter with sound (session commit, focus to `#main-content`, sound on), returning visit shortened, degraded loader on blocked models (warning + Retry + calm edition). |
| Deep links | `?chapter=void-engine&p=0.4` bypasses loader; numeric `?chapter=4` maps 1-based to Ch04; `?editorial=1`, `?webgl=off`, `?skipLoader=1`. |
| Chapters 01–10 | Single canvas, loader absent, zero console/page/request errors, no horizontal overflow, chapter tag/title correct. |
| Identity gating | No "Piyush/Verma" text or `<img>` in DOM for Ch01–Ch08 and Ch09 before `nameStart`; zero portrait network requests before the reveal; name appears at Ch09 p=0.68; only `avatar-square.webp` rendered at profile/Ch10. |
| Ch09 → Ch10 | Profile CTA present at p=0.90, moves to Ch10; HUD `data-revealed=true`; Chapter 10 rail unlocked. |
| Domains | Dossier opens over hub, switcher moves worldlets, same canvas survives flight and rail jump to Ch06. |
| Mobile 390×844 (DPR 2 touch) | Loader + all 10 chapters + reveal name/profile: no horizontal overflow, zero errors; visual review of composition and overlap. |
| Editorial / fallbacks | Editorial desktop + mobile content, no canvas/loader, Ch09 copy, palette; reduced-motion bypasses loader straight to editorial; `?webgl=off` explains WebGL unavailable; 404 status + new copy/link. |

Screenshots written to `/tmp/opencode/qa-v2/` (not committed).

### Issues found in visual review and fixed

1. **Ch09 3D insignia relief** — stroke thickness in `scripts/build-assets.mjs` was far too thin for the 60-unit GLB; thickened ribbons/halo, regenerated GLB; rescaled and repositioned the relief above the name, then reduced to keep it fully in frame.
2. **Ch09 portrait plate** — remounting the mapped `meshBasicMaterial` when the texture resolves fixed the blank white plate; framed as an archival dark-glass/gold plate.
3. **Ch09 DOM profile layer** — added styling for post lines, sticky badge, CTA; raised badge below the HUD on desktop/mobile; added mobile bottom padding so content clears the bottom chrome.
4. **Ch02 whiteout** — traced to near-camera additive `DustField` particles blowing up to full-screen point sprites; added near-distance fade + size clamp in `DustField` and `StarField`, and toned down station glows. All 2.0 chapters benefit.
5. **Ch08 portal composition** — camera interior knots crossed the portal plane too laterally; moved closer to the Meridian axis so locked portals read as receding gates.
6. **Ch05 domain cards** — cards touched the narrator line; increased bottom padding on desktop and more on mobile.
7. **Chapter rail / reveal CTA navigation** — native `window.scrollTo({behavior:'smooth'})` stalled under saturated SwiftShader WebGL; replaced with a short rAF tween in `src/lib/scroll.ts` that manual input cancels. Rail jump and reveal CTA now navigate reliably.

### Honest limitations / not verified

- Blender was unavailable; GLBs are original Three.js-authored exports, not sculpted hero models.
- QA is Chromium-only on Linux with SwiftShader WebGL; physical iOS/Android/Firefox, screen readers, real-GPU frame rates and Lighthouse were not tested.
- Not pushed or deployed; no Vercel CLI is installed in this environment.
- Some legacy 1.0 files (old scene components, `src/components/identity/Mark.tsx`, `public/brand/origin-sigil.svg`, `pv-monogram.svg`) remain on disk unused; they are not referenced by the 2.0 runtime and can be pruned in a follow-up commit.
