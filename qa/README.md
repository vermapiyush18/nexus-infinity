# NEXUS INFINITY 3.0 — Browser QA

```bash
npm run verify                  # typecheck + lint + production build
npx next start -p 3100 &        # production server on :3100
node qa/qa-v3.mjs               # full suite + screenshots in qa/shots-v3/
```

Environment overrides:

| Variable | Default | Purpose |
| --- | --- | --- |
| `BASE_URL` | `http://localhost:3100` | Target production server |
| `QA_OUT` | `qa/shots-v3` (git-ignored) | Screenshot + `report.json` output directory |
| `QA_ONLY` | unset (all flows) | Case-insensitive substring filter on flow names, e.g. `QA_ONLY="loader theatre" node qa/qa-v3.mjs` |

Requirements: Linux with `/usr/bin/google-chrome` (headless Chromium + SwiftShader WebGL) and `playwright-core` (already a dev dependency). No browser download is needed.

## What `qa-v3.mjs` covers

- **Loader theatre** — Skip available on frame 1, stages 01/03/05 captured (UNKNOWN, CORE, ARRIVAL), five stage names in order, 13 real tasks, monotonic progress to 100%, 3D boot inside the persistent canvas, focus to primary entry, sound/silent entry, no audio autoplay, volume range control, returning-visit cache note.
- **Skip intro + deep links** — skip button, chapter id/alias/numeric mapping, deep-link clamping, HUD chapter tags, `?quality=`, `?webgl=off`.
- **Chapter sweep** — all eleven movements in order, section DOM copy, current-chapter HUD/rail agreement, identity/portrait gating pre-reveal, persistent canvas identity across transitions.
- **The Truth** — convergence thresholds, gathered meter counts, closing CTA disabled until closing beat, no creator identity.
- **Reveal gating + CTA** — name beat / portrait DOM thresholds, rail unlock, portrait `piyush-verma.webp` requests only from reveal, final reveal screenshot, Chapter 10 relation, direct deep links to Chapter 10.
- **7 Domains / Forge / Interaction & controls** — domain dossiers, project modal keyboard focus restoration, cinematic tour autopilot, manual wheel release, manual scroll chapter change, persisted volume changes.
- **Mobile 390×844** — loader entry + all eleven chapters + overflow checks.
- **Fallback editions** — Editorial Edition desktop/mobile, reduced motion, WebGL-off, 404.
- **Degraded loader** — aborted model request surfaces warning, retry and calm-edition escape, no crash, no fake completion.
- **Static audit** — palette hex allowlist, no legacy hexes, brand assets, portrait dimensions/size, manifest v3 + 12 GLBs, `origin-insignia.glb` relief groups, story order and aliases, metadata/OG card, favicon swap logic.

Screenshots are written to `qa/shots-v3/` (git-ignored) along with `report.json`. The checked-in summary is `docs/qa-report.json`; the human report is `docs/NEXUS_INFINITY_3_DELIVERY_REPORT.md`.

## Notes

- SwiftShader blocks the main thread for seconds during first WebGL boot. The loader flow injects a **QA-only** harness (never present in the product) that holds loader readiness awaits on the first visit so stages 01/03/05 can be photographed accurately, then releases them and restores timers. This is disclosed in the delivery report.
- `qa-v2.mjs` and `audit-baseline.mjs` are retained untouched for provenance of the 2.0 baseline; they are not part of the 3.0 gate.
