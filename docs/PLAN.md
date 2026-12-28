# NEXUS INFINITY — Experience Architecture & Production Plan

> A Living Universe. An Interactive Cinematic Experience.
> Built for Piyush Verma. Name reveal is reserved for Chapter 07.

## 1. Story chapter map (single connected scroll-driven universe)

| # | Chapter | Scene (`scene` id) | 3D centrepiece | Emotional beat |
|---|---------|--------------------|----------------|----------------|
| 0 | Prologue — The Signal | `signal` | Dust field, signal pulse, emerging megastructure silhouette | Mystery |
| 1 | The Void Engine | `void` | Ring gate, ribbed corridor, floating slabs, energy conduits | Discovery / scale |
| 2 | The Intelligence Awakening | `core` | Pulsing core, orbiting rings, neural lattice with real ML modes | Wonder / understanding |
| 3 | The Seven Domains | `domains` + 7 scenes | Ring of seven portals → seven distinct environments | Exploration |
| 4 | The Memory Vault | `vault` | Archive canyon of translucent tablets + memory shards | Understanding |
| 5 | The Creator's Forge | `forge` | Forge hall with installations (VEYRA, VOXALARM, archive) | Creation |
| 6 | The Unwritten Future | `future` | Half-built city, scaffolds, locked portals, dawn horizon | Ambition |
| 7 | The Truth | `revelation` | Destabilising core → converging domains → energy wave → 3D PV monogram → identity | Revelation |
| 8 | The Human Behind the Universe | `human` | Warm horizon pool, copper halo rings, drifting motes | Human connection |
| 9 | The Next Signal | `portal` | Beacon ring radiating signal waves, message shards | Invitation |

Chapter 03 domains: 01 Intelligence Realm · 02 Data Ocean · 03 Machine Kingdom · 04 Cosmic Frontier ·
05 Digital Realm · 06 Quantum Frontier · 07 Creation Dimension. Each is a self-contained 3D scene + dossier.

## 2. Interaction model

- **Scroll is the master timeline.** Every chapter has a scroll section whose progress (0→1) drives camera,
  environmental response, NEXUS lines and staged overlays. Normal scrolling always works.
- **Exploration:** 3D objects are clickable (gate, core, portals, installations, memory shards), and every
  interaction has a keyboard-accessible DOM equivalent.
- **Cinematic autopilot:** "Cinematic Tour" gradually auto-scrolls the story; pauses while an overlay is open or
  the pointer rests on controls; any manual wheel/touch/key scroll takes back control immediately.
- **Prologue sequence** auto-plays its signal lines after entering view; "Establish Uplink" enables sound
  (audio never autoplays); "Skip intro" jumps to Chapter 01.
- **Pause / resume** applies to the autopilot and timed prologue; overlays can always be dismissed with Esc.

## 3. Navigation model

- Discreet HUD: origin sigil (→ PV monogram after Ch07), NEXUS INFINITY wordmark.
- Right rail (desktop): 10 chapter nodes + progress line, tooltips, keyboard accessible; bottom compact rail on mobile.
- Bottom-left chapter indicator; bottom-right contextual hint.
- Control dock: Cinematic Tour (play/pause), World Map (`M`), Sound (mute + volume), Quality (High/Balanced/Performance),
  Reduced motion (A−), Skip intro (prologue only).
- World Map dialog: chapter list + 7 domain shortcuts + contact links.
- Before Ch07 no "Piyush Verma" appears in the experience UI; the HUD mark shows a letter-less sigil frame.
  `maxChapterReached ≥ 7` unlocks PV monogram + name in the HUD.

## 4. Visual system

- Palette tokens per brief (65% dark, 20% blue/violet atmosphere, 10% cyan energy, 5% copper/gold accents).
- Typography: Space Grotesk (display), Inter (UI/body), JetBrains Mono (system labels). Self-hosted woff2.
- Materials: dark brushed metal PBR + procedural `<Environment>` lightformers, glass/transmission-free translucent
  shaders, restrained emissive edges, additive volumetrics, bloom only in High/Balanced, CSS grain also in Performance.
- Each scene owns palette, fog, architecture, motion signature and audio profile.
- Transition system: single persistent canvas + "warp veil" (radial energy corridor + ring shock + FOV kick + audio warp)
  on chapter/domain changes; shared persistent dust field; doorways/portals are zoomed through before the swap.

## 5. Identity system

- **Origin sigil:** thin broken orbital frame + central glyph — abstract, letter-less. Used pre-reveal.
- **PV monogram:** custom geometric P + V ligature sharing one architectural stem, designed as vector shapes,
  extruded to 3D for the reveal, reusable flat/metallic SVG in HUD + footer + favicon + OG image.
- Ch07 choreography (scroll progress p): destabilise (0–.18) → domains converge (0–.32) → silence + silhouette
  (.32–.44) → monogram materialises/rotates (.40–.60) → energy wave + camera pass (.55–.78) → name typography
  assembles (p≈.70) → final composition (.80–1). Sound: duck → sub swell → impact + shimmer chord.

## 6. Performance & quality tiers

| Tier | DPR | Post FX | Particles | Env reflections |
|------|-----|---------|-----------|-----------------|
| High | 1–1.75 | Bloom, vignette, grain, CA (subtle) | 100% | procedural Lightformers |
| Balanced | .8–1.25 | Bloom + vignette, CSS grain | ~65% | simplified |
| Performance | .65–1 | none (CSS vignette/grain) | ~40% | none |

- Only the active scene is mounted (with lazy `next/dynamic` chunks per scene where useful).
- Instanced meshes for repeated architecture, points/shader particles for dust and data streams, shared geometries/materials.
- `frameloop` pauses when tab hidden; `dpr` clamped; Canvas frameloop="always" but scenes honour `useFrame` cheaply.
- Quality auto-selected from hardware hints (WebGL renderer string, cores, memory, pointer coarse), overridable
  and persisted. URL `?quality=` override supported for QA.
- Targets are goals; measured results recorded in README.

## 7. Accessibility & fallbacks

- Skip-to-content link; semantic overlay content; focus traps in dialogs; Esc close; visible focus rings; aria-labels.
- `prefers-reduced-motion` → `EditorialExperience` (intentional designed alternative: chapter "stills" rendered as layered
  CSS/SVG art + full portfolio content, subtle transitions only), toggleable.
- No WebGL / context lost / runtime error → same editorial experience via error boundary.
- Full content (projects, memories, domains, contact) never locked behind WebGL.

## 8. Sound plan (Web Audio, 100% original synthesis)

Ambient engine: detuned sine/triangle drone + filtered noise air + quiet high shimmer, one profile per chapter
(root note, filter, mechanical pulse, warmth). One-shots: click, open, warp, activate, pulse, reveal (sub impact +
shimmering chord). Master gain + compressor; user gesture required; mute + volume persisted; reduced-motion respected.

## 9. Content & expandability

`src/data/*`: `story.ts` (chapters, NEXUS lines, prologue, reveal, future ambitions), `domains.ts` (7 domains),
`projects.ts` (registry), `memories.ts`, `profile.ts` (identity, links, education, skills, milestones, interests),
`skills.ts` (groups). Adding a project = push one object (installation archetype + optional media); adding a
chapter/domain = data entry + scene component registration in the scene registry. Media in `public/images`,
`public/media`, fonts in `public/fonts`, models ready at `public/models`.

## 10. Verification

`npm run typecheck`, `npm run lint`, `npm run build`, production server smoke checks, Playwright-core + system Chrome
screenshots at desktop/tablet/mobile, keyboard & reduced-motion & WebGL-fallback checks, link verification, bundle size
report. Results documented in README.
