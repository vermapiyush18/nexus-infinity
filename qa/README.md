# NEXUS INFINITY 2.0 — Browser QA

```bash
npm run build
npx next start -p 3100 &        # production server on :3100
node qa/qa-v2.mjs               # 147 checks + screenshots in /tmp/opencode/qa-v2
```

Environment overrides: `BASE_URL=http://localhost:3100`, `QA_OUT=/tmp/opencode/qa-v2`.
Requires /usr/bin/google-chrome (headless Chromium with SwiftShader WebGL) and playwright-core.

`audit-baseline.mjs` is the pre-2.0 baseline capture script kept for provenance.
