# NEXUS INFINITY 3.0 — The Infinite Odyssey

One persistent connected WebGL universe, eleven movements, original **Nexus Helm** identity, a real five-stage cinematic 3D boot, and a creator reveal that holds **PIYUSH VERMA** and the supplied portrait back until Chapter 09.

Built with Next.js 15 (App Router), React 19, Three.js 0.171, React Three Fiber 9 / Drei 10, postprocessing, Zustand 5, Tailwind 3.4 and TypeScript 5.7. No external models, HDRIs, third-party textures or audio samples are loaded at runtime.

> NEXUS is an explicitly fictional narrative guide inside the story. Every real claim (education, projects, links, statuses) comes from the verified data registry in `src/data/` with its honesty notes. The speculative chapters are labelled as fiction.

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

Optional environment: copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SITE_URL` to your production origin. No other variables are required.

---

## The eleven movements

One continuous corridor of stations along the Meridian (`stationZ(i) = -8 - 48·i`), one camera spline (34 knots / 11 FOV triples) and one lighting language.

| # | Section id | Label | Title | What happens |
|---|------------|-------|-------|--------------|
| 0 | `prologue` | PROLOGUE | The Signal | A derelict listening probe, signal waves and a single cyan flare. The journey begins with an unknown signal. |
| 1 | `birth` | 01 | Birth of the Universe | Protostar plasma core, volumetric shells, accretion dust and twin polar jets — explicitly speculative fiction. |
| 2 | `void-engine` | 02 | Void Engine | Authored GLB megastructure with gyroscopic rings and a singularity core. |
| 3 | `intelligence` | 03 | Intelligence Awakening | Authored GLB neural cage around a live core; four real ML ideas (Signal, Weights, Learning, Inference) reconfigure the scene. |
| 4 | `domains` | 04 | Seven Domains | Seven gates lead to seven explorable worldlets with dossiers; the camera leaves the spline and returns without a cut. |
| 5 | `vault` | 05 | Memory Vault | Eight truthful learning fragments; authored tablets and a sealed identity vessel (no name or photo). |
| 6 | `forge` | 06 | Creator's Forge | Four verified projects (VEYRA STUDIO, VoxAlarm, Skillora, Qeris Technologies) with case-file overlays. |
| 7 | `future` | 07 | Unwritten Future | Locked portals; no unearned achievements. |
| 8 | `truth` | 08 | The Truth | **New in 3.0.** Engine, core, archive, forge and domain gates converge into one lens above a corridor of light. No creator name, portrait or contact appears. |
| 9 | `reveal` | 09 | Creator Reveal | Nexus Helm 3D relief, selected poster on the profile plate, and the exact reveal text **PIYUSH VERMA** / **THE CREATOR BEHIND NEXUS INFINITY** with verified supporting facts only. |
| 10 | `connection` | 10 | Next Connection | Relay gate, real contact routes and a working mailto composer that opens a pre-filled draft in your own mail app. |

The chapter rail has eleven nodes (Prologue + Chapters 01–10). Chapter 10 stays locked until the Chapter 09 name beat has occurred (or a direct deep link to section 10 is opened). No "Piyush" / "Verma" text or portrait `<img>` exists in the immersive DOM before that beat, and chapters before the reveal make zero network requests for `/images/piyush/piyush-verma.webp`.

---

## Cinematic loading theatre

The 3.0 loader is a translucent HUD over a live 3D boot rendered **inside the same persistent WebGL canvas** that becomes the Prologue. Five stages advance only from **13 real readiness tasks** — no fake progress timers, no synthetic percentages:

| Stage | Name | Real tasks |
|-------|------|------------|
| 01 | UNKNOWN — Probing the environment | two animation frames + WebGL capability probe; read visit session |
| 02 | SIGNAL — Locking carriers | `document.fonts.ready`; Web Audio capability probe; validate `/models/manifest.json` |
| 03 | CORE — Igniting the core | decode and dimension-check the selected portrait; decode featured VEYRA imagery; build procedural hull maps; warm audio moods and quality tiers |
| 04 | ASSEMBLY — Assembling the world | fetch and parse all 12 authored GLBs through the shared cache; settle the eleven-station corridor layout |
| 05 | ARRIVAL — The Odyssey is open | commit the visit session (`nexus-infinity:session:v3`); settle document load and final frame |

- **BootScene** builds the Nexus Helm inside the persistent canvas stage by stage: a lone point → signal rings → gold core ignition → gateway loops and halo → full helm with a linear light sweep. When the loader dissolves, the camera is already at the Prologue pose; there is no cut and the loader never replays on chapter navigation.
- **Skip intro** is a real button available from the first frame.
- At ARRIVAL the visitor chooses **Enter the Odyssey** (silent, no audio autoplay) or **Enter with sound**; focus moves to the primary entry and then to `#main-content`.
- Returning visits reuse cached resources and show a "Welcome back" note (`nexus-infinity:session:v3`).
- If real tasks fail, the loader names what was skipped and keeps **Retry loading** and **Open calm edition** available. A degraded run still reaches a usable state; a failed WebGL probe routes to the Editorial Edition.
- `prefers-reduced-motion: reduce` bypasses the loader and immersive canvas entirely in favour of the Editorial Edition.

---

## Identity — The Nexus Helm

A new original insignia family (not a P/V monogram, not the retired 2.0 lozenge): two angular gateway loops mirror through a shared central nexus to read as an angular infinity sign, with echo-gates, a gold diamond core, an orbital arc and four witness nodes.

| Asset | Purpose |
|-------|---------|
| `public/brand/insignia-primary.svg` | Full-colour primary mark |
| `public/brand/insignia-minimal.svg` | Minimal transparent nav version |
| `public/brand/insignia-mono.svg` | `currentColor` monochrome version |
| `public/brand/insignia-final.svg` | Ceremonial reveal edition with orbital halo |
| `public/brand/insignia-animated.svg` | Five-phase animated mark (line → connect → core → define → sweep); never rotates; reduced-motion safe |
| `public/brand/favicon.svg`, `favicon-64.png`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `src/app/icon.svg` | Favicon family |
| `public/brand/insignia-hires-2048.png`, `public/brand/insignia-primary-1024.png` | High-resolution exports |
| `public/models/origin-insignia.glb` | Procedural 3D relief used by the boot assembly and the Chapter 09 chamber; named groups `HaloA`, `HaloB`, `InsigniaEcho`, `InsigniaGateL`, `InsigniaGateR`, `InsigniaCore`, `WitnessNodes` |
| `public/og.jpg` | 1200×630 social card in 3.0 identity |
| `src/components/identity/Insignia.tsx` | Inline React family used across the UI |

The favicon swaps from `/icon.svg` to `/brand/insignia-final.svg` once the creator is revealed (or immediately in the Editorial Edition). Retired 2.0 files `public/brand/origin-sigil.svg` and `public/brand/pv-monogram.svg` remain untouched on disk for provenance and are unreferenced by `src/`.

---

## Palette

Exact 3.0 tokens (no legacy hexes remain in `src/` or `tailwind.config.ts`):

| Token | Hex | Role |
|-------|-----|------|
| Cosmic black | `#030711` | Page ground, scene fog, clear colour |
| Deep navy | `#071426` | Panels, deep surfaces |
| Abyss blue | `#0B1E38` | Elevated surfaces, atmosphere |
| Electric cyan | `#43D9FF` | Primary energy, signal, focus |
| Ice blue | `#A6E8FF` | Secondary accent, cool highlights |
| Titanium silver | `#B8C7D8` | Secondary text, cool metal |
| Soft white | `#F4F8FF` | Primary text, singularity |
| Champagne gold | `#D9B77A` | Sparingly: key story moments, Truth, final reveal |

Typography remains self-hosted **Space Grotesk** (display), **Inter** (body) and **JetBrains Mono** (labels). Wordmark: `NEXUS INFINITY` with sub-brand `THE INFINITE ODYSSEY`; after the reveal the HUD brand becomes `PIYUSH VERMA / THE CREATOR · NEXUS INFINITY`.

---

## Selected portrait

Exactly **one** primary portrait is used in 3.0: `public/images/piyush/piyush-verma.webp` (1086×1448, VP8 WebP, ~165 KB), converted from the supplied poster `Piyush Verma.png` at the repository root without altering the face or composition. The root PNG remains untouched.

It is the only portrait referenced by `src/data/profile.ts`, the loader's dimension-check task, the Chapter 09 reveal and the Editorial Edition. No face is generated. The older archive photos (`avatar-square.webp`, `portrait-primary.webp`, `portrait-full.webp`, `portrait-alt.webp`) remain untouched on disk but are unreferenced by the 3.0 runtime.

The reveal copy is exact: **PIYUSH VERMA** / **THE CREATOR BEHIND NEXUS INFINITY**. Supporting facts are limited to verified data: B.Tech AI & ML student, interests in AI / ML / Data Science, technology creator, Creator of VEYRA STUDIO, entrepreneurial ambitions. No invented awards, metrics, employers or clients.

---

## URL controls & keyboard

| Control | Effect |
|---------|--------|
| `/?chapter=<id\|index>&p=<0..1>` | Deep link to a section and sticky progress. IDs: `prologue`, `birth`, `void-engine`, `intelligence`, `domains`, `vault`, `forge`, `future`, `truth`, `reveal`, `connection`. Numeric `?chapter=` maps directly to section index: `0` Prologue, `1` Birth, `2` Void Engine, `3` Intelligence, `4` Seven Domains, `8` Truth, `9` Creator Reveal, `10` Next Connection. Legacy aliases: `first-contact`/`signal`→prologue, `core`→intelligence, `human`→reveal, `next-signal`→connection. |
| `/?editorial=1` | Force the static **Editorial Edition** for this visit (no WebGL, no loader) |
| `/?webgl=off` | Same, for testing the WebGL fallback message |
| `/?quality=high\|balanced\|performance` | Override the render tier for this visit |
| `/?skipLoader=1` | Skip the loading theatre (QA / shared links) |
| `M` | Open / close the World Map (`Esc` closes it) |
| `Esc` | Close overlays and return focus to the triggering control |
| `←` / `→` on concept tabs | Move between the four Intelligence concepts |
| Any scroll or wheel input | Immediately releases the Cinematic Tour autopilot |

Deep links to Chapter 08 Truth or Chapter 09 Reveal do **not** pre-reveal the creator; only moving past the Chapter 09 name beat, deep-linking to section 10, or choosing the Editorial Edition reveals identity. Preferences persist under `nexus-infinity:prefs:v1`; visit sessions under `nexus-infinity:session:v3`.

---

## Original assets & tooling disclosure

**Blender is not installed in this environment.** Every 3D asset is authored from scratch with Three.js geometry (lathe, extrude, tube, merged compositions) and exported to binary glTF via `GLTFExporter` in `scripts/build-assets.mjs`. Surface maps (`public/textures/hull-normal.png`, `hull-roughness.png`) are generated with `sharp`. No third-party meshes, HDRIs, textures or audio samples are used.

- 12 GLBs in `public/models/` with `manifest.json` (version 3): `void-engine`, `intelligence-core`, `domain-gate`, `vault-tablet`, `forge-dais`, `relic-veyra`, `relic-voxalarm`, `relic-archive`, `signal-gate`, `origin-insignia`, `listener-probe`, `future-horizon`.
- Full inventory: [`docs/ASSET-INVENTORY.md`](docs/ASSET-INVENTORY.md) and `docs/asset-inventory.json`.
- Regenerate with `node scripts/build-assets.mjs`.
- All audio is synthesised at runtime by `src/lib/audio/AudioEngine.ts`; no AudioContext is created before a visitor gesture.

---

## Architecture

```
src/
  app/                  layout, page, globals.css + v2.css (3.0 layer), manifest/icons, 404
  data/                 verified truth sources: story (11 movements), profile, projects, domains, memories
  world/layout.ts       station coordinates, 34 camera/look spline knots, FOVs, 7 domain world specs
  lib/
    assets.ts           GLB manifest v3, shared loader cache, useGlb hook
    loader.ts           5-stage / 13-task readiness engine (session v3)
    scroll.ts           scroll snapshot + rAF-tweened chapter travel
    store.ts            Zustand runtime/navigation/preferences/reveal gating
    quality.ts          quality tiers + WebGL / reduced-motion detection
    audio/AudioEngine.ts procedural Web Audio score (scene moods / one-shots)
    three/              world shaders, helpers
  components/
    loading/NexusLoader.tsx
    identity/Insignia.tsx
    scenes/world/       persistent world: BootScene + 11 stations + 7 domain worldlets + shared cosmos
    sections/           DOM chapter panels (incl. TruthSection, CreatorRevealSection, PortalSection)
    hud/                brand, chapter rail, control dock, dialogue, world map
    overlays/           project / domain dossier / memory / VoxAlarm schematic sheets
    ExperienceRoot / Experience / ExperienceCanvas / EditorialExperience
scripts/build-assets.mjs  original GLB + texture generation + inventory + OG source
public/models|textures|brand|og.jpg  authored 3D, maps, identity family and social card
docs/                     master plan, asset inventory, delivery report, QA report
qa/                       Playwright QA suite (qa-v3.mjs) + screenshots (ignored qa/shots-v3/)
```

**How it runs.** One fixed R3F `<Canvas>` persists for the whole session. The eleven stations stay in one world, 48 units apart; `CameraRig` samples a single centripetal Catmull-Rom spline and damped pointer parallax. Stations within ±1 chapter remain visible for continuity; hidden domain worldlets mount only while a domain is active and the camera flies there continuously. `BootScene` shares the same canvas and camera handoff into the Prologue. DOM scroll sections drive chapter index and progress; there are no scene remounts or warp cuts between chapters.

**Postprocessing & tiers.** High and Balanced use `EffectComposer` + ACES tone mapping, Bloom, ChromaticAberration and Vignette (High adds Noise). Performance renders without postprocessing and uses CSS grain.

| Tier | DPR | Post FX | Particle density | Environment | MSAA |
|------|-----|---------|------------------|-------------|------|
| High fidelity | 1 – 1.75 | on | 1.00 | on | on |
| Balanced | 0.8 – 1.25 | on | 0.68 | off | on |
| Performance | 0.65 – 1.0 | off | 0.42 | off | off |

**Near-camera particle safety.** Dust and star point shaders fade and size-clamp particles close to the lens, preventing additive whiteouts when the camera passes through a dust disc or star field.

---

## Verification & QA

`npm run verify` (type-check → ESLint → production build) passes. Browser QA uses `playwright-core` driving headless `/usr/bin/google-chrome` with SwiftShader WebGL against a running production server:

```bash
npm run verify
npx next start -p 3100 &
node qa/qa-v3.mjs
```

The canonical 3.0 suite is `qa/qa-v3.mjs`. It covers the five-stage loader (including real 3D boot, stages 01/03/05 captures, Skip from frame 1, sound/silent entry, returning visit, degraded/aborted-model retry and calm escape), deep-link aliases and numeric mapping, chapter sweeps with identity/portrait gating, The Truth convergence meter and closing CTA, reveal thresholds and rail unlock, persistent canvas identity across chapter/domain/CTA transitions, domain dossiers, project modal keyboard focus restoration, cinematic tour/manual scroll/volume controls, mobile 390×844 across all eleven movements, Editorial Edition desktop/mobile, reduced motion, WebGL-off fallback, 404, and static audits (palette, brand assets, portrait dimensions, manifest v3, GLB relief groups, story order, metadata).

Screenshots are written to `qa/shots-v3/` by default (git-ignored); override with `QA_OUT=/path`. The checked-in results summary is `docs/qa-report.json`. See [`qa/README.md`](qa/README.md).

**Not verified / not claimed:** direct pointer hit-testing of the 3D gate/relic meshes on the WebGL canvas (DOM-equivalent controls and overlays are exercised, not pixel-perfect raycast clicks); real iOS Safari, Android Chrome or Firefox on physical devices; screen readers; real-GPU frame rates; Lighthouse scores; audio acoustics in headless Chrome; Vercel deployment (not deployed). QA is Chromium-only on one Linux workstation with SwiftShader.

---

## Known limitations & honest notes

- **No Blender pipeline.** GLBs are procedural Three.js exports, not sculpted hero assets; disclosed in the asset inventory.
- **No form backend.** The contact composer validates and opens a pre-filled `mailto:` draft; it sends nothing itself and says so.
- **VoxAlarm media is an authored schematic** (no public on-device screenshots). **Skillora and Qeris are archive records** with README-derived cards, not fabricated screenshots. VEYRA screenshots are real captures from the live site at build time.
- **Reveal integrity covers the rendered experience, not the HTML source.** The `<noscript>` fallback and Next.js payload include full content, and the Editorial Edition is revealed by design. Nothing visible in the immersive edition shows the name or portrait before the Chapter 09 beats.
- **No fake loader progress.** The five stages map to real promises with timeouts; stage durations vary with device, cache state and network. The QA harness pauses specific real requests / loader awaits only in the test browser to photograph fast stages under SwiftShader — no such pause exists in the product.
- **The loader and Truth copy are labelled as fiction where appropriate.** No production AI claims are made.
- **Deep links are applied on load**, not reflected back into the URL while scrolling.
- **HUD/mobile layout** was tuned for 1440×900 and 390×844 (DPR 2); very short landscape phones were not exhaustively profiled.
- No analytics, cookies or tracking. Only `localStorage` for preferences and the visit session.

See [`docs/NEXUS_INFINITY_3_MASTER_PLAN.md`](docs/NEXUS_INFINITY_3_MASTER_PLAN.md) for the full 3.0 audit, design specification and acceptance criteria, [`docs/NEXUS_INFINITY_3_DELIVERY_REPORT.md`](docs/NEXUS_INFINITY_3_DELIVERY_REPORT.md) for the delivery status with honest labels, and [`docs/ASSET-INVENTORY.md`](docs/ASSET-INVENTORY.md) for the asset inventory.

---

## Deployment

Not deployed from this workspace. To ship:

1. Review and commit the working tree; push to the repository.
2. Import in Vercel (or any Node 22 host): build `npm run build`, start `next start`.
3. Optionally set `NEXT_PUBLIC_SITE_URL` for canonical metadata/sitemap.
4. Re-verify links, email and selected portrait, then run `node qa/qa-v3.mjs` against the deployed preview.

No secrets, databases or external services are required.

---

## Credits

- Design, build, content and QA: Piyush Verma.
- Open-source dependencies: Next.js, React, React Three Fiber, Drei, postprocessing, Three.js, GSAP, Zustand, Tailwind CSS, clsx; `playwright-core` for QA only.
- Fonts: Space Grotesk (Florian Karsten), Inter (Rasmus Andersson / The Inter Project Authors), JetBrains Mono (JetBrains) — SIL Open Font License 1.1.
- NEXUS narrative and world are original fiction; real claims about the creator and projects are limited to `src/data/` with honesty notes.
