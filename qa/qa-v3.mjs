// NEXUS INFINITY 3.0 — THE INFINITE ODYSSEY: browser + static QA
// Usage: node qa/qa-v3.mjs
//   expects `npm run build && npx next start -p 3100` running
//   optional env: BASE_URL, QA_OUT
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const BASE = process.env.BASE_URL || 'http://localhost:3100';
const OUT = process.env.QA_OUT || path.join(ROOT, 'qa', 'shots-v3');
fs.mkdirSync(OUT, { recursive: true });

const CHROME_ARGS = [
  '--no-sandbox',
  '--disable-dev-shm-usage',
  '--use-gl=angle',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist',
  '--enable-webgl',
  '--autoplay-policy=no-user-gesture-required',
];

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: CHROME_ARGS });

const results = [];
function check(cond, label, detail = '') {
  results.push({ ok: Boolean(cond), label, detail });
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}${detail ? ' — ' + detail : ''}`);
}

function attachErrors(page, bag) {
  page.on('console', (m) => {
    if (m.type() === 'error') bag.push(`console: ${m.text()}`);
  });
  page.on('pageerror', (e) => bag.push(`pageerror: ${e.message}`));
  page.on('requestfailed', (r) => {
    const err = r.failure()?.errorText || '';
    if (!/ERR_ABORTED/.test(err)) bag.push(`requestfailed: ${r.url()} ${err}`);
  });
}

const MOBILE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true };

async function makePage(opts = {}) {
  const ctx = await browser.newContext({
    viewport: opts.viewport || { width: 1440, height: 900 },
    deviceScaleFactor: opts.deviceScaleFactor || 1,
    hasTouch: opts.hasTouch || false,
    reducedMotion: opts.reducedMotion,
  });
  const page = await ctx.newPage();
  const errors = [];
  attachErrors(page, errors);
  return { ctx, page, errors };
}

async function withPage(opts, fn) {
  const { ctx, page, errors } = await makePage(opts);
  try {
    return await fn({ ctx, page, errors });
  } finally {
    await ctx.close().catch(() => {});
  }
}

async function runFlow(name, fn) {
  const only = (process.env.QA_ONLY || '').trim().toLowerCase();
  if (only && !name.toLowerCase().includes(only)) return;
  try {
    await fn();
  } catch (error) {
    check(false, `${name}: flow completed without exception`, error instanceof Error ? error.message : String(error));
  }
}

async function shoot(page, name) {
  await page.screenshot({ path: path.join(OUT, `${name}.png`) });
}

const deepUrl = (chapter, p, quality = 'high') =>
  `${BASE}/?chapter=${chapter}&p=${p}&quality=${quality}&skipLoader=1`;

const photoNames = (requests) =>
  [...new Set(requests.filter((u) => /\/images\/piyush\//.test(u)).map((u) => u.split('/').pop()))];

function parsePngSize(file) {
  const b = fs.readFileSync(file);
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}

function parseWebpSize(file) {
  const b = fs.readFileSync(file);
  const fmt = b.toString('ascii', 12, 16);
  if (fmt === 'VP8X') return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
  if (fmt === 'VP8L') {
    const bits = b.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  if (fmt === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
  throw new Error(`Unknown WebP format ${fmt}`);
}

function walk(dir, exts) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p, exts));
    else if (exts.some((e) => p.endsWith(e))) out.push(p);
  }
  return out;
}

const TELEMETRY_SCRIPT = `
(() => {
  const t = window.__nxTelemetry = { stages: [], lastPct: -1, monotonic: true, readyPct: null, samples: 0 };
  const record = () => {
    const el = document.querySelector('.nx-loader');
    if (!el) return;
    const st = el.getAttribute('data-stage');
    if (st && t.stages[t.stages.length - 1] !== st) t.stages.push(st);
    const pEl = el.querySelector('.nx-loader-progress');
    if (pEl) {
      const pct = Number(pEl.getAttribute('aria-valuenow'));
      if (!Number.isNaN(pct)) {
        t.samples += 1;
        if (pct < t.lastPct) t.monotonic = false;
        t.lastPct = pct;
      }
    }
    if (el.getAttribute('data-ready') === 'true') t.readyPct = t.lastPct;
  };
  // Observe synchronously enough to catch every short-lived stage under
  // SwiftShader; rAF polling starves while the boot scene compiles.
  new MutationObserver(record).observe(document, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['data-stage', 'data-ready', 'aria-valuenow'],
  });
  record();
})();
`;

/**
 * QA-only instrumentation for capturing stage 01 UNKNOWN with a live 3D boot
 * frame behind it. It pauses the loader's own nested rAF awaits (the rAF chain
 * inside `loader.ts` tasks) while leaving the render loop running, and stretches
 * loader timeout guards so the held stage does not trip an 8s timeout. Nothing
 * here exists in the product build.
 */
const LOADER_HOLD_SCRIPT = `
(() => {
  // One-shot per tab: later navigations (e.g. the returning-visit check) run
  // with the real native rAF + timers.
  try {
    if (sessionStorage.getItem('__nxQaHoldOnce') === '1') return;
    sessionStorage.setItem('__nxQaHoldOnce', '1');
  } catch {
    /* storage unavailable — hold still applies to this page load */
  }
  const realRAF = window.requestAnimationFrame.bind(window);
  const realCAF = window.cancelAnimationFrame.bind(window);
  const realSetTimeout = window.setTimeout.bind(window);
  const hold = (window.__nxLoaderHold = { rafActive: true, timeoutStretch: true, queue: [], hits: 0 });
  window.setTimeout = (fn, ms, ...args) => {
    const delay = hold.timeoutStretch && typeof ms === 'number' && ms >= 3000 ? ms + 90000 : ms;
    return realSetTimeout(fn, delay, ...args);
  };
  window.requestAnimationFrame = (cb) => {
    let head = '';
    try {
      head = (new Error().stack || '').split('\\n').slice(0, 7).join('\\n');
    } catch {
      head = '';
    }
    if (hold.rafActive && /new Promise/.test(head) && /\\.run \\(/.test(head)) {
      hold.hits += 1;
      hold.queue.push(cb);
      return -1000 - hold.queue.length;
    }
    return realRAF(cb);
  };
  window.__nxReleaseRaf = () => {
    hold.rafActive = false;
    window.requestAnimationFrame = realRAF;
    window.cancelAnimationFrame = realCAF;
    const q = hold.queue.splice(0);
    for (const cb of q) realRAF(cb);
    return q.length;
  };
  window.__nxRestoreTimers = () => {
    hold.timeoutStretch = false;
    window.setTimeout = realSetTimeout;
  };
})();
`;

/**
 * Wait out SwiftShader's synchronous first-mount compile by watching CDP
 * round-trip latency: any call queued behind the busy main thread returns with
 * a large RTT. Once that stall has passed and two quick round-trips follow,
 * allow a short settle so the persistent WebGL canvas has painted a frame.
 */
async function waitForMainThreadQuiet(page, timeoutMs = 32000) {
  const start = Date.now();
  let sawStall = false;
  let quiet = 0;
  while (Date.now() - start < timeoutMs) {
    const t = Date.now();
    const ok = await page
      .evaluate(() => ({
        stage: document.querySelector('.nx-loader')?.getAttribute('data-stage') || null,
      }))
      .then((v) => v)
      .catch(() => null);
    const rtt = Date.now() - t;
    if (!ok) break;
    if (rtt > 450) sawStall = true;
    if (sawStall && rtt < 200) quiet += 1;
    else if (rtt >= 200) quiet = 0;
    if (sawStall && quiet >= 2) break;
    if (!sawStall && Date.now() - start > 6500) break;
    await new Promise((r) => setTimeout(r, 200));
  }
  await page.waitForTimeout(500);
}

/* ================================================================== */
/* A. Loading theatre — 5 real stages, entry, sound, return visit      */
/* ================================================================== */
await runFlow('Loader theatre', async () => {
  await withPage({}, async ({ page, errors }) => {
    await page.addInitScript(TELEMETRY_SCRIPT);
    await page.addInitScript(LOADER_HOLD_SCRIPT);

    // Hold the two featured VEYRA images during stage 03 CORE so the real
    // stage stays on screen long enough for a SwiftShader screenshot; the
    // pending request is released immediately afterwards.
    let releaseCoreImages;
    const coreImagesGate = new Promise((resolve) => {
      releaseCoreImages = resolve;
    });
    let coreImagesHeld = 0;
    await page.route('**/images/veyra/**', async (route) => {
      coreImagesHeld += 1;
      await coreImagesGate;
      await route.continue().catch(() => {});
    });

    await page.goto(BASE + '/?quality=balanced', { waitUntil: 'commit' });
    await page.waitForSelector('.nx-loader[data-stage="unknown"]', { timeout: 20000 });
    const skipFirstFrame = await page.locator('.nx-loader-skip').isVisible();
    check(skipFirstFrame, 'Loader: Skip is available on the first frame');
    const holdInfo = await page.evaluate(() => ({
      hits: window.__nxLoaderHold?.hits ?? 0,
      active: window.__nxLoaderHold?.rafActive ?? false,
    }));
    check(holdInfo.active && holdInfo.hits >= 1, 'Loader: stage 01 held at first frame for capture', JSON.stringify(holdInfo));

    // Stage 1 — UNKNOWN. Wait out SwiftShader's synchronous first-mount
    // compile; the held rAF keeps UNKNOWN on screen while the boot scene
    // paints behind the HUD, then the hold is released.
    await waitForMainThreadQuiet(page);
    const stage1 = await page.locator('.nx-loader').getAttribute('data-stage');
    const stage1Meta = await page.evaluate(() => ({
      role: document.querySelector('.nx-loader')?.getAttribute('role'),
      modal: document.querySelector('.nx-loader')?.getAttribute('aria-modal'),
      version: document.querySelector('.nx-loader-version')?.textContent,
    }));
    await shoot(page, 'loader-stage-1-unknown');
    const stage1After = await page.locator('.nx-loader').getAttribute('data-stage');
    check(stage1 === 'unknown' && stage1After === 'unknown', 'Loader: stage 01 UNKNOWN captured', `before=${stage1} after=${stage1After}`);
    check(
      stage1Meta.role === 'dialog' && stage1Meta.modal === 'true' && stage1Meta.version === '3.0',
      'Loader: dialog semantics + 3.0 version mark',
      JSON.stringify(stage1Meta),
    );
    await page.evaluate(() => window.__nxReleaseRaf && window.__nxReleaseRaf());

    // Stage 3 — CORE (held by the paused featured imagery request)
    await page.waitForSelector('.nx-loader[data-stage="core"]', { timeout: 20000 });
    await page.waitForTimeout(700);
    const stage3 = await page.locator('.nx-loader').getAttribute('data-stage');
    await shoot(page, 'loader-stage-3-core');
    const stage3After = await page.locator('.nx-loader').getAttribute('data-stage');
    check(
      stage3 === 'core' && stage3After === 'core' && coreImagesHeld > 0,
      'Loader: stage 03 CORE captured',
      `before=${stage3} after=${stage3After} heldImages=${coreImagesHeld}`,
    );
    releaseCoreImages();
    await page.waitForTimeout(120);
    await page.unroute('**/images/veyra/**').catch(() => {});

    // Stage 5 — ARRIVAL / ready
    await page.waitForSelector('.nx-loader[data-ready="true"]', { timeout: 45000 });
    await page.evaluate(() => window.__nxRestoreTimers && window.__nxRestoreTimers());
    // Let the entry reveal animation finish before capturing under SwiftShader.
    await page
      .waitForFunction(
        () => {
          const el = document.querySelector('.nx-loader-entry');
          return Boolean(el) && Number(getComputedStyle(el).opacity) > 0.95;
        },
        null,
        { polling: 100, timeout: 12000 },
      )
      .catch(() => {});
    await page.waitForTimeout(450);
    const ready = await page.evaluate(() => {
      const el = document.querySelector('.nx-loader');
      return {
        stage: el?.getAttribute('data-stage'),
        pct: el?.querySelector('.nx-loader-progress')?.getAttribute('aria-valuenow'),
        role: el?.querySelector('.nx-loader-progress')?.getAttribute('role'),
        count: el?.querySelector('.nx-loader-count')?.textContent?.replace(/\s+/g, ' ').trim() || '',
        entry: Boolean(el?.querySelector('[data-testid="loader-entry"]')),
        stageItems: [...(el?.querySelectorAll('.nx-loader-stages .nx-stage') || [])].map((li) =>
          li.textContent.replace(/\s+/g, ' ').trim(),
        ),
        doneItems: el?.querySelectorAll('.nx-loader-stages .nx-stage.is-done').length ?? 0,
        title: el?.querySelector('.nx-loader-title')?.textContent,
        canvas: document.querySelectorAll('canvas').length,
        booting: document.querySelector('.experience-root')?.classList.contains('is-booting'),
        hudRevealed: document.querySelector('.hud')?.getAttribute('data-revealed'),
        active: document.activeElement?.id,
        session: localStorage.getItem('nexus-infinity:session:v3'),
        telemetry: window.__nxTelemetry,
      };
    });
    await shoot(page, 'loader-stage-5-arrival');
    check(ready.stage === 'arrival', 'Loader: reaches stage 05 ARRIVAL', `stage=${ready.stage}`);
    check(ready.entry && ready.pct === '100' && ready.role === 'progressbar', 'Loader: ready entry + 100% progressbar', JSON.stringify({ entry: ready.entry, pct: ready.pct, role: ready.role }));
    check(/13\s*\/\s*13/.test(ready.count) && /100%/.test(ready.count), 'Loader: all 13 real tasks counted', ready.count);
    const stageCount = await page.locator('.nx-loader-stages .nx-stage').count();
    check(stageCount === 5 && ready.doneItems === 5, 'Loader: exactly 5 stages, all completed', `count=${stageCount} done=${ready.doneItems}`);
    check(
      ['UNKNOWN', 'SIGNAL', 'CORE', 'ASSEMBLY', 'ARRIVAL'].every((n) => ready.stageItems.some((s) => s.includes(n))),
      'Loader: stage names UNKNOWN → ARRIVAL',
      ready.stageItems.map((s) => s.split(' ')[1] || s).join(','),
    );
    const tel = ready.telemetry || {};
    check(
      JSON.stringify(tel.stages) === JSON.stringify(['unknown', 'signal', 'core', 'assembly', 'arrival']),
      'Loader: all five stages exercised in order',
      JSON.stringify(tel.stages),
    );
    check(tel.monotonic === true && tel.readyPct === 100, 'Loader: progress is monotonic to 100%', `samples=${tel.samples} readyPct=${tel.readyPct}`);
    check(ready.canvas === 1 && ready.booting === true, 'Loader: 3D boot renders inside the persistent canvas behind the HUD', `canvas=${ready.canvas} booting=${ready.booting}`);
    check(ready.hudRevealed === 'false', 'Loader: reveal state remains false in the Prologue');
    check(ready.active === 'loader-enter-silent', 'Loader: focus moves to primary entry when ready', `active=${ready.active}`);
    let session = null;
    try {
      session = JSON.parse(ready.session || 'null');
    } catch {
      session = null;
    }
    check(Boolean(session) && session.version === 3 && session.visits === 1, 'Loader: visit session v3 committed', ready.session || '');

    // Enter with sound
    await page.getByRole('button', { name: 'Enter with sound' }).click();
    await page.waitForTimeout(180);
    const leaving = await page.locator('.nx-loader.is-leaving').count();
    check(leaving === 1, 'Entry: loader plays exit dissolve');
    await page.waitForTimeout(1850);
    const afterSound = await page.evaluate(() => ({
      loader: document.querySelectorAll('.nx-loader').length,
      root: Boolean(document.querySelector('.experience-root')),
      booting: document.querySelector('.experience-root')?.classList.contains('is-booting'),
      canvas: document.querySelectorAll('canvas').length,
      revealed: document.querySelector('.hud')?.getAttribute('data-revealed'),
      focus: document.activeElement?.id,
      muteBtn: Boolean(document.querySelector('.control-dock button[aria-label="Mute sound"]')),
      mutePressed: document.querySelector('.control-dock button[aria-label="Mute sound"]')?.getAttribute('aria-pressed'),
      session: localStorage.getItem('nexus-infinity:session:v3'),
    }));
    check(afterSound.loader === 0 && afterSound.root && afterSound.canvas === 1, 'Entry: loader unmounts into single persistent canvas', `loader=${afterSound.loader} canvas=${afterSound.canvas}`);
    check(afterSound.booting === false && afterSound.revealed === 'false', 'Entry: boot cleared, reveal false at Prologue', `booting=${afterSound.booting} revealed=${afterSound.revealed}`);
    check(afterSound.focus === 'main-content', 'Entry: focus moved to main content', `focus=${afterSound.focus}`);
    check(afterSound.muteBtn && afterSound.mutePressed === 'true', 'Entry: sound enabled only by explicit choice', JSON.stringify({ muteBtn: afterSound.muteBtn, pressed: afterSound.mutePressed }));

    // Audio controls: mute toggle + volume panel
    await page.click('.control-dock button[aria-label="Mute sound"]');
    await page.waitForTimeout(250);
    check(
      (await page.locator('.control-dock button[aria-label="Turn sound on"]').count()) === 1,
      'Audio: HUD toggle mutes the score',
    );
    await page.click('.control-dock button[aria-label="Volume"]');
    await page.waitForTimeout(200);
    const vol = await page.evaluate(() => {
      const panel = document.querySelector('.dock-panel[aria-label="Volume control"]');
      const input = panel?.querySelector('input[type="range"]');
      return { panel: Boolean(panel), input: Boolean(input), value: input?.value ?? null };
    });
    check(vol.panel && vol.input, 'Audio: volume panel exposes a real range control', JSON.stringify(vol));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    check((await page.locator('.dock-panel[aria-label="Volume control"]').count()) === 0, 'Audio: Escape closes the volume panel');
    await page.waitForTimeout(500);
    await shoot(page, 'opening-after-loader');

    // Returning visit — cached session + silent entry
    await page.goto('about:blank');
    await page.goto(BASE + '/?quality=balanced', { waitUntil: 'commit' });
    await page.waitForSelector('.nx-loader', { timeout: 15000 });
    let returningSeen = false;
    let returningNote = '';
    let returningReady = false;
    for (let i = 0; i < 400; i++) {
      const info = await page
        .evaluate(() => {
          const el = document.querySelector('.nx-loader');
          if (!el) return null;
          return {
            cls: el.className,
            note: el.querySelector('.nx-loader-session-note')?.textContent || '',
            wait: el.querySelector('.nx-loader-wait')?.textContent || '',
            ready: el.getAttribute('data-ready') === 'true',
          };
        })
        .catch(() => null);
      if (!info) break;
      if (/is-returning/.test(info.cls)) returningSeen = true;
      if (/Welcome back|cached/.test(info.note + info.wait)) returningNote = info.note || info.wait;
      if (info.ready) {
        returningReady = true;
        break;
      }
      await page.waitForTimeout(80);
    }
    check(returningSeen && returningNote.length > 0 && returningReady, 'Loader: returning visit reuses cached session', returningNote.trim().slice(0, 90));
    await page.waitForTimeout(350);
    await shoot(page, 'loader-returning');
    await page.click('#loader-enter-silent');
    await page.waitForTimeout(1350);
    const afterSilent = await page.evaluate(() => {
      let parsed = null;
      try {
        parsed = JSON.parse(localStorage.getItem('nexus-infinity:session:v3') || 'null');
      } catch {
        parsed = null;
      }
      return {
        loader: document.querySelectorAll('.nx-loader').length,
        soundOff: Boolean(document.querySelector('.control-dock button[aria-label="Turn sound on"]')),
        muteBtn: Boolean(document.querySelector('.control-dock button[aria-label="Mute sound"]')),
        focus: document.activeElement?.id,
        revealed: document.querySelector('.hud')?.getAttribute('data-revealed'),
        visits: parsed?.visits ?? null,
        version: parsed?.version ?? null,
        canvas: document.querySelectorAll('canvas').length,
      };
    });
    check(afterSilent.loader === 0, 'Entry: silent path ("Enter the Odyssey") also enters immediately');
    check(afterSilent.soundOff && !afterSilent.muteBtn, 'Entry: silent path keeps audio off (no autoplay)', JSON.stringify({ off: afterSilent.soundOff, mute: afterSilent.muteBtn }));
    check(afterSilent.focus === 'main-content' && afterSilent.revealed === 'false', 'Entry: silent path focuses main, remains unrevealed');
    check(afterSilent.visits === 2 && afterSilent.version === 3 && afterSilent.canvas === 1, 'Session: second visit increments v3 visit count', `visits=${afterSilent.visits}`);
    check(errors.length === 0, 'Loader flow: zero console/page errors', errors.slice(0, 3).join(' | '));
  });
});

/* ================================================================== */
/* B. Skip intro + deep links bypass / numeric mapping                 */
/* ================================================================== */
await runFlow('Skip intro + deep links', async () => {
  await withPage({}, async ({ page, errors }) => {
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.nx-loader', { timeout: 15000 });
    await page.click('.nx-loader-skip');
    await page.waitForTimeout(450);
    const skip = await page.evaluate(() => ({
      loader: document.querySelectorAll('.nx-loader').length,
      root: Boolean(document.querySelector('.experience-root')),
      booting: document.querySelector('.experience-root')?.classList.contains('is-booting'),
      hud: Boolean(document.querySelector('.hud')),
      hudRevealed: document.querySelector('.hud')?.getAttribute('data-revealed'),
      soundOn: Boolean(document.querySelector('.control-dock button[aria-label="Mute sound"]')),
    }));
    check(skip.loader === 0 && skip.root, 'Skip: exits loading theatre immediately');
    check(skip.booting === false && skip.hud && skip.hudRevealed === 'false', 'Skip: boot state cleared, Prologue HUD visible', JSON.stringify({ booting: skip.booting, hud: skip.hud, revealed: skip.hudRevealed }));
    check(skip.soundOn === false, 'Skip: no audio autoplay');
    await page.waitForTimeout(1800);
    const skipLater = await page.evaluate(() => ({
      canvas: document.querySelectorAll('canvas').length,
      tag: document.querySelector('.chapter-tag-num')?.textContent?.trim(),
      focus: document.activeElement?.id,
    }));
    await shoot(page, 'skip-prologue');
    check(skipLater.canvas === 1 && skipLater.tag === 'PROLOGUE' && skipLater.focus === 'main-content', 'Skip: lands in Prologue with single canvas + focus', JSON.stringify(skipLater));

    // Keyboard shortcut for world map
    await page.keyboard.press('m');
    await page.waitForTimeout(350);
    const mapOpen = await page.locator('.world-map-panel').count();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    const mapClosed = await page.locator('.world-map-panel').count();
    check(mapOpen === 1 && mapClosed === 0, 'Keyboard: M opens the world map, Escape closes it', JSON.stringify({ mapOpen, mapClosed }));
    check(errors.length === 0, 'Skip: zero errors', errors.slice(0, 3).join(' | '));
  });

  // Deep links with one sequential page
  await withPage({}, async ({ page, errors }) => {
    const links = [
      ['void-engine', '0.4', '02', 'Void Engine', 'false'],
      ['4', '0.3', '04', 'Seven Domains', 'false'],
      ['truth', '0.3', '08', 'The Truth', 'false'],
      ['8', '0.3', '08', 'The Truth', 'false'],
      ['9', '0.05', '09', 'Creator Reveal', 'false'],
      ['10', '0.35', '10', 'Next Connection', 'true'],
    ];
    for (const [chapter, p, num, title, revealed] of links) {
      await page.goto(`${BASE}/?chapter=${chapter}&p=${p}&quality=balanced&skipLoader=1`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(2300);
      const info = await page.evaluate(() => ({
        loader: document.querySelectorAll('.nx-loader').length,
        tag: document.querySelector('.chapter-tag-num')?.textContent?.trim(),
        title: document.querySelector('.chapter-tag-title')?.textContent?.trim(),
        canvas: document.querySelectorAll('canvas').length,
        revealed: document.querySelector('.hud')?.getAttribute('data-revealed'),
        contact: Boolean(document.querySelector('.contact-card form')),
      }));
      check(info.loader === 0 && info.tag === num && (info.title || '').includes(title), `Deep link ?chapter=${chapter}: lands on ${num} ${title}`, JSON.stringify({ loader: info.loader, tag: info.tag, title: info.title }));
      check(info.canvas === 1, `Deep link ?chapter=${chapter}: single canvas`, `canvas=${info.canvas}`);
      check(info.revealed === revealed, `Deep link ?chapter=${chapter}: reveal state ${revealed}`, `revealed=${info.revealed}`);
      if (num === '10') check(info.contact, 'Deep link ?chapter=10: contact form present after reveal');
    }
    check(errors.length === 0, 'Deep links: zero errors', errors.slice(0, 3).join(' | '));
  });
});

/* ================================================================== */
/* C. Chapter-by-chapter sweep + name/photo gating                     */
/* ================================================================== */
await runFlow('Chapter sweep', async () => {
  // [chapter, p, shot, number, title-part, mode]
  const SWEEP = [
    ['prologue', 0.0, 'ch00-prologue-start', 'PROLOGUE', 'The Signal', 'pre'],
    ['prologue', 0.72, 'ch00-prologue-lines', 'PROLOGUE', 'The Signal', 'pre'],
    ['birth', 0.45, 'ch01-birth', '01', 'Birth of the Universe', 'pre'],
    ['void-engine', 0.4, 'ch02-void-engine', '02', 'Void Engine', 'pre'],
    ['intelligence', 0.4, 'ch03-intelligence', '03', 'Intelligence Awakening', 'pre'],
    ['domains', 0.5, 'ch04-seven-domains', '04', 'Seven Domains', 'pre'],
    ['vault', 0.45, 'ch05-memory-vault', '05', 'Memory Vault', 'pre'],
    ['forge', 0.45, 'ch06-creators-forge', '06', "Creator's Forge", 'pre'],
    ['future', 0.45, 'ch07-unwritten-future', '07', 'Unwritten Future', 'pre'],
    ['reveal', 0.25, 'ch09-reveal-a-preline', '09', 'Creator Reveal', 'reveal-pre'],
    ['reveal', 0.5, 'ch09-reveal-b-confirmed', '09', 'Creator Reveal', 'reveal-pre'],
    ['reveal', 0.68, 'ch09-reveal-c-name', '09', 'Creator Reveal', 'reveal-name'],
    ['reveal', 0.9, 'ch09-reveal-d-profile', '09', 'Creator Reveal', 'reveal-profile'],
    ['connection', 0.35, 'ch10-next-connection', '10', 'Next Connection', 'post'],
  ];

  for (const [chapter, p, name, num, titlePart, mode] of SWEEP) {
    await withPage({}, async ({ page, errors }) => {
      const requests = [];
      page.on('request', (r) => requests.push(r.url()));
      await page.goto(deepUrl(chapter, p, 'high'), { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(4200);
      const info = await page.evaluate(() => {
        const text = document.body.innerText || '';
        return {
          loader: document.querySelectorAll('.nx-loader').length,
          canvas: document.querySelectorAll('canvas').length,
          hOverflow: document.documentElement.scrollWidth - window.innerWidth,
          tag: document.querySelector('.chapter-tag-num')?.textContent?.trim(),
          title: document.querySelector('.chapter-tag-title')?.textContent?.trim(),
          name: /piyush|verma/i.test(text),
          exactName: /PIYUSH\s+VERMA/i.test(text),
          exactRole: /THE CREATOR BEHIND NEXUS INFINITY/i.test(text),
          imgs: [...document.querySelectorAll('img')].map((i) => i.getAttribute('src')),
          revealed: document.querySelector('.hud')?.getAttribute('data-revealed'),
          truthName: Boolean(document.querySelector('.truth-name')),
          profileLayer: Boolean(document.querySelector('.reveal-profile-layer')),
          profileImg: document.querySelector('.human-portrait img')?.getAttribute('src') || null,
          continueCta: Boolean(document.querySelector('.reveal-profile-continue')),
          contact: Boolean(document.querySelector('.contact-card form')),
          signalLinks: document.querySelectorAll('.signal-links a').length,
        };
      });
      await shoot(page, name);
      const photos = photoNames(requests);

      check(info.loader === 0 && info.canvas === 1, `${name}: single canvas, no loader`, `canvas=${info.canvas} loader=${info.loader}`);
      check(info.tag === num && (info.title || '').includes(titlePart), `${name}: chapter ${num} ${titlePart}`, `tag=${info.tag} title=${info.title}`);
      check(info.hOverflow <= 1, `${name}: no horizontal overflow`, `overflow=${info.hOverflow}`);
      check(
        photos.every((f) => f === 'piyush-verma.webp') && info.imgs.every((s) => !s || s === '/images/piyush/piyush-verma.webp'),
        `${name}: only the selected portrait asset is ever referenced`,
        `requests=${photos.join(',') || 'none'} imgs=${info.imgs.join(',') || 'none'}`,
      );

      if (mode === 'pre') {
        check(info.name === false && info.imgs.length === 0, `${name}: identity withheld from DOM`, `name=${info.name} imgs=${info.imgs.length}`);
        check(photos.length === 0, `${name}: zero portrait network requests pre-reveal`, photos.join(',') || 'none');
        check(info.revealed === 'false', `${name}: HUD unrevealed`);
      } else if (mode === 'reveal-pre') {
        check(info.name === false && info.imgs.length === 0 && !info.truthName && !info.profileLayer, `${name}: no name/photo DOM before nameStart`, `name=${info.name} imgs=${info.imgs.length}`);
        check(info.revealed === 'false' || p >= 0.64, `${name}: HUD reveal gating consistent`, `revealed=${info.revealed}`);
      } else if (mode === 'reveal-name') {
        check(info.name === true && info.truthName && info.exactName, `${name}: name locks in at p=0.68`, `name=${info.name} block=${info.truthName}`);
        check(info.imgs.length === 0 && !info.profileLayer, `${name}: no DOM portrait/profile before profileStart`, `imgs=${info.imgs.length} layer=${info.profileLayer}`);
        check(info.revealed === 'true', `${name}: HUD revealed at nameStart`);
      } else if (mode === 'reveal-profile') {
        check(info.profileLayer && info.continueCta && info.revealed === 'true', `${name}: profile layer opens at p=0.90`, JSON.stringify({ layer: info.profileLayer, cta: info.continueCta, revealed: info.revealed }));
        check(
          info.imgs.length === 1 && info.imgs[0] === '/images/piyush/piyush-verma.webp' && info.profileImg === '/images/piyush/piyush-verma.webp',
          `${name}: single selected portrait rendered`,
          info.imgs.join(','),
        );
        check(info.exactName && info.exactRole, `${name}: exact PIYUSH VERMA / THE CREATOR BEHIND NEXUS INFINITY`, `name=${info.exactName} role=${info.exactRole}`);
        check(photos.length > 0 && photos.every((f) => f === 'piyush-verma.webp'), `${name}: only selected portrait requested`, photos.join(','));
      } else if (mode === 'post') {
        check(info.name === true && info.revealed === 'true', `${name}: identity remains revealed in Chapter 10`, `name=${info.name} revealed=${info.revealed}`);
        check(info.contact && info.signalLinks >= 4, `${name}: contact form + real channels visible`, JSON.stringify({ contact: info.contact, links: info.signalLinks }));
      }
      check(errors.length === 0, `${name}: zero errors`, errors.slice(0, 3).join(' | '));
    });
  }
});

/* ================================================================== */
/* D. Chapter 08 — The Truth: convergence meter, CTA, transition       */
/* ================================================================== */
await runFlow('The Truth', async () => {
  await withPage({}, async ({ page, errors }) => {
    const expected = [
      [0.25, 1, 'ch08-truth-25'],
      [0.6, 4, 'ch08-truth-60'],
      [0.9, 5, 'ch08-truth-90'],
    ];
    const seenGathered = [];
    for (const [p, expectedGathered, shotName] of expected) {
      await page.goto(deepUrl('truth', p, 'high'), { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(4000);
      const info = await page.evaluate(() => {
        const copy = document.querySelector('.truth-copy');
        const closing = document.querySelector('.truth-closing');
        const cta = document.querySelector('.truth-cta');
        const text = document.body.innerText || '';
        return {
          loader: document.querySelectorAll('.nx-loader').length,
          canvas: document.querySelectorAll('canvas').length,
          hOverflow: document.documentElement.scrollWidth - window.innerWidth,
          tag: document.querySelector('.chapter-tag-num')?.textContent?.trim(),
          title: document.querySelector('.chapter-tag-title')?.textContent?.trim(),
          eyebrow: copy?.querySelector('.eyebrow')?.textContent?.replace(/\s+/g, ' ').trim(),
          heading: copy?.querySelector('.chapter-heading')?.textContent?.replace(/\s+/g, ' ').trim(),
          items: copy?.querySelectorAll('.convergence-item').length ?? 0,
          gathered: copy?.querySelectorAll('.convergence-item.is-gathered').length ?? 0,
          count: copy?.querySelector('.convergence-count')?.textContent?.replace(/\s+/g, ' ').trim(),
          closingOn: Boolean(closing?.classList.contains('is-on')),
          closingOpacity: closing ? Number(getComputedStyle(closing).opacity) : null,
          closingText: closing?.innerText.replace(/\s+/g, ' ').trim() || '',
          ctaDisabled: cta?.disabled ?? null,
          ctaText: cta?.textContent?.replace(/\s+/g, ' ').trim() || '',
          name: /piyush|verma/i.test(text),
          imgs: document.querySelectorAll('img').length,
          revealed: document.querySelector('.hud')?.getAttribute('data-revealed'),
        };
      });
      seenGathered.push(info.gathered);
      await shoot(page, shotName);
      check(info.loader === 0 && info.canvas === 1, `${shotName}: single canvas, no loader`, `canvas=${info.canvas}`);
      check(info.tag === '08' && /The Truth/i.test(info.title || ''), `${shotName}: lands on Chapter 08 The Truth`, `tag=${info.tag} title=${info.title}`);
      check(info.eyebrow === 'CHAPTER 08 · CONVERGENCE' && /The\s+Truth/i.test(info.heading || ''), `${shotName}: Truth eyebrow + heading`, `${info.eyebrow} / ${info.heading}`);
      check(info.items === 5 && info.gathered === expectedGathered, `${shotName}: convergence item count ${expectedGathered}/5`, `items=${info.items} gathered=${info.gathered}`);
      check((info.count || '').includes(`${expectedGathered} / 5`), `${shotName}: meter count reads ${expectedGathered} / 5`, info.count || '');
      check(info.name === false && info.imgs === 0 && info.revealed === 'false', `${shotName}: creator absent before reveal`, `name=${info.name} imgs=${info.imgs} revealed=${info.revealed}`);
      check(info.hOverflow <= 1, `${shotName}: no horizontal overflow`, `overflow=${info.hOverflow}`);
      const late = p >= 0.84;
      check(info.closingOn === late, `${shotName}: closing line ${late ? 'active' : 'dimmed'}`, `is-on=${info.closingOn} opacity=${info.closingOpacity}`);
      check(info.ctaDisabled === !late, `${shotName}: CTA ${late ? 'enabled' : 'disabled'} before end`, `disabled=${info.ctaDisabled}`);
      if (!late) check(info.closingOpacity !== null && info.closingOpacity <= 0.5, `${shotName}: closing CTA visually dimmed`, `opacity=${info.closingOpacity}`);
      else check(info.closingOpacity !== null && info.closingOpacity > 0.9, `${shotName}: closing CTA fully shown`, `opacity=${info.closingOpacity}`);
      check(/One question remains\. The universe is about to answer it\./.test(info.closingText) && /Descend to the Creator Reveal/.test(info.ctaText), `${shotName}: closing copy + CTA label`, `${info.ctaText}`);
    }
    check(seenGathered[0] < seenGathered[1] && seenGathered[1] < seenGathered[2] && seenGathered[2] === 5, 'Truth: meter gathers monotonically 1 → 4 → 5', seenGathered.join(' → '));

    // Transition: CTA -> Chapter 09, same canvas
    const pre = await page.evaluate(() => ({
      disabled: document.querySelector('.truth-cta')?.disabled,
      tag: document.querySelector('.chapter-tag-num')?.textContent?.trim(),
    }));
    check(pre.disabled === false && pre.tag === '08', 'Truth CTA: enabled at p=0.90', JSON.stringify(pre));
    await page.evaluate(() => {
      window.__canvas = document.querySelector('canvas');
    });
    await page.locator('.truth-cta').click();
    await page.waitForFunction(() => document.querySelector('.chapter-tag-num')?.textContent?.trim() === '09', null, { timeout: 9000 });
    await page.waitForTimeout(1400);
    const after = await page.evaluate(() => ({
      tag: document.querySelector('.chapter-tag-num')?.textContent?.trim(),
      title: document.querySelector('.chapter-tag-title')?.textContent?.trim(),
      canvasSame: window.__canvas === document.querySelector('canvas'),
      canvas: document.querySelectorAll('canvas').length,
      loader: document.querySelectorAll('.nx-loader').length,
      revealed: document.querySelector('.hud')?.getAttribute('data-revealed'),
    }));
    await shoot(page, 'transition-truth-to-reveal');
    check(after.tag === '09' && /Creator Reveal/.test(after.title || ''), 'Truth CTA: Descend lands on Chapter 09 Creator Reveal', JSON.stringify({ tag: after.tag, title: after.title }));
    check(after.canvasSame && after.canvas === 1 && after.loader === 0, 'Truth CTA: same single persistent canvas, no loader', JSON.stringify(after));
    check(after.revealed === 'false', 'Truth CTA: landing at reveal p=0 does not pre-reveal', `revealed=${after.revealed}`);
    check(errors.length === 0, 'Truth flow: zero errors', errors.slice(0, 3).join(' | '));
  });
});

/* ================================================================== */
/* E. Reveal gating, locked rail, profile CTA -> Chapter 10            */
/* ================================================================== */
await runFlow('Reveal gating + CTA', async () => {
  await withPage({}, async ({ page, errors }) => {
    await page.goto(deepUrl('future', 0.45, 'high'), { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3400);
    const locked = await page.evaluate(() => {
      const items = [...document.querySelectorAll('.rail-item')];
      const last = items[items.length - 1];
      return {
        count: items.length,
        labels: items.map((i) => i.getAttribute('aria-label') || ''),
        lastDisabled: last?.disabled ?? null,
        lastLabel: last?.getAttribute('aria-label') || '',
        lastClass: last?.className || '',
        revealed: document.querySelector('.hud')?.getAttribute('data-revealed'),
      };
    });
    check(locked.count === 11, 'Rail: eleven items (Prologue + 01–10)', `count=${locked.count}`);
    check(
      /^Prologue:/i.test(locked.labels[0] || '') && /^Chapter 01:/.test(locked.labels[1] || '') && /^Chapter 10:/.test(locked.labels[10] || ''),
      'Rail: labels run Prologue → Chapter 01 → Chapter 10',
      `${locked.labels[0]} | ${locked.labels[1]} | ${locked.labels[10]}`,
    );
    check(
      locked.lastDisabled === true && /locked/i.test(locked.lastLabel) && /is-locked/.test(locked.lastClass),
      'Gating: Chapter 10 rail item locked before reveal',
      JSON.stringify({ disabled: locked.lastDisabled, label: locked.lastLabel, cls: locked.lastClass }),
    );
    check(locked.revealed === 'false', 'Gating: HUD unrevealed on Chapter 07');
    await page.locator('.rail-item').last().click({ force: true }).catch(() => {});
    await page.waitForTimeout(600);
    const still = await page.evaluate(() => ({
      tag: document.querySelector('.chapter-tag-num')?.textContent?.trim(),
      title: document.querySelector('.chapter-tag-title')?.textContent?.trim(),
    }));
    await shoot(page, 'future-rail-locked');
    check(still.tag === '07' && /Unwritten Future/.test(still.title || ''), 'Gating: locked Chapter 10 cannot be opened', JSON.stringify(still));
    check(errors.length === 0, 'Reveal gating: zero errors', errors.slice(0, 3).join(' | '));
  });

  await withPage({}, async ({ page, errors }) => {
    await page.goto(deepUrl('reveal', 0.9, 'high'), { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4200);
    const pre = await page.evaluate(() => {
      const cta = document.querySelector('.reveal-profile-continue');
      const img = document.querySelector('.reveal-profile-layer img');
      const rect = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { w: r.width, h: r.height };
      };
      return {
        ctaVisible: Boolean(cta) && (cta.getBoundingClientRect().width > 0),
        ctaRect: rect(cta),
        profileLayer: Boolean(document.querySelector('.reveal-profile-layer')),
        profileImg: img?.getAttribute('src') || null,
        imgRect: rect(img),
        name: /PIYUSH\s+VERMA/i.test(document.body.innerText || ''),
        role: /THE CREATOR BEHIND NEXUS INFINITY/i.test(document.body.innerText || ''),
        roleBlock: document.querySelector('.name-role')?.textContent?.trim() || '',
        revealed: document.querySelector('.hud')?.getAttribute('data-revealed'),
        lastRailDisabled: [...document.querySelectorAll('.rail-item')].pop()?.disabled,
      };
    });
    check(pre.profileLayer && pre.ctaVisible, 'Reveal: profile layer + Continue CTA present at p=0.90', JSON.stringify(pre.ctaRect));
    check(pre.profileImg === '/images/piyush/piyush-verma.webp' && pre.imgRect && pre.imgRect.w > 0, 'Reveal: selected portrait image has layout', `${pre.profileImg} ${JSON.stringify(pre.imgRect)}`);
    check(pre.name && pre.role && pre.roleBlock === 'THE CREATOR BEHIND NEXUS INFINITY', 'Reveal: exact PIYUSH VERMA + role string', `roleBlock=${pre.roleBlock}`);
    check(pre.revealed === 'true' && pre.lastRailDisabled === false, 'Reveal: HUD + last rail unlock at nameStart', JSON.stringify({ revealed: pre.revealed, lastDisabled: pre.lastRailDisabled }));

    // Scroll the inner profile panel to visually capture the portrait
    await page.evaluate(() => {
      const scroller = document.querySelector('.reveal-profile-scroll');
      const fig = document.querySelector('.human-portrait');
      if (scroller && fig) scroller.scrollTop = Math.max(0, fig.offsetTop - 110);
    });
    await page.waitForTimeout(600);
    await shoot(page, 'ch09-reveal-profile-portrait');
    await page.evaluate(() => {
      const scroller = document.querySelector('.reveal-profile-scroll');
      if (scroller) scroller.scrollTop = 0;
    });
    await page.waitForTimeout(300);
    await page.evaluate(() => {
      window.__canvas = document.querySelector('canvas');
    });
    await page.locator('.reveal-profile-continue').click();
    await page.waitForFunction(() => document.querySelector('.chapter-tag-num')?.textContent?.trim() === '10', null, { timeout: 9000 });
    await page.waitForTimeout(1300);
    const after = await page.evaluate(() => {
      const form = document.querySelector('.contact-card form');
      const r = form?.getBoundingClientRect();
      return {
        tag: document.querySelector('.chapter-tag-num')?.textContent?.trim(),
        title: document.querySelector('.chapter-tag-title')?.textContent?.trim(),
        canvasSame: window.__canvas === document.querySelector('canvas'),
        canvas: document.querySelectorAll('canvas').length,
        loader: document.querySelectorAll('.nx-loader').length,
        contact: Boolean(form),
        formVisible: Boolean(r && r.width > 0 && r.height > 0),
        signalLinks: document.querySelectorAll('.signal-links a').length,
        revealed: document.querySelector('.hud')?.getAttribute('data-revealed'),
        lastRailDisabled: [...document.querySelectorAll('.rail-item')].pop()?.disabled,
      };
    });
    await shoot(page, 'transition-reveal-to-connection');
    check(after.tag === '10' && /Next Connection/.test(after.title || ''), 'Reveal CTA: moves to Chapter 10 Next Connection', JSON.stringify({ tag: after.tag, title: after.title }));
    check(after.contact && after.formVisible && after.signalLinks >= 4, 'Reveal CTA: contact form + real channels visible', JSON.stringify({ contact: after.contact, links: after.signalLinks }));
    check(after.revealed === 'true' && after.lastRailDisabled === false, 'Reveal: unlocked state persists into Chapter 10');
    check(after.canvasSame && after.canvas === 1 && after.loader === 0, 'Reveal CTA: same single persistent canvas, no loader', JSON.stringify(after));
    check(errors.length === 0, 'Reveal flow: zero errors', errors.slice(0, 3).join(' | '));
  });
});

/* ================================================================== */
/* F. Domain worldlets + persistent canvas                             */
/* ================================================================== */
await runFlow('Domain worldlets', async () => {
  await withPage({}, async ({ page, errors }) => {
    await page.goto(deepUrl('domains', 0.5, 'high'), { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3800);
    await page.evaluate(() => {
      window.__canvas = document.querySelector('canvas');
    });
    const cards = await page.locator('.domain-card').count();
    check(cards === 7, 'Domains: seven domain cards rendered', `count=${cards}`);
    await page.locator('.domain-card').nth(0).click();
    await page.waitForTimeout(4400);
    const dom = await page.evaluate(() => ({
      dossier: Boolean(document.querySelector('.dossier')),
      title: document.querySelector('.dossier .display')?.textContent?.trim() || '',
      canvasSame: window.__canvas === document.querySelector('canvas'),
      canvasCount: document.querySelectorAll('canvas').length,
      dots: document.querySelectorAll('.dossier-dot').length,
    }));
    await shoot(page, 'domain-intelligence');
    check(dom.dossier && /Intelligence/i.test(dom.title), 'Domain: dossier opens over hub', JSON.stringify(dom));
    check(dom.canvasSame && dom.canvasCount === 1, 'Domain: same single canvas survives worldlet flight', JSON.stringify(dom));
    if (dom.dots > 1) {
      await page.locator('.dossier-dot').nth(1).click();
      await page.waitForTimeout(3800);
      const switched = await page.evaluate(() => ({
        dossier: Boolean(document.querySelector('.dossier')),
        title: document.querySelector('.dossier .display')?.textContent?.trim() || '',
        activeDot: document.querySelectorAll('.dossier-dot')[1]?.className || '',
      }));
      await shoot(page, 'domain-data');
      check(switched.dossier && switched.title.length > 0, 'Domain: switcher moves to another worldlet', JSON.stringify(switched));
    } else {
      check(false, 'Domain: dossier switcher dots present', `dots=${dom.dots}`);
    }
    await page.locator('.dossier-foot .btn-ghost').first().click();
    await page.waitForTimeout(1900);
    check((await page.locator('.dossier').count()) === 0, 'Domain: dossier closes / returns to hub');
    await page.locator('.rail-item').nth(5).click();
    await page.waitForTimeout(3300);
    const afterRail = await page.evaluate(() => ({
      canvasSame: window.__canvas === document.querySelector('canvas'),
      canvas: document.querySelectorAll('canvas').length,
      tag: document.querySelector('.chapter-tag-num')?.textContent?.trim(),
      title: document.querySelector('.chapter-tag-title')?.textContent?.trim(),
    }));
    await shoot(page, 'rail-vault-from-domains');
    check(afterRail.canvasSame && afterRail.canvas === 1, 'Persistent canvas: rail jump keeps identical canvas', JSON.stringify(afterRail));
    check(afterRail.tag === '05' && /Memory Vault/.test(afterRail.title || ''), 'Persistent canvas: rail item 6 lands on Ch05 Memory Vault', JSON.stringify({ tag: afterRail.tag, title: afterRail.title }));
    check(errors.length === 0, 'Domain flow: zero errors', errors.slice(0, 4).join(' | '));
  });
});

/* ================================================================== */
/* G. Forge overlays + keyboard/focus restoration                      */
/* ================================================================== */
await runFlow('Forge overlay + keyboard', async () => {
  await withPage({}, async ({ page, errors }) => {
    await page.goto(deepUrl('forge', 0.45, 'high'), { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3600);
    const firstCard = page.locator('.forge-card').first();
    const cardTitle = (await firstCard.locator('.forge-name').textContent())?.trim() || '';
    await firstCard.click();
    await page.waitForTimeout(750);
    await shoot(page, 'forge-project-overlay');
    const ov = await page.evaluate(() => ({
      dialog: Boolean(document.querySelector('.overlay-panel[role="dialog"]')),
      modal: document.querySelector('.overlay-panel')?.getAttribute('aria-modal'),
      title: document.querySelector('.project-head .display')?.textContent?.trim() || '',
    }));
    check(ov.dialog && ov.modal === 'true' && ov.title.length > 0, 'Overlay: project case file opens as modal dialog', JSON.stringify(ov));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    const closed = await page.evaluate(() => ({
      overlay: document.querySelectorAll('.overlay-panel').length,
      activeClass: document.activeElement?.className || '',
      activeText: document.activeElement?.textContent?.replace(/\s+/g, ' ').trim().slice(0, 70) || '',
    }));
    check(closed.overlay === 0, 'Keyboard: Escape closes project overlay');
    check(/forge-card/.test(closed.activeClass) || closed.activeText.includes(cardTitle), 'Accessibility: focus restored to trigger after overlay close', JSON.stringify(closed));
    check(errors.length === 0, 'Forge overlay flow: zero errors', errors.slice(0, 3).join(' | '));
  });
});

/* ================================================================== */
/* G2. Interaction — cinematic tour, manual scroll, volume input       */
/* ================================================================== */
await runFlow('Interaction & controls', async () => {
  await withPage({}, async ({ page, errors }) => {
    await page.goto(BASE + '/?chapter=birth&p=0.2&quality=performance&skipLoader=1', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3200);
    const before = await page.evaluate(() => ({
      tag: document.querySelector('.chapter-tag-num')?.textContent?.trim(),
      title: document.querySelector('.chapter-tag-title')?.textContent?.trim(),
      y: Math.round(window.scrollY),
      activeRail: [...document.querySelectorAll('.rail-item')]
        .filter((b) => b.getAttribute('aria-current') === 'step')
        .map((b) => b.getAttribute('aria-label')),
      tagCount: document.querySelectorAll('.chapter-tag-num').length,
    }));
    check(
      before.tag === '01' && /Birth of the Universe/.test(before.title || ''),
      'Interaction: deep link lands on Ch01 with clear current chapter tag',
      JSON.stringify({ tag: before.tag, title: before.title }),
    );
    check(
      before.activeRail.length === 1 && /^Chapter 01:/.test(before.activeRail[0] || ''),
      'Interaction: rail marks exactly one active chapter',
      before.activeRail.join(' | '),
    );
    check(before.tagCount === 1, 'Interaction: single current-chapter indicator in HUD', `count=${before.tagCount}`);

    await page.locator('.control-dock button[aria-label="Start cinematic tour"]').click();
    await page.waitForTimeout(300);
    const tourState = await page.evaluate(() => ({
      pausePressed: document.querySelector('.control-dock button[aria-label="Pause cinematic tour"]')?.getAttribute('aria-pressed'),
      startStillThere: Boolean(document.querySelector('.control-dock button[aria-label="Start cinematic tour"]')),
      y: Math.round(window.scrollY),
    }));
    await page.waitForFunction(
      (y0) => window.scrollY > y0 + 40,
      tourState.y,
      { polling: 120, timeout: 10000 },
    ).catch(() => {});
    const tourMoved = await page.evaluate(() => Math.round(window.scrollY));
    check(
      tourState.pausePressed === 'true' && !tourState.startStillThere,
      'Tour: Start toggles into Pause with aria-pressed',
      JSON.stringify(tourState),
    );
    check(tourMoved > tourState.y + 40, 'Tour: autopilot advances the scroll position', `y ${tourState.y} → ${tourMoved}`);

    // Manual wheel input takes control back immediately.
    await page.mouse.move(720, 450);
    await page.mouse.wheel(0, 420);
    await page.waitForTimeout(700);
    const afterWheel = await page.evaluate(() => ({
      startLabel: Boolean(document.querySelector('.control-dock button[aria-label="Start cinematic tour"]')),
      pauseLabel: Boolean(document.querySelector('.control-dock button[aria-label="Pause cinematic tour"]')),
      y: Math.round(window.scrollY),
    }));
    check(
      afterWheel.startLabel && !afterWheel.pauseLabel,
      'Tour: manual wheel input releases autopilot',
      JSON.stringify(afterWheel),
    );

    // Scroll navigation: manual scroll reaches the next chapter and updates HUD + rail.
    await page.evaluate(() => window.scrollBy(0, window.innerHeight * 1.9));
    await page
      .waitForFunction(() => document.querySelector('.chapter-tag-num')?.textContent?.trim() === '02', null, { timeout: 6000 })
      .catch(() => {});
    await page.waitForTimeout(300);
    const afterScroll = await page.evaluate(() => ({
      tag: document.querySelector('.chapter-tag-num')?.textContent?.trim(),
      title: document.querySelector('.chapter-tag-title')?.textContent?.trim(),
      activeRail: [...document.querySelectorAll('.rail-item')]
        .filter((b) => b.getAttribute('aria-current') === 'step')
        .map((b) => b.getAttribute('aria-label')),
    }));
    await shoot(page, 'interaction-manual-scroll-ch02');
    check(
      afterScroll.tag === '02' && /Void Engine/.test(afterScroll.title || ''),
      'Scroll navigation: manual scroll updates current chapter to Ch02',
      JSON.stringify({ tag: afterScroll.tag, title: afterScroll.title }),
    );
    check(
      afterScroll.activeRail.length === 1 && /^Chapter 02:/.test(afterScroll.activeRail[0] || ''),
      'Scroll navigation: active rail follows chapter change',
      afterScroll.activeRail.join(' | '),
    );

    // Volume range input updates live readout + persisted pref without unmuting.
    await page.click('.control-dock button[aria-label="Volume"]');
    await page.waitForTimeout(200);
    await page.locator('.dock-panel[aria-label="Volume control"] input[type="range"]').evaluate((el) => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      setter?.call(el, '0.35');
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await page.waitForTimeout(300);
    const vol = await page.evaluate(() => {
      let prefs = null;
      try {
        prefs = JSON.parse(localStorage.getItem('nexus-infinity:prefs:v1') || 'null');
      } catch {
        prefs = null;
      }
      const panel = document.querySelector('.dock-panel[aria-label="Volume control"]');
      return {
        value: panel?.querySelector('input[type="range"]')?.value ?? null,
        label: panel?.querySelector('[aria-live="polite"]')?.textContent?.trim() || '',
        stored: prefs?.volume ?? null,
        stillMuted: Boolean(document.querySelector('.control-dock button[aria-label="Turn sound on"]')),
      };
    });
    await shoot(page, 'interaction-volume-panel');
    check(
      vol.value === '0.35' && vol.label === '35%' && Number(vol.stored) === 0.35,
      'Audio: volume range updates readout and persisted preference',
      JSON.stringify(vol),
    );
    check(vol.stillMuted, 'Audio: changing volume does not unmute or autoplay sound');
    await page.keyboard.press('Escape');
    check(errors.length === 0, 'Interaction flow: zero errors', errors.slice(0, 3).join(' | '));
  });
});

/* ================================================================== */
/* H. Mobile 390×844: loader + every chapter                           */
/* ================================================================== */
await runFlow('Mobile', async () => {
  await withPage(MOBILE, async ({ page, errors }) => {
    await page.goto(BASE + '/?quality=balanced', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.nx-loader', { timeout: 15000 });
    await page.waitForSelector('.nx-loader[data-ready="true"]', { timeout: 30000 });
    await page
      .waitForFunction(
        () => {
          const el = document.querySelector('.nx-loader-entry');
          return Boolean(el) && Number(getComputedStyle(el).opacity) > 0.95;
        },
        null,
        { polling: 100, timeout: 12000 },
      )
      .catch(() => {});
    await page.waitForTimeout(450);
    await shoot(page, 'mobile-loader-ready');
    const mob = await page.evaluate(() => {
      const inView = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.top >= -1 && r.left >= -1 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1;
      };
      return {
        skip: inView('.nx-loader-skip'),
        entry: inView('#loader-enter-silent'),
        entryExists: Boolean(document.querySelector('[data-testid="loader-entry"]')),
        hOverflow: document.documentElement.scrollWidth - window.innerWidth,
        canvas: document.querySelectorAll('canvas').length,
        stage: document.querySelector('.nx-loader')?.getAttribute('data-stage'),
      };
    });
    check(mob.skip && mob.entry && mob.entryExists, 'Mobile loader: Skip + primary entry fit inside 390×844', JSON.stringify(mob));
    check(mob.hOverflow <= 1 && mob.canvas === 1 && mob.stage === 'arrival', 'Mobile loader: 3D boot behind HUD, no overflow, arrival', JSON.stringify({ overflow: mob.hOverflow, canvas: mob.canvas, stage: mob.stage }));
    check(errors.length === 0, 'Mobile loader: zero errors', errors.slice(0, 3).join(' | '));
    await page.click('#loader-enter-silent');
    await page.waitForTimeout(1700);
    await shoot(page, 'mobile-prologue-after-loader');
    const entered = await page.evaluate(() => ({
      loader: document.querySelectorAll('.nx-loader').length,
      canvas: document.querySelectorAll('canvas').length,
      tag: document.querySelector('.chapter-tag-num')?.textContent?.trim(),
    }));
    check(entered.loader === 0 && entered.canvas === 1 && entered.tag === 'PROLOGUE', 'Mobile entry: Enter the Odyssey clears loader into Prologue', JSON.stringify(entered));
  });

  const MOBILE_SHOTS = [
    ['prologue', 0.0, 'mobile-ch00-prologue', 'PROLOGUE', 'The Signal', 'pre'],
    ['birth', 0.45, 'mobile-ch01-birth', '01', 'Birth of the Universe', 'pre'],
    ['void-engine', 0.4, 'mobile-ch02-void-engine', '02', 'Void Engine', 'pre'],
    ['intelligence', 0.4, 'mobile-ch03-intelligence', '03', 'Intelligence Awakening', 'pre'],
    ['domains', 0.5, 'mobile-ch04-domains', '04', 'Seven Domains', 'pre'],
    ['vault', 0.45, 'mobile-ch05-vault', '05', 'Memory Vault', 'pre'],
    ['forge', 0.45, 'mobile-ch06-forge', '06', "Creator's Forge", 'pre'],
    ['future', 0.45, 'mobile-ch07-future', '07', 'Unwritten Future', 'pre'],
    ['truth', 0.6, 'mobile-ch08-truth', '08', 'The Truth', 'pre'],
    ['reveal', 0.68, 'mobile-ch09-reveal-name', '09', 'Creator Reveal', 'reveal-name'],
    ['reveal', 0.9, 'mobile-ch09-reveal-profile', '09', 'Creator Reveal', 'reveal-profile'],
    ['connection', 0.35, 'mobile-ch10-connection', '10', 'Next Connection', 'post'],
  ];
  for (const [chapter, p, name, num, titlePart, mode] of MOBILE_SHOTS) {
    await withPage(MOBILE, async ({ page, errors }) => {
      await page.goto(deepUrl(chapter, p, 'balanced'), { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(3100);
      const info = await page.evaluate(() => {
        const text = document.body.innerText || '';
        return {
          loader: document.querySelectorAll('.nx-loader').length,
          canvas: document.querySelectorAll('canvas').length,
          hOverflow: document.documentElement.scrollWidth - window.innerWidth,
          tag: document.querySelector('.chapter-tag-num')?.textContent?.trim(),
          title: document.querySelector('.chapter-tag-title')?.textContent?.trim(),
          name: /piyush|verma/i.test(text),
          imgs: [...document.querySelectorAll('img')].map((i) => i.getAttribute('src')),
          revealed: document.querySelector('.hud')?.getAttribute('data-revealed'),
          profileLayer: Boolean(document.querySelector('.reveal-profile-layer')),
          contact: Boolean(document.querySelector('.contact-card form')),
          railCount: document.querySelectorAll('.mobile-rail button').length,
          lastRailDisabled: [...document.querySelectorAll('.mobile-rail button')].pop()?.disabled ?? null,
          lastRailLabel: [...document.querySelectorAll('.mobile-rail button')].pop()?.getAttribute('aria-label') || '',
        };
      });
      await shoot(page, name);
      check(info.loader === 0 && info.canvas === 1, `${name}: single canvas, no loader`, `canvas=${info.canvas}`);
      check(info.tag === num && (info.title || '').includes(titlePart), `${name}: chapter ${num} ${titlePart}`, `tag=${info.tag} title=${info.title}`);
      check(info.hOverflow <= 1, `${name}: no horizontal overflow`, `overflow=${info.hOverflow}`);
      check(info.railCount === 11, `${name}: mobile rail has 11 nodes`, `count=${info.railCount}`);
      if (mode === 'pre') {
        check(info.name === false && info.imgs.length === 0, `${name}: identity withheld`, `name=${info.name} imgs=${info.imgs.length}`);
        if (chapter === 'future') {
          check(info.lastRailDisabled === true && /locked/i.test(info.lastRailLabel), 'Mobile gating: last rail node locked before reveal', `disabled=${info.lastRailDisabled}`);
        }
      } else if (mode === 'reveal-name') {
        check(info.name === true && info.imgs.length === 0, `${name}: name only, no DOM portrait at p=0.68`, `name=${info.name} imgs=${info.imgs.length}`);
      } else if (mode === 'reveal-profile') {
        check(info.name === true && info.profileLayer && info.imgs.includes('/images/piyush/piyush-verma.webp'), `${name}: revealed profile + selected portrait`, info.imgs.join(','));
        check(info.imgs.every((s) => !s || s === '/images/piyush/piyush-verma.webp'), `${name}: only selected portrait`, info.imgs.join(','));
      } else {
        check(info.name === true && info.revealed === 'true' && info.contact, `${name}: revealed contact chapter available`, JSON.stringify({ name: info.name, revealed: info.revealed, contact: info.contact }));
      }
      check(errors.length === 0, `${name}: zero errors`, errors.slice(0, 2).join(' | '));
    });
  }
});

/* ================================================================== */
/* I. Editorial, reduced motion, WebGL off, 404                        */
/* ================================================================== */
await runFlow('Fallback editions', async () => {
  await withPage({}, async ({ page, errors }) => {
    await page.goto(BASE + '/?editorial=1', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.editorial', { timeout: 9000 });
    await page.waitForTimeout(800);
    await shoot(page, 'editorial-desktop-top');
    const ed = await page.evaluate(() => ({
      loader: document.querySelectorAll('.nx-loader').length,
      canvas: document.querySelectorAll('canvas').length,
      text: document.body.innerText,
      hOverflow: document.documentElement.scrollWidth - window.innerWidth,
      imgSrcs: [...document.querySelectorAll('img')].map((i) => i.getAttribute('src')),
    }));
    check(ed.loader === 0 && ed.canvas === 0, 'Editorial: no loader, no WebGL canvas');
    check(/Eleven movements\. One universe\./.test(ed.text), 'Editorial: "Eleven movements. One universe."');
    check(/CHAPTER 09 — CREATOR REVEAL/.test(ed.text), 'Editorial: Chapter 09 Creator Reveal language');
    check(/PIYUSH VERMA/.test(ed.text) && /THE CREATOR BEHIND NEXUS INFINITY/.test(ed.text), 'Editorial: revealed creator name + role');
    check(
      ed.imgSrcs.includes('/images/piyush/piyush-verma.webp') &&
        ed.imgSrcs.every((s) => !s || !/avatar-square|portrait-primary|portrait-full|portrait-alt/.test(s)),
      'Editorial: single selected portrait only',
      ed.imgSrcs.join(','),
    );
    check(!/CHAPTER 07\s*[—·-]\s*THE TRUTH|Chapter 07[^\n]{0,30}Truth/i.test(ed.text), 'Editorial: no stale Chapter 07 reveal copy');
    check(ed.hOverflow <= 1, 'Editorial: no horizontal overflow', `overflow=${ed.hOverflow}`);
    await page.evaluate(() => document.getElementById('creator')?.scrollIntoView());
    await page.waitForTimeout(500);
    await shoot(page, 'editorial-desktop-creator');
    await page.evaluate(() => document.getElementById('about')?.scrollIntoView());
    await page.waitForTimeout(500);
    await shoot(page, 'editorial-desktop-human');
    await page.evaluate(() => document.getElementById('work')?.scrollIntoView());
    await page.waitForTimeout(500);
    await shoot(page, 'editorial-desktop-work');
    check(errors.length === 0, 'Editorial: zero errors', errors.slice(0, 3).join(' | '));
  });

  await withPage(MOBILE, async ({ page, errors }) => {
    await page.goto(BASE + '/?editorial=1', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.editorial', { timeout: 9000 });
    await page.waitForTimeout(800);
    await shoot(page, 'editorial-mobile-top');
    await page.evaluate(() => document.getElementById('creator')?.scrollIntoView());
    await page.waitForTimeout(450);
    await shoot(page, 'editorial-mobile-creator');
    const m = await page.evaluate(() => ({
      ov: document.documentElement.scrollWidth - window.innerWidth,
      text: document.body.innerText,
      imgSrcs: [...document.querySelectorAll('img')].map((i) => i.getAttribute('src')),
    }));
    check(m.ov <= 1, 'Editorial mobile: no horizontal overflow', `overflow=${m.ov}`);
    check(/PIYUSH VERMA/.test(m.text) && m.imgSrcs.includes('/images/piyush/piyush-verma.webp'), 'Editorial mobile: reveal + selected portrait present', m.imgSrcs.join(','));
    check(errors.length === 0, 'Editorial mobile: zero errors', errors.slice(0, 3).join(' | '));
  });

  // Reduced motion → editorial edition, loader bypassed
  await withPage({ reducedMotion: 'reduce' }, async ({ page, errors }) => {
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    let loaderSeen = false;
    let editorialSeen = false;
    for (let i = 0; i < 50; i++) {
      if ((await page.locator('.nx-loader').count()) > 0) loaderSeen = true;
      if ((await page.locator('.editorial').count()) > 0) {
        editorialSeen = true;
        break;
      }
      await page.waitForTimeout(75);
    }
    await page.waitForTimeout(450);
    const rm = await page.evaluate(() => ({
      editorial: Boolean(document.querySelector('.editorial')),
      loader: document.querySelectorAll('.nx-loader').length,
      canvas: document.querySelectorAll('canvas').length,
      text: document.body.innerText.slice(0, 600),
    }));
    await shoot(page, 'reduced-motion-editorial');
    check(editorialSeen && rm.editorial && !loaderSeen && rm.loader === 0, 'Reduced motion: loader skipped, editorial shown directly');
    check(rm.canvas === 0, 'Reduced motion: no WebGL canvas mounted');
    check(/EDITORIAL EDITION/i.test(rm.text), 'Reduced motion: editorial edition labelled');
    check(errors.length === 0, 'Reduced motion: zero errors', errors.slice(0, 3).join(' | '));
  });

  // WebGL off
  await withPage({}, async ({ page, errors }) => {
    await page.goto(BASE + '/?webgl=off', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.editorial', { timeout: 9000 });
    await page.waitForTimeout(500);
    const w = await page.evaluate(() => ({
      editorial: Boolean(document.querySelector('.editorial')),
      loader: document.querySelectorAll('.nx-loader').length,
      text: document.body.innerText,
    }));
    await shoot(page, 'webgl-off-editorial');
    check(w.editorial && w.loader === 0, 'WebGL fallback: editorial edition shown, no loader');
    check(/WebGL is unavailable/i.test(w.text), 'WebGL fallback: explains WebGL is unavailable');
    check(errors.length === 0, 'WebGL fallback: zero errors', errors.slice(0, 3).join(' | '));
  });

  // 404
  await withPage({}, async ({ page, errors }) => {
    const resp = await page.goto(BASE + '/this-route-does-not-exist', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(700);
    await shoot(page, 'not-found');
    const nf = await page.evaluate(() => ({
      text: document.body.innerText,
      link: document.querySelector('a[href="/"]')?.textContent?.trim() || '',
      svg: document.querySelectorAll('svg').length,
    }));
    check(resp?.status() === 404, '404: correct HTTP status', `status=${resp?.status()}`);
    check(/return to prologue/i.test(nf.text) && /^return to prologue$/i.test(nf.link.trim()), '404: new copy + Return to Prologue link', JSON.stringify(nf.link));
    check(nf.svg > 0, '404: brand insignia present');
    const real = errors.filter((e) => !/Failed to load resource: the server responded with a status of 404/.test(e));
    check(real.length === 0, '404: no unexpected console errors', real.slice(0, 3).join(' | '));
  });
});

/* ================================================================== */
/* J. Degraded loader — aborted models                                 */
/* ================================================================== */
await runFlow('Degraded loader', async () => {
  await withPage({}, async ({ page }) => {
    await page.route('**/models/*.glb', (route) => route.abort());
    await page.goto(BASE + '/?quality=balanced', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.nx-loader', { timeout: 15000 });
    let degraded = false;
    for (let i = 0; i < 320; i++) {
      degraded = (await page.locator('.nx-loader-warning').count()) > 0;
      if (degraded) break;
      await page.waitForTimeout(100);
    }
    await page.waitForSelector('.nx-loader[data-ready="true"]', { timeout: 30000 });
    await page
      .waitForFunction(
        () => {
          const el = document.querySelector('.nx-loader-entry');
          return Boolean(el) && Number(getComputedStyle(el).opacity) > 0.95;
        },
        null,
        { polling: 100, timeout: 12000 },
      )
      .catch(() => {});
    await page.waitForTimeout(400);
    await shoot(page, 'loader-degraded');
    const warn = await page.evaluate(() => {
      const entryEl = document.querySelector('[data-testid="loader-entry"]');
      const entryRect = entryEl?.getBoundingClientRect();
      return {
        warning: document.querySelector('.nx-loader-warning')?.textContent?.replace(/\s+/g, ' ').trim().slice(0, 240) || '',
        retry: [...document.querySelectorAll('button')].some((b) => /Retry loading/.test(b.textContent || '')),
        calm: [...document.querySelectorAll('button')].some((b) => /Open calm edition/.test(b.textContent || '')),
        entry: Boolean(entryEl),
        entryVisible: Boolean(
          entryEl &&
            Number(getComputedStyle(entryEl).opacity) > 0.9 &&
            entryRect &&
            entryRect.width > 0 &&
            entryRect.height > 0 &&
            entryRect.bottom <= window.innerHeight + 1,
        ),
        ready: document.querySelector('.nx-loader')?.getAttribute('data-ready'),
      };
    });
    check(
      degraded && warn.entry && warn.entryVisible && warn.ready === 'true',
      'Degraded loader: reaches ready with warning, never a dead end',
      warn.warning.slice(0, 100),
    );
    check(warn.retry && warn.calm, 'Degraded loader: Retry loading + Open calm edition available');

    // Retry actually restarts the routine and settles again
    await page.getByRole('button', { name: 'Retry loading', exact: true }).click();
    await page.waitForTimeout(350);
    const restarted = await page.evaluate(() => ({
      loader: document.querySelectorAll('.nx-loader').length,
      ready: document.querySelector('.nx-loader')?.getAttribute('data-ready'),
    }));
    check(restarted.loader === 1 && restarted.ready === 'false', 'Degraded loader: Retry restarts real tasks', JSON.stringify(restarted));
    let secondWarn = false;
    for (let i = 0; i < 320; i++) {
      secondWarn = (await page.locator('.nx-loader-warning').count()) > 0;
      if (secondWarn) break;
      await page.waitForTimeout(100);
    }
    check(secondWarn, 'Degraded loader: warning returns after retry');
    await page.getByRole('button', { name: 'Open calm edition', exact: true }).click();
    await page.waitForTimeout(700);
    const calm = await page.evaluate(() => ({
      editorial: document.querySelectorAll('.editorial').length,
      loader: document.querySelectorAll('.nx-loader').length,
    }));
    check(calm.editorial === 1 && calm.loader === 0, 'Degraded loader: Open calm edition opens editorial', JSON.stringify(calm));
  });
});

/* ================================================================== */
/* K. Static audit — palette, brand, portrait, manifest, story, OG     */
/* ================================================================== */
function staticAudit() {
  const TOKENS = new Set(['030711', '071426', '0B1E38', '43D9FF', 'A6E8FF', 'B8C7D8', 'F4F8FF', 'D9B77A']);
  const DERIVED = new Set(['F4E4C4', '1E5F86', '8A6A3F', '3B2D1A', 'DCE6F2', '9E7C49', '4C6A8A', '3D5878']);
  const LEGACY = ['56E8FF', '397BFF', '7655D9', 'D5B27A', 'A96C4C', 'F2F4F8', 'A5AFBF', '03040A', '080D19', '101B31'];
  const srcFiles = walk(path.join(ROOT, 'src'), ['.ts', '.tsx', '.css']).concat(path.join(ROOT, 'tailwind.config.ts'));
  const found = new Map();
  for (const file of srcFiles) {
    const text = fs.readFileSync(file, 'utf8');
    for (const m of text.matchAll(/#([0-9a-fA-F]{6})\b/g)) {
      const hex = m[1].toUpperCase();
      found.set(hex, (found.get(hex) || 0) + 1);
    }
  }
  const legacyHits = LEGACY.filter((h) => found.has(h));
  const unexpected = [...found.keys()].filter((h) => !TOKENS.has(h) && !DERIVED.has(h));
  check(legacyHits.length === 0, 'Static: zero legacy off-palette hexes in src/ + tailwind.config.ts', legacyHits.join(',') || '0');
  check(unexpected.length === 0, 'Static: every hex is a 3.0 token or approved derived shade', unexpected.join(',') || `${found.size} values found`);
  check(
    ['030711', '071426', '0B1E38', '43D9FF', 'A6E8FF', 'B8C7D8', 'F4F8FF', 'D9B77A'].every((h) => found.has(h)),
    'Static: all eight 3.0 palette tokens are in use',
    `${found.size} unique hex values`,
  );

  const brandFiles = [
    'public/brand/insignia-primary.svg',
    'public/brand/insignia-minimal.svg',
    'public/brand/insignia-mono.svg',
    'public/brand/insignia-final.svg',
    'public/brand/insignia-animated.svg',
    'public/brand/favicon.svg',
    'public/brand/favicon-64.png',
    'public/brand/icon-192.png',
    'public/brand/icon-512.png',
    'public/brand/apple-touch-icon.png',
    'public/brand/insignia-hires-2048.png',
    'public/brand/insignia-primary-1024.png',
  ];
  const missingBrand = brandFiles.filter((f) => !fs.existsSync(path.join(ROOT, f)));
  check(missingBrand.length === 0, 'Static: full Nexus Helm brand asset family exists', missingBrand.join(',') || `${brandFiles.length} files`);

  const originals = [
    'Piyush Verma.png',
    'public/images/piyush/avatar-square.webp',
    'public/images/piyush/portrait-primary.webp',
    'public/images/piyush/portrait-full.webp',
    'public/images/piyush/portrait-alt.webp',
    'public/brand/origin-sigil.svg',
    'public/brand/pv-monogram.svg',
  ];
  const missingOriginals = originals.filter((f) => !fs.existsSync(path.join(ROOT, f)));
  check(missingOriginals.length === 0, 'Static: original portrait, archive photos + legacy brand files retained', missingOriginals.join(',') || `${originals.length} files`);
  const srcText = srcFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  check(!/origin-sigil\.svg|pv-monogram\.svg/.test(srcText), 'Static: legacy sigil/monogram files are unreferenced in src/');
  check(/src:\s*'\/images\/piyush\/piyush-verma\.webp'/.test(fs.readFileSync(path.join(ROOT, 'src/data/profile.ts'), 'utf8')), 'Static: profile selects piyush-verma.webp as the single portrait');

  const png = parsePngSize(path.join(ROOT, 'Piyush Verma.png'));
  const webpPath = path.join(ROOT, 'public/images/piyush/piyush-verma.webp');
  const webp = parseWebpSize(webpPath);
  const webpBytes = fs.statSync(webpPath).size;
  check(png.width === 1086 && png.height === 1448, 'Static: supplied original portrait is 1086×1448', `${png.width}×${png.height}`);
  check(webp.width === 1086 && webp.height === 1448 && webpBytes < 500 * 1024, 'Static: piyush-verma.webp is 1086×1448, optimised', `${webp.width}×${webp.height}, ${(webpBytes / 1024).toFixed(0)} KB`);

  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/models/manifest.json'), 'utf8'));
  const missingModels = (manifest.models || []).filter((m) => !fs.existsSync(path.join(ROOT, 'public', String(m.url).replace(/^\//, ''))));
  check(manifest.version === 3 && manifest.models?.length === 12 && missingModels.length === 0, 'Static: model manifest v3 lists 12 existing GLBs', `version=${manifest.version} models=${manifest.models?.length} missing=${missingModels.length}`);
  const glb = fs.readFileSync(path.join(ROOT, 'public/models/origin-insignia.glb'));
  const reliefGroups = ['HaloA', 'HaloB', 'InsigniaEcho', 'InsigniaGateL', 'InsigniaGateR', 'InsigniaCore', 'WitnessNodes'];
  const missingGroups = reliefGroups.filter((g) => !glb.includes(Buffer.from(g)));
  check(missingGroups.length === 0, 'Static: origin-insignia.glb carries the Nexus Helm relief groups', missingGroups.join(',') || reliefGroups.join(', '));

  const anim = fs.readFileSync(path.join(ROOT, 'public/brand/insignia-animated.svg'), 'utf8');
  const keyframes = (anim.match(/@keyframes\s+[\w-]+/g) || []).length;
  check(
    /@media\s*\(prefers-reduced-motion:\s*reduce\)/.test(anim) &&
      /animation:\s*none/.test(anim) &&
      !/rotate\s*\(/.test(anim) &&
      !/<animateTransform/i.test(anim),
    'Static: animated insignia respects reduced motion and never spins',
  );
  check(
    keyframes >= 5 && ['line', 'connect', 'core', 'define', 'sweep'].every((p) => new RegExp(p, 'i').test(anim)),
    'Static: animated insignia contains five choreographed phases',
    `keyframes=${keyframes}`,
  );

  const story = fs.readFileSync(path.join(ROOT, 'src/data/story.ts'), 'utf8');
  const chBlock = story.slice(story.indexOf('export const CHAPTERS'), story.indexOf('export function chapterIndexById'));
  const ids = [...chBlock.matchAll(/\bid:\s*'([^']+)'/g)].map((m) => m[1]);
  const numbers = [...chBlock.matchAll(/\bnumber:\s*'([^']+)'/g)].map((m) => m[1]);
  const titles = [...chBlock.matchAll(/\btitle:\s*(?:'([^']+)'|"([^"]+)")/g)].map((m) => m[1] || m[2]);
  const expectedIds = ['prologue', 'birth', 'void-engine', 'intelligence', 'domains', 'vault', 'forge', 'future', 'truth', 'reveal', 'connection'];
  const expectedNumbers = ['PROLOGUE', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10'];
  const expectedTitles = ['The Signal', 'Birth of the Universe', 'Void Engine', 'Intelligence Awakening', 'Seven Domains', 'Memory Vault', "Creator's Forge", 'Unwritten Future', 'The Truth', 'Creator Reveal', 'Next Connection'];
  check(JSON.stringify(ids) === JSON.stringify(expectedIds), 'Static: story.ts has 11 chapters in exact order', ids.join(','));
  check(JSON.stringify(numbers) === JSON.stringify(expectedNumbers), 'Static: chapters are PROLOGUE + 01–10', numbers.join(','));
  check(JSON.stringify(titles) === JSON.stringify(expectedTitles), 'Static: all 11 chapter titles match the 3.0 story', titles.join(' | '));
  check(
    /['"]?first-contact['"]?:\s*'prologue'/.test(story) &&
      /['"]?signal['"]?:\s*'prologue'/.test(story) &&
      /['"]?core['"]?:\s*'intelligence'/.test(story) &&
      /['"]?human['"]?:\s*'reveal'/.test(story) &&
      /['"]?next-signal['"]?:\s*'connection'/.test(story),
    'Static: legacy chapter aliases preserved (first-contact, signal, core, human, next-signal)',
  );

  const layout = fs.readFileSync(path.join(ROOT, 'src/app/layout.tsx'), 'utf8');
  const page = fs.readFileSync(path.join(ROOT, 'src/app/page.tsx'), 'utf8');
  const ogPath = path.join(ROOT, 'public/og.jpg');
  const og = fs.readFileSync(ogPath);
  check(
    og.length > 50 * 1024 && og[0] === 0xff && og[1] === 0xd8,
    'Static: 3.0 OG image regenerated as JPEG',
    `${(og.length / 1024).toFixed(0)} KB`,
  );
  check(
    /The Infinite Odyssey\. One persistent universe\. Eleven chapters\./.test(layout) &&
      !/A Living Universe/.test(layout) &&
      /The Infinite Odyssey\. An Interactive Cinematic Universe\./.test(page) &&
      !/A Living Universe/.test(page),
    'Static: metadata + no-script fallback use 3.0 copy',
  );
}
await runFlow('Static audit', async () => {
  staticAudit();
});

/* ================================================================== */
/* Summary                                                              */
/* ================================================================== */
const failed = results.filter((r) => !r.ok);
fs.writeFileSync(
  path.join(OUT, 'report.json'),
  JSON.stringify({ base: BASE, when: new Date().toISOString(), total: results.length, failed: failed.length, results }, null, 2),
);
console.log(`\nSUMMARY: ${results.length - failed.length}/${results.length} passed, ${failed.length} failed`);
for (const f of failed) console.log(' FAILED:', f.label, '—', f.detail);
await browser.close();
process.exit(failed.length ? 1 : 0);
