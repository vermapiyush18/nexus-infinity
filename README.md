# NEXUS INFINITY 2.0 — The Long Meridian

A cinematic, single-continuous-story universe and portfolio for **Piyush Verma**. Ten chapters are physical stations along one persistent 3D corridor (the *Meridian*), travelled by one camera on one spline, with one shared sky, light language and procedural audio score. **PIYUSH VERMA** is revealed last, in **Chapter 09 — Creator Reveal**; Chapter 10 is Next Connection.

Built with Next.js 15 (App Router), React 19, Three.js 0.171, React Three Fiber 9 / Drei 10, postprocessing, Zustand 5, Tailwind 3.4 and TypeScript 5.7. No external models, HDRIs, textures, images from third parties, or audio samples are loaded at runtime.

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

## The ten chapters

| # | Chapter | Station (`z`) | What happens |
|---|---------|--------------|--------------|
| 01 | **First Contact** | Listening Array (`-8`) | A derelict probe, signal waves and a single cyan flare. The journey begins with a signal. |
| 02 | **Birth of the Universe** | Stellar Nursery (`-56`) | Protostar plasma core, volumetric shells, accretion dust and twin polar jets — clearly marked speculative fiction. |
| 03 | **Void Engine** | The Engine (`-104`) | Authored GLB megastructure with gyroscopic rings and a singularity core. |
| 04 | **Intelligence Awakening** | Neural Cortex (`-152`) | Authored GLB neural cage around a live core; four real ML ideas (Signal, Weights, Learning, Inference) reconfigure the scene. |
| 05 | **Seven Domains** | Hall of Seven Gates (`-200`) | Seven gates lead to seven explorable worldlets with dossiers. |
| 06 | **Memory Vault** | Archive Canyon (`-248`) | Eight truthful learning fragments; authored tablets and a sealed identity vessel (no name or photo yet). |
| 07 | **Creator's Forge** | The Foundry (`-296`) | Four verified projects (VEYRA STUDIO, VoxAlarm, Skillora, Qeris Technologies) with case-file overlays. |
| 08 | **Unwritten Future** | The Open Horizon (`-344`) | Six deliberately locked portals; no unearned achievements. |
| 09 | **Creator Reveal** | The Aperture (`-392`) | 3D Meridian Seal relief, converging domain beams, selected portrait plate, and the name choreography that reveals **PIYUSH VERMA** last (nameStart 0.64, nameLock 0.70, profile from 0.84). |
| 10 | **Next Connection** | The Relay Gate (`-440`) | Real contact routes and a working mailto composer that opens a pre-filled draft in your own mail app. |

Chapter 10 stays locked in the chapter rail until the Chapter 09 name beat has occurred. The selected photograph and the creator name are absent from the immersive DOM before that beat.

---

## Loading theatre

The old fixed-delay boot veil is gone. The 2.0 loader is a five-stage sequence — **Unknown → Signal → Awakening → Intelligence Core → Entry** — driven by **13 real tasks** (timeouts + failure capture; no fake progress, no trap):

1. **Unknown** — probe render environment, read visit session.
2. **Signal** — load fonts, check audio engine capability, validate signal manifest.
3. **Awakening** — decode the selected portrait, preload VEYRA imagery, check procedural texture cache.
4. **Intelligence Core** — fetch and parse all 12 authored GLBs through the shared cache, warm the audio module, index render tiers.
5. **Entry** — commit the visit session, settle layout; present **Enter with sound / Enter in silence**.

- Skip is available on the first frame.
- Repeat visits shorten the sequence by reusing cached resources and the visit flag.
- If real tasks fail, the loader reports what was skipped and still lets you enter, retry, or open the calm Editorial Edition.
- `?chapter=`, `?p=`, `?skipLoader=1`, `?editorial=1` bypass the loader; `prefers-reduced-motion: reduce` and missing WebGL go straight to the Editorial Edition.

---

## URL controls & keyboard

| Control | Effect |
|---------|--------|
| `/?chapter=<id>&p=<0..1>` | Deep link to a chapter and sticky progress. IDs: `first-contact`, `birth`, `void-engine`, `intelligence`, `domains`, `vault`, `forge`, `future`, `reveal`, `connection`. Numeric `?chapter=1..10` maps 1-based. Legacy ids `prologue`, `core`, `truth`, `human`, `next-signal` are aliased. |
| `/?editorial=1` | Force the static **Editorial Edition** for this visit (no WebGL, no loader) |
| `/?webgl=off` | Same, for testing the WebGL fallback |
| `/?quality=high\|balanced\|performance` | Override the render tier for this visit |
| `/?skipLoader=1` | Skip the loading theatre (QA / shared links) |
| `M` | Open / close the World Map (Esc closes it) |
| `Esc` | Close overlays and return focus to the triggering control |
| `←` / `→` on concept tabs | Move between the four Intelligence concepts |
| Any scroll input | Releases the cinematic tour immediately |

Preferences (quality tier, sound, volume, reduced motion) persist in `localStorage` under `nexus-infinity:prefs:v1`. The OS `prefers-reduced-motion: reduce` setting always wins for first load.

---

## Identity — the Meridian Seal

The old PV monogram and origin sigil are replaced by the **Meridian Seal**: a bevelled lozenge frame holding a merged **P** bowl and **V** ribbon, four witness dots and an apex star.

- `public/brand/insignia-primary.svg` — full-colour primary
- `public/brand/insignia-mono.svg` — currentColor monochrome
- `public/brand/insignia-animated.svg` — stroke-draw animation, reduced-motion aware
- `public/brand/insignia-final.svg` — final-reveal edition with orbital halo
- `public/brand/favicon.svg`, `src/app/icon.svg`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`
- `public/models/origin-insignia.glb` — extruded 3D relief used at the Chapter 09 Aperture
- React components in `src/components/identity/Insignia.tsx`

The favicon is `/icon.svg` before the reveal and swaps to `/brand/insignia-final.svg` once the creator is revealed (or immediately in the Editorial Edition).

---

## Original assets & tooling disclosure

**Blender is not installed in this environment.** Every 3D asset was authored from scratch in Three.js geometry (lathe, extrude, tube, torus, merged compositions) and exported to binary glTF via `GLTFExporter` in `scripts/build-assets.mjs`. Texture maps (`public/textures/hull-normal.png`, `hull-roughness.png`) are generated with `sharp`. No third-party meshes, HDRIs, textures or audio samples are used.

- 12 GLBs in `public/models/` (void-engine, intelligence-core, domain-gate, vault-tablet, forge-dais, relic-veyra, relic-voxalarm, relic-archive, signal-gate, origin-insignia, listener-probe, future-horizon) plus `manifest.json`.
- Full inventory: [`docs/ASSET-INVENTORY.md`](docs/ASSET-INVENTORY.md) and `docs/asset-inventory.json`.
- Regenerate with `node scripts/build-assets.mjs`.
- All audio is synthesised at runtime by `src/lib/audio/AudioEngine.ts`; no AudioContext is created before a visitor gesture.

### Selected photograph

Exactly **one** existing photograph is integrated: `public/images/piyush/avatar-square.webp` (720×720, untouched). It is withheld from the DOM until the Chapter 09 reveal, then appears on the 3D archival plate and in the profile panel (and in the Editorial Edition). Other portrait files remain untouched on disk as archive originals but are not referenced by 2.0.

---

## Architecture

```
src/
  app/                  layout, page, globals.css (base), v2.css (2.0 layer), manifest/icons, 404
  data/                 verified truth sources: story, profile, projects, domains, memories
  world/layout.ts       station coordinates, 31 camera/look spline knots, FOVs, 7 domain world specs
  lib/
    assets.ts           GLB manifest, shared loader cache, useGlb hook
    loader.ts           5-stage / 13-task engine
    scroll.ts           scroll snapshot + rAF-tweened chapter travel
    store.ts            Zustand runtime/navigation/preferences
    quality.ts          quality tiers + WebGL / reduced-motion detection
    audio/AudioEngine.ts procedural Web Audio score (55+ scene moods / one-shots)
    three/              world shaders, helpers, legacy monogram builder
  components/
    loading/NexusLoader.tsx
    identity/Insignia.tsx
    scenes/world/       persistent world: 10 stations, domain worldlets, shared cosmos
    sections/           DOM chapter panels (incl. Ch01 opening plate, Ch02 Birth, Ch09 reveal)
    hud/                brand, chapter rail, control dock, dialogue, world map
    overlays/           project / domain dossier / memory / VoxAlarm schematic sheets
    ExperienceRoot / Experience / ExperienceCanvas / EditorialExperience
scripts/build-assets.mjs  original GLB + texture generation + inventory
public/models|textures|brand  authored 3D, maps and insignia variants
docs/                     blueprint, asset inventory, plan
qa/                       Playwright QA script (qa-v2.mjs) + baseline audit
```

**How it runs.** One fixed R3F `<Canvas>` persists for the whole session. The ten stations stay in one world, 48 units apart; `CameraRig` samples a single centripetal Catmull-Rom spline (31 pose knots) and damped pointer parallax. Stations within ±1 chapter remain visible for continuity; hidden domain worldlets mount only while a domain is active and the camera flies there continuously. DOM scroll sections drive chapter index and progress; there are no scene remounts or warp cuts between chapters.

**Postprocessing & tiers.** High and Balanced use `EffectComposer` + ACES tone mapping, Bloom, ChromaticAberration, Vignette (High adds Noise). Performance renders without postprocessing and uses CSS grain.

| Tier | DPR | Post FX | Particle density | Environment | MSAA |
|------|-----|---------|------------------|-------------|------|
| High fidelity | 1 – 1.75 | on | 1.00 | on | on |
| Balanced | 0.8 – 1.25 | on | 0.68 | off | on |
| Performance | 0.65 – 1.0 | off | 0.42 | off | off |

**Near-camera particle safety.** Dust and star point shaders fade and size-clamp particles close to the lens, preventing additive whiteouts when the camera passes through a dust disc or star field.

---

## Verification & QA

`npm run verify` (tsc → next lint → next build) passes; all routes are statically prerendered.

Browser QA uses Playwright (`playwright-core`) driving headless Chromium on the production server. The canonical suite is `qa/qa-v2.mjs` (requires a running `next start -p 3100`); it currently records **147/147 checks passed** across:

- Loader: 5 stages, monotonic real-task progress, 13/13 tasks, entry focus/session, returning-visit shortening, skip, deep-link bypass, degraded/error loader with retry + calm-edition escape.
- Chapters 01–10: canvas identity, zero console/page/request errors, no horizontal overflow, DOM identity gating (no name/photo before Ch09 beats; only `avatar-square.webp` after), single canvas across chapter and domain travel.
- Chapter 09: pre-reveal, confirmed, name and profile beats; CTA moves to Chapter 10; rail unlock.
- Domains: dossier opens over hub, switcher works, same canvas survives worldlet flight and rail navigation.
- Fallbacks: Editorial Edition (`?editorial=1`) desktop + mobile, reduced-motion, `?webgl=off`, 404 page, mobile loader + every chapter at 390×844 (DPR 2).
- Visual review: desktop and mobile screenshots inspected for composition, legibility and overlap; issues found and fixed (Ch09 seal/profiling, near-camera dust whiteout, Ch02 exposure, Ch08 portal framing, Ch05 card/dialogue overlap, mobile reveal badge under HUD, smooth-scroll reliability under saturated WebGL).

Screenshots are written to `/tmp/opencode/qa-v2` during runs and are not committed.

**Not verified / not claimed:** real iOS Safari, Android Chrome or Firefox on physical devices; screen readers; real-GPU frame rates; Lighthouse scores; Vercel deployment (not deployed). QA is Chromium-only on one Linux workstation with SwiftShader WebGL.

---

## Known limitations & honest notes

- **No Blender pipeline.** GLBs are procedural Three.js exports, not sculpted hero assets; this is disclosed in the asset inventory. Blender unavailable in the build environment.
- **No form backend.** The contact composer validates and opens a pre-filled `mailto:` draft; it sends nothing itself and says so.
- **VoxAlarm media is an authored schematic** (no public on-device screenshots). **Skillora and Qeris are archive records** with README-derived cards, not fabricated screenshots. VEYRA screenshots are real captures from the live site at build time.
- **Reveal integrity covers the rendered experience, not the HTML source.** The `<noscript>` fallback and Next.js payload include full content, and the Editorial Edition is revealed by design. Nothing visible in the immersive edition shows the name or photo before the Chapter 09 beats.
- **Several domain worldlets are explicitly imaginative** and carry honesty notes; NEXUS is a fictional narrative guide and no production AI claims are made.
- **Deep links are applied on load**, not reflected back into the URL while scrolling.
- **HUD/mobile layout** was tuned for 1440×900, 390×844 and 360–430px-wide phones; very short landscape phones were not exhaustively profiled.
- No analytics, cookies or tracking. Only `localStorage` for preferences.

See [`docs/NEXUS-2.0-BLUEPRINT.md`](docs/NEXUS-2.0-BLUEPRINT.md) for the full blueprint, audit and QA record, and [`docs/ASSET-INVENTORY.md`](docs/ASSET-INVENTORY.md) for the asset inventory.

---

## Deployment

Not deployed from this workspace. To ship:

1. Review and commit the working tree; push to the repository.
2. Import in Vercel (or any Node 22 host): build `npm run build`, start `next start`.
3. Optionally set `NEXT_PUBLIC_SITE_URL` for canonical metadata/sitemap.
4. Re-verify links, email and selected portrait, then run `node qa/qa-v2.mjs` against the deployed preview.

No secrets, databases or external services are required.

---

## Credits

- Design, build, content and QA: Piyush Verma.
- Open-source dependencies: Next.js, React, React Three Fiber, Drei, postprocessing, Three.js, GSAP, Zustand, Tailwind CSS, clsx; `playwright-core` for QA only.
- Fonts: Space Grotesk (Florian Karsten), Inter (Rasmus Andersson / The Inter Project Authors), JetBrains Mono (JetBrains) — SIL Open Font License 1.1.
- NEXUS narrative and world are original fiction; real claims about the creator and projects are limited to `src/data/` with honesty notes.
