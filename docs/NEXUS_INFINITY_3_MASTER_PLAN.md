# NEXUS INFINITY 3.0 — THE INFINITE ODYSSEY
## Master Plan, Audit & Acceptance Criteria

**Project:** `/home/piyush-verma/NEXUS_INFINITY`
**Baseline:** NEXUS INFINITY 2.0 — The Long Meridian (`d0604d9`, branch `main`; recovery branch `recovery/v2-baseline`, tag `pre-v3-baseline`)
**Date:** 2026-12-29

### Status vocabulary (used in every phase report)

| Label | Meaning |
| --- | --- |
| **IMPLEMENTED** | Code/assets exist in the repository. |
| **TESTED** | Exercised by an automated check/build/script that passed. |
| **VISUALLY INSPECTED** | A real browser screenshot was opened and judged by the agent. |
| **NOT VERIFIED** | Not yet exercised, or only partially exercised. |
| **BLOCKED** | Cannot be completed in this environment (reason stated). |

---

## 1. Baseline Audit — NEXUS INFINITY 2.0

The 2.0 codebase is a mature Next.js 15 / React 19 / React Three Fiber implementation. It was preserved as the starting point; 3.0 extends and restructures it rather than rewriting it.

### 1.1 What already exists (audited)

- **Stack:** Next 15.5.29, React 19.2, R3F 9.8.2, Drei 10.3, three 0.171, postprocessing 6.39.6, GSAP 3.12.5, Zustand 5.1.1, Tailwind 3.4.17, TypeScript 5.7.2. Production build passed at baseline.
- **World:** One persistent `<Canvas>`, 10 stations spaced 48 units along Z, centripetal Catmull-Rom camera spline with 31 knots, shared scroll snapshot outside React, persistent cosmos + per-chapter station scenes + seven domain worldlets (mounted only while active).
- **Story:** 10 chapters (`first-contact`, `birth`, `void-engine`, `intelligence`, `domains`, `vault`, `forge`, `future`, `reveal`, `connection`).
- **Loader:** five-stage DOM loading theatre fed by 13 real promises (fonts, manifest, portrait decode, textures, GLB preload, quality config, layout settle) with per-task timeouts, failure capture, retry and calm-edition escape hatch.
- **Reveal:** Chapter 09 identity choreography gated by scroll beats; name letters mount only after `beats.nameStart`; profile layer after `beats.profileStart`; Chapter 10 locked until reveal.
- **Assets:** 12 original procedural GLBs + 2 generated PNG surface maps (`scripts/build-assets.mjs`), 4 portrait photos, 4 VEYRA screenshots, 3 self-hosted WOFF2 fonts, runtime-synthesised Web Audio (no samples), no third-party 3D/HDRIs.
- **QA:** `qa/qa-v2.mjs` — 147 browser checks + screenshots via headless Chrome + SwiftShader + `playwright-core`.

### 1.2 Gaps against the 3.0 brief

| # | Gap | Evidence in 2.0 |
| --- | --- | --- |
| G1 | Brand mark is a **PV monogram** ("The Meridian Seal") | `public/brand/insignia-primary.svg`, `src/components/identity/Insignia.tsx`; P and V ribbons inside a lozenge |
| G2 | Off-palette colours throughout | `#56E8FF`, `#397BFF`, `#7655D9`, `#D5B27A`, `#A96C4C`, `#F2F4F8`, `#03040A`; 584 occurrences in TS/TSX, 52 in CSS, baked into GLBs and Tailwind config |
| G3 | Loader is a **DOM-only** theatre | `.nx-loader` opaque CSS overlay; `<Canvas>` mounted behind it plays no part in loading; stages are `Unknown / Signal / Awakening / Intelligence Core / Entry` |
| G4 | No separate **Truth** chapter | `truth` alias points directly to `reveal`; 10 chapters only; reveal is index 8 |
| G5 | Prologue is labelled **Chapter 01 First Contact** | Not `PROLOGUE — THE SIGNAL`; numbering runs 01–10 without a prologue |
| G6 | Reveal uses an **event photo**, not the supplied poster | `PROFILE.photos.selected` = `avatar-square.webp`; root `Piyush Verma.png` (1086×1448 cinematic poster) unused |
| G7 | Reveal role/copy differs from 3.0 brief | Role is `THE CREATOR`; final line omits explicit "Creator behind NEXUS Infinity" / VEYRA STUDIO / data-science framing |
| G8 | Branding still says **2.0 / Long Meridian** | metadata, manifest, loader, editorial, HUD, 404, docs |
| G9 | Legacy/unused 1.0 scene files remain | `src/components/scenes/*.tsx` (v1) exist alongside `scenes/world/*`; harmless but confusing |
| G10 | `.gitignore` ignores `/shots` only | QA screenshots not covered by an ignored directory inside `qa/` |
| G11 | No `docs/NEXUS_INFINITY_3_MASTER_PLAN.md` | This document |

### 1.3 Honest audit limitations

- Blender is **not installed** in this environment; all 3D assets are authored procedurally in Three.js and exported with `GLTFExporter`.
- The earlier 190-second screen recording showed only the 2.0 "Entry" loader held static; no 3D boot sequence was visible in that recording. The 3.0 loader is therefore implemented and verified from scratch.
- Audio is verified for control wiring and graceful fallback, not acoustically judged in headless Chrome.
- No deployment, git push, or external publication is performed.

---

## 2. Creative Direction — "The Infinite Odyssey"

One connected universe, eleven movements, one continuous camera flight.

**Narrative arc:**
`PROLOGUE The Signal` → `01 Birth of the Universe` → `02 Void Engine` → `03 Intelligence Awakening` → `04 Seven Domains` → `05 Memory Vault` → `06 Creator's Forge` → `07 Unwritten Future` → `08 The Truth` → `09 Creator Reveal` → `10 Next Connection`.

The new **Chapter 08 — The Truth** is the convergence point: the engine, core, archive, forge and seven domain gates physically travel together and assemble into a single lens above a corridor of light. It asks "who is the witness?" and hands the camera to the reveal — without ever naming or showing the creator.

Chapter 09 remains the only place where **PIYUSH VERMA** and the supplied portrait can exist in the rendered experience. The final text is exact:

> **PIYUSH VERMA**
> **THE CREATOR BEHIND NEXUS INFINITY**

Verified supporting facts only: B.Tech AI & ML student · AI / ML / Data Science interests · technology creator · Creator of VEYRA STUDIO · entrepreneurial ambitions. No invented awards, metrics, employers or clients.

---

## 3. Brand Identity — "The Nexus Helm"

A new original symbol designed from scratch (not a P/V letterform, not the 2.0 lozenge):

- **Two angular gateway loops** mirror left and right through a shared central nexus — reading as an angular infinity sign and as two dimensional gateways linked through one core.
- **An inner echo-gate** inside each loop (layered dimensions).
- **A central core**: gold vertical axis + diamond aperture with a soft-white singularity at its centre.
- **An orbital arc** (champagne gold, broken by witness nodes) framing the mark — evolution / orbit / discovery.
- **Witness nodes**: four points at the loops' shoulders (cyan upper, gold lower).

| Asset | Purpose |
| --- | --- |
| `public/brand/insignia-primary.svg` | Full-colour mark on cosmic ink |
| `public/brand/insignia-minimal.svg` | Minimal nav/UI version (no background plate, simplified) |
| `public/brand/insignia-mono.svg` | `currentColor` monochrome |
| `public/brand/insignia-final.svg` | Ceremonial reveal edition (orbital halo + glints) |
| `public/brand/insignia-animated.svg` | 5-phase animated mark: line → connect → core activate → fully defined → light sweep (no rotation/spin; reduced-motion safe) |
| `public/brand/favicon.svg`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `src/app/icon.svg` | Favicon family |
| `public/brand/insignia-hires-2048.png`, `insignia-primary-1024.png` | High-resolution exports (sharp) |
| `public/models/origin-insignia.glb` | Procedural 3D relief used in the boot assembly and reveal chamber |
| `src/components/identity/Insignia.tsx` | Inline React component with the same family |
| `public/og.jpg` | Regenerated 1200×630 social card in 3.0 identity |

Insignia animation phases: outline strokes draw (`LINE`), gateway loops connect through the nexus (`CONNECT`), core diamond ignites (`CORE`), outer orbit + nodes complete (`DEFINE`), a single specular highlight sweeps across the mark (`SWEEP`), then holds. No spinning transforms.

---

## 4. Palette, Typography & Surface Language

| Token | Hex | Role |
| --- | --- | --- |
| Cosmic black | `#030711` | Page ground, scene fog, clear colour |
| Deep navy | `#071426` | Panels, deep surfaces |
| Abyss blue | `#0B1E38` | Elevated surfaces, atmosphere |
| Electric cyan | `#43D9FF` | Primary energy, signal, focus |
| Ice blue | `#A6E8FF` | Secondary accent, cool highlights |
| Titanium silver | `#B8C7D8` | Secondary text, cool metal |
| Soft white | `#F4F8FF` | Primary text, singularity |
| Champagne gold | `#D9B77A` | Sparingly: key story moments, Truth, final reveal |

Legacy mapping applied across CSS, data, scenes, Tailwind and GLBs:
`#56E8FF→#43D9FF`, `#397BFF→#A6E8FF`, `#7655D9→#A6E8FF` (violet retired), `#D5B27A→#D9B77A`, `#A96C4C→#D9B77A` (or deep gold shade), `#F2F4F8→#F4F8FF`, `#A5AFBF→#B8C7D8`, `#03040A→#030711`, `#080D19→#071426`, `#101B31→#0B1E38`.

Gold appears on: the prologue signal accent, forge moments, Truth chapter, reveal chamber, final CTA. Cyan/ice/silver carry all other chapters.

Typography remains self-hosted **Space Grotesk** (display), **Inter** (body), **JetBrains Mono** (labels). Wordmark: `NEXUS INFINITY` with the sub-brand `THE INFINITE ODYSSEY`; HUD after reveal switches to `PIYUSH VERMA / THE CREATOR · NEXUS INFINITY`.

---

## 5. Story Architecture — 11 Sections

| # | id | Label | Title | Scene key | Station | Camera intent |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | `prologue` | PROLOGUE | The Signal | `signal` | listener probe + wavefronts | Wide approach to the derelict probe |
| 1 | `birth` | 01 | Birth of the Universe | `birth` | protostar compressor | Orbital pass through accretion light |
| 2 | `void-engine` | 02 | Void Engine | `void` | megastructure engine | Lateral pass across the turning engine |
| 3 | `intelligence` | 03 | Intelligence Awakening | `intelligence` | neural cage | Orbit around awakening core |
| 4 | `domains` | 04 | Seven Domains | `domains` | seven-gate ring | Frontal over the hub (domain flights leave the spline) |
| 5 | `vault` | 05 | Memory Vault | `vault` | archive canyon | Glide along floating tablets |
| 6 | `forge` | 06 | Creator's Forge | `forge` | forge dais + relics | Inspect project installations |
| 7 | `future` | 07 | Unwritten Future | `future` | horizon arc + locked portals | Along-axis view down the gates |
| 8 | `truth` | 08 | The Truth | `truth` | **NEW** converging stations | Slow push toward the converging lens |
| 9 | `reveal` | 09 | Creator Reveal | `revelation` | aperture + portrait plate + new insignia | Reverent settle on aperture |
| 10 | `connection` | 10 | Next Connection | `connection` | relay gate + contact plate | Calm departure over the relay |

World coordinates: `stationZ(i) = -8 - 48·i`; 11 stations, 34 camera knots (`3·11 + 1`), 11 FOV triples. Camera spline automatically adapts to `CHAPTERS.length`. Domain hub stays at index 4 (`stationZ(4)`), so worldlets do not move.

### 5.1 Chapter 08 — The Truth (new)

- **3D (`StationTruth`)**: five small convergence beacons arranged on a wide ring carry miniatures of the earlier structures (engine ring, neural core, vault tablet, forge dais, domain gate). As scroll progress rises, they spiral inward toward a shared **lens** (aperture disc + gold torus + nested cyan rings) above a light corridor aimed at the reveal station. Beams link each object to the lens; convergence completes near p≈0.82. Palette: deep navy, ice blue, electric cyan, champagne gold.
- **DOM (`TruthSection`)**: eyebrow `CHAPTER 08 · CONVERGENCE`, heading "The Truth", prose beats that gather the journey ("Every station was a question…"), a live convergence meter listing Engine / Core / Domains / Archive / Forge (status changes as progress crosses thresholds), and a closing line: "One question remains. The universe is about to answer it." Button: `Descend to the Creator Reveal`. No name, no portrait, no contact.

### 5.2 Aliases & deep links

`CHAPTER_ALIASES`: `first-contact→prologue`, `signal→prologue`, `core→intelligence`, `human→reveal`, `next-signal→connection`; `prologue` and `truth` are now first-class ids. Numeric `?chapter=` maps directly to the section index in the 11-movement order: `?chapter=0` Prologue, `?chapter=1` Birth of the Universe, `?chapter=2` Void Engine, `?chapter=3` Intelligence Awakening, `?chapter=4` Seven Domains, `?chapter=5` Memory Vault, `?chapter=6` Creator's Forge, `?chapter=7` Unwritten Future, `?chapter=8` The Truth, `?chapter=9` Creator Reveal, `?chapter=10` Next Connection. Values are clamped to `0..10`. Deep links to sections 0–9 never pre-reveal the creator; only section 10 (or crossing the reveal name beat) sets `revealed`.

### 5.3 Reveal gating

- Chapters `01–08` and the prologue contain no "Piyush" / "Verma", no portrait `<img>`, and make no network request for `/images/piyush/piyush-verma.webp` (the portrait texture is fetched only inside `StationReveal` when `chapterIndex === 9`, and the DOM profile only after `beats.profileStart`).
- The loader preloads/decodes the portrait to validate it (real asset task) but does not render it or name the creator.
- Chapter 10 rail item is disabled until `revealed` (set when reveal progress crosses `beats.nameStart` or when the user deep-links directly into Chapter 10).
- `TruthSection` (Ch08) never references the creator.

---

## 6. Cinematic Loader — Real 3D Boot + Real Readiness

### 6.1 Stages and real tasks (13 tasks, no fake progress)

| Stage | Name | Caption | Real tasks |
| --- | --- | --- | --- |
| 1 | UNKNOWN | Probing the environment | render capability probe + two animation frames; read visit session |
| 2 | SIGNAL | Locking carriers | `document.fonts.ready`; Web Audio capability; validate `/models/manifest.json` (12+ models) |
| 3 | CORE | Igniting the core | decode selected portrait (dimensions checked); decode VEYRA imagery; procedural hull maps; audio mood module + quality tiers |
| 4 | ASSEMBLY | Assembling the world | fetch + parse all authored GLBs; settle intro layout pass |
| 5 | ARRIVAL | The Odyssey is open | commit visit session (`nexus-infinity:session:v3`); settle layout + document load |

Every task has a timeout; failures are captured per task and shown at ARRIVAL with **Retry loading** and **Open calm edition**. Progress equals settled tasks / total tasks, emitted the moment each promise settles.

### 6.2 3D `BootScene` (inside the one persistent canvas)

- Rendered at the prologue station while `bootActive`; `CameraRig` yields to the boot camera and resumes at the identical prologue pose when the loader hands off (no cut).
- Uses the new `origin-insignia.glb` (independent material clone): stage-by-stage visibility/emissive/scale driven by `bootStage` and `bootProgress`: distant point → signal rings → core ignition → gateway loops assemble → full helm with light sweep; particles and orbital rings share one scene.
- Ends by settling the camera at `cameraPoseAt(0, 0)` as the DOM layer dissolves — the visitor lands directly in Chapter PROLOGUE.
- Loader never replays on chapter transitions (it is mounted once in `ExperienceRoot`).

### 6.3 DOM loader layer

- Minimal, translucent HUD over the live 3D boot: top-left new insignia + `NEXUS INFINITY / THE INFINITE ODYSSEY`; top-right `Skip intro` from the first frame; bottom-left stage readout (index/name/caption, task line, `n / 13 tasks`, progress bar, five-stage rail); right/bottom entry card at ARRIVAL: `Enter the Odyssey` and `Enter with sound`; calm-edition link; returning-visitor note (`nexus-infinity:session:v3`).
- ARIA: dialog label, `role="progressbar"` with live values, `aria-live` task announcements, focus moves to primary entry at ARRIVAL.
- Reduced motion: reduced-motion visitors bypass loader and go to the editorial edition (existing behaviour); CSS also disables loader/boot-like animations when `prefers-reduced-motion` matches.
- Keyboard: Skip button is a real `<button>`; Enter/Space work; focus ring visible.

---

## 7. Persistent World & Performance

- **One canvas** (`ExperienceCanvas`): persistent cosmos, 11 always-mounted stations (visible only for `|i − chapterIndex| ≤ 1`, hidden during domain flights), one camera rig, `BootScene` during loading, domain worldlets mounted only when active, `PostFX` by tier.
- **Quality tiers** unchanged semantically: HIGH (`dpr 1–1.75`, bloom/CA/noise/vignette/ACES, density 1, env reflections), BALANCED (`0.8–1.25`, bloom/CA, density 0.68, no HDRI env), PERFORMANCE (`0.65–1`, no postprocessing, density 0.42, no AA). URL `?quality=` & persistence. Settings available in dock.
- **Memory/listeners:** all new scenes dispose textures/materials and cancel rAF/timeouts on unmount; global listeners are removed in effect cleanups; GLB cache is shared; boot scene uses one independent clone and disposes it.
- **Bootstrap:** motion, audio and interactions behave as 2.0 (autoplay tour, manual scroll, clickable 3D gates/relics/memories/probe, chapter rail, world map, skip intro, keyboard M/Esc, audio toggle + volume, constrained volume persist).
- **Asset pipeline:** `scripts/build-assets.mjs` updated to 3.0 palette + new insignia relief; `node scripts/build-assets.mjs` regenerates all 12 GLBs, 2 textures, `public/models/manifest.json`, `docs/asset-inventory.json`, `docs/ASSET-INVENTORY.md`. No new third-party dependencies.

---

## 8. Asset Requirements

| Asset | Action | Status target |
| --- | --- | --- |
| `public/images/piyush/piyush-verma.webp` | Convert root `Piyush Verma.png` 1086×1448 → WebP, keep original PNG untouched | New, verified dimensions |
| Portrait references | `PROFILE.photos.selected` → `piyush-verma.webp` (1086×1448); all other photos stay archived, unreferenced | Updated |
| 12 GLBs | Rebuilt in new palette; `origin-insignia.glb` redesigned as the Nexus Helm relief | Regenerated |
| Brand SVG/PNG family | New primary/minimal/mono/final/animated/favicons + hi-res PNG + OG | New |
| Fonts | Existing self-hosted WOFF2 unchanged | Preserved |
| Audio | Runtime synthesis only; add `signal`, `truth` moods, alias `first-contact`; no autoplay | Extended |
| VEYRA screenshots | Unchanged, used in project overlays & loader preload | Preserved |

---

## 9. Phased Implementation & Verification

| Phase | Scope | Verification gate |
| --- | --- | --- |
| 0 | Audit, baseline capture, recovery branch/tag, this master plan | Build passed; git clean before edits |
| 1 | Brand identity: SVGs, animated mark, PNG exports, OG, `Insignia`/`Mark`, GLB relief, palette unification, metadata 3.0 | `node scripts/build-assets.mjs`; typecheck; visual SVG renders inspected |
| 2 | Story & world architecture: 11 chapters, aliases, layout spline/FOVs/tints, store/rail gating, `StationTruth`, sections/data indices, audio moods, editorial copy | typecheck + build; deep-link checks |
| 3 | Cinematic loader: task restructure, `BootScene`, `NexusLoader` redesign, ExperienceRoot/Boot handoff, CSS v3 | loader QA (stages, readiness, skip, retry, degraded, returning, mobile) + screenshots of stages 1/3/5 |
| 4 | Truth & Reveal: new Truth section, reveal copy/portrait/insignia, `PortraitPlate` 3:4, profile accents/facts, gating | gating checks + chapter screenshots |
| 5 | Interaction, audio, reduced motion, accessibility polish; performance/disposal review | QA checks for audio controls, keyboard, reduced motion, editorial |
| 6 | Browser QA v3 (automated checks + screenshots every chapter, transitions, mobile, reduced motion), visual inspection, fixes, re-capture | `qa/qa-v3.mjs` green; production `npm run verify` green |
| 7 | Documentation: asset inventory, README, delivery report with honest labels | Final report reviewed |

### Acceptance criteria

1. `npm run verify` (typecheck + lint + production build) passes with zero errors.
2. `qa/qa-v3.mjs` passes all checks with zero console/page errors; screenshots stored in ignored `qa/shots-v3/`.
3. Single persistent canvas; no loader replay across chapter navigation; canvas identity preserved across chapters/domains.
4. Scope of visible DOM pre-reveal (chapters 0–8) contains neither "Piyush" nor "Verma", no portrait `<img>`, and zero network requests for the portrait.
5. Chapter 08 Truth exists with unique 3D convergence scene and DOM section; reveal is index 9; connection is index 10 and locked until reveal.
6. Reveal shows the supplied poster (`piyush-verma.webp`) and exact text `PIYUSH VERMA` / `THE CREATOR BEHIND NEXUS INFINITY` with verified facts only.
7. Loader displays five stages `UNKNOWN → SIGNAL → CORE → ASSEMBLY → ARRIVAL`, real task counts, visible Skip from first frame, retry/calm escape on failure, and a live 3D boot behind a translucent layer.
8. Palette audit finds zero legacy off-palette hex values in `src/`.
9. New insignia family exists in SVG/PNG/TSX/GLB; animated SVG has five non-spinning stages and reduced-motion fallback.
10. Editorial/reduced-motion/WebGL-off fallbacks work on desktop and mobile with no horizontal overflow.

---

## 10. Explicit Non-Goals / Constraints

- No Vercel deployment, no git push, no external publishing.
- No deletion of original assets (root `Piyush Verma.png`, `/public/images/piyush/*`, fonts, VEYRA screenshots, existing docs).
- No invented achievements, clients, metrics or claims; profile facts restricted to verified data.
- No new dependencies.
- No fake loader progress; no black-screen transitions; no audio autoplay before user gesture.
- Blender unavailable — asset generation remains procedural Three.js + sharp.
