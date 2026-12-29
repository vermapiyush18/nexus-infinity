// NEXUS INFINITY 2.0 — extended browser QA
// Usage: node qa/qa-v2.mjs   (expects `npm run build && npx next start -p 3100` running)
import { chromium } from 'playwright-core';
import fs from 'node:fs';

const BASE = process.env.BASE_URL || 'http://localhost:3100';
const OUT = process.env.QA_OUT || '/tmp/opencode/qa-v2';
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
let currentErrors = [];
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
function check(cond, label, detail = '') {
  results.push({ ok: Boolean(cond), label, detail });
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}${detail ? ' — ' + detail : ''}`);
}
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
async function shoot(page, name) {
  await page.screenshot({ path: `${OUT}/${name}.png` });
}
const visibleName = (page) =>
  page.evaluate(() => /piyush|verma/i.test(document.body.innerText || ''));
const imgSources = (page) =>
  page.evaluate(() => [...document.querySelectorAll('img')].map((i) => i.getAttribute('src')));
const overflowX = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

/* ================================================================== */
/* A. Loading theatre: stages, real progress, entry, sound, skip       */
/* ================================================================== */
{
  const { ctx, page, errors } = await makePage();
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.nx-loader', { timeout: 5000 });
  const skipFirstFrame = await page.locator('.nx-loader-skip').isVisible();
  check(skipFirstFrame, 'Loader: Skip is available on the first frame');

  const stages = new Set();
  let midShot = false;
  let lastPct = -1;
  let monotonic = true;
  let ready = false;
  const pcts = [];
  for (let i = 0; i < 200; i++) {
    const info = await page
      .evaluate(() => {
        const el = document.querySelector('.nx-loader');
        if (!el) return null;
        return {
          stage: el.getAttribute('data-stage'),
          ready: el.getAttribute('data-ready') === 'true',
          pct: Number(el.querySelector('.nx-loader-progress')?.getAttribute('aria-valuenow') ?? 0),
          task: el.querySelector('.nx-loader-task')?.textContent || '',
          count: el.querySelector('.nx-loader-count')?.textContent || '',
        };
      })
      .catch(() => null);
    if (!info) break;
    stages.add(info.stage);
    pcts.push(info.pct);
    if (info.pct < lastPct) monotonic = false;
    lastPct = info.pct;
    if (!midShot && info.pct >= 45) {
      midShot = true;
      await shoot(page, 'loader-mid');
    }
    if (info.ready) {
      ready = true;
      await page.waitForTimeout(250);
      await shoot(page, 'loader-ready');
      break;
    }
    await page.waitForTimeout(80);
  }
  check(ready, 'Loader: reaches ready via real tasks');
  check(monotonic, 'Loader: progress is monotonic', `samples=${pcts.length}, min=${Math.min(...pcts)}, max=${Math.max(...pcts)}`);
  const stageCount = await page.locator('.nx-loader-stages .nx-stage').count();
  check(stageCount === 5, 'Loader: exactly 5 stages rendered', `count=${stageCount}`);
  check(stages.has('core') || stages.has('entry'), 'Loader: Intelligence Core / Entry stage exercised', `seen=${[...stages].join(',')}`);
  const readyInfo = await page.evaluate(() => ({
    pct: document.querySelector('.nx-loader-progress')?.getAttribute('aria-valuenow'),
    count: document.querySelector('.nx-loader-count')?.textContent,
    entry: Boolean(document.querySelector('[data-testid="loader-entry"]')),
    progressRole: document.querySelector('.nx-loader-progress')?.getAttribute('role'),
  }));
  check(readyInfo.pct === '100' && readyInfo.entry, 'Loader: 100% + entry choices', JSON.stringify(readyInfo));
  check(/13\s*\/\s*13/.test(readyInfo.count || ''), 'Loader: all real tasks counted', readyInfo.count || '');

  // Enter with sound -> loader dissolve -> experience + focus
  await page.click('text=Enter with sound');
  await page.waitForTimeout(1150);
  check((await page.locator('.nx-loader').count()) === 0, 'Entry: loader unmounts after sound entry');
  check((await page.locator('.shell, .experience-root').count()) > 0, 'Entry: immersive experience mounted');
  await page.waitForTimeout(1200);
  const afterEntry = await page.evaluate(() => ({
    canvas: document.querySelectorAll('canvas').length,
    revealed: document.querySelector('.hud')?.getAttribute('data-revealed'),
    focus: document.activeElement?.id,
    visit: localStorage.getItem('nexus-infinity:session:v2'),
    sound: document.querySelector('.control-dock')?.innerHTML.includes('Mute sound') ?? false,
  }));
  check(afterEntry.canvas === 1, 'Entry: single persistent WebGL canvas', `canvas=${afterEntry.canvas}`);
  check(afterEntry.revealed === 'false', 'Entry: reveal state false at Chapter 01');
  check(afterEntry.focus === 'main-content', 'Entry: focus moved to main content', `focus=${afterEntry.focus}`);
  check(Boolean(afterEntry.visit), 'Entry: visit session committed', afterEntry.visit || '');
  check(afterEntry.sound, 'Entry: sound enabled by explicit choice');
  await shoot(page, 'opening-after-loader');

  // Returning visit in the same context
  await page.goto('about:blank');
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.nx-loader', { timeout: 5000 });
  let returningSeen = false;
  let returningNote = '';
  for (let i = 0; i < 120; i++) {
    const info = await page.evaluate(() => {
      const el = document.querySelector('.nx-loader');
      if (!el) return null;
      return {
        cls: el.className,
        note: el.querySelector('.nx-loader-session-note')?.textContent || '',
        wait: el.querySelector('.nx-loader-wait')?.textContent || '',
        ready: el.getAttribute('data-ready') === 'true',
      };
    });
    if (!info) break;
    if (/is-returning/.test(info.cls)) returningSeen = true;
    if (/Welcome back|cached/.test(info.note + info.wait)) returningNote = info.note || info.wait;
    if (info.ready) break;
    await page.waitForTimeout(60);
  }
  check(returningSeen && returningNote.length > 0, 'Loader: returning visit reuses session/cache', returningNote.trim().slice(0, 80));
  await shoot(page, 'loader-returning');
  check(errors.length === 0, 'Loader flow: zero console/page errors', errors.slice(0, 3).join(' | '));
  await ctx.close();
}

/* ================================================================== */
/* B. Skip loading + deep links bypass                                 */
/* ================================================================== */
{
  const { ctx, page, errors } = await makePage();
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.nx-loader', { timeout: 5000 });
  await page.click('.nx-loader-skip');
  await page.waitForTimeout(250);
  check((await page.locator('.nx-loader').count()) === 0, 'Skip: exits loading theatre immediately');
  check((await page.locator('.experience-root').count()) > 0, 'Skip: immersive experience available');
  check(errors.length === 0, 'Skip: zero errors', errors.slice(0, 3).join(' | '));
  await ctx.close();

  const { ctx: c2, page: p2, errors: e2 } = await makePage();
  await p2.goto(BASE + '/?chapter=void-engine&p=0.4&quality=high', { waitUntil: 'domcontentloaded' });
  await p2.waitForTimeout(1600);
  const bypass = await p2.evaluate(() => ({
    loader: document.querySelectorAll('.nx-loader').length,
    tag: document.querySelector('.chapter-tag-num')?.textContent,
    title: document.querySelector('.chapter-tag-title')?.textContent,
  }));
  check(bypass.loader === 0, 'Deep link: loader bypassed for ?chapter=&p=');
  check(bypass.tag === '03' && /Void Engine/.test(bypass.title || ''), 'Deep link: ?chapter=void-engine lands on Ch03', JSON.stringify(bypass));
  check(e2.length === 0, 'Deep link: zero errors', e2.slice(0, 3).join(' | '));
  await c2.close();

  const { ctx: c3, page: p3 } = await makePage();
  await p3.goto(BASE + '/?chapter=4&p=0.3&quality=balanced', { waitUntil: 'domcontentloaded' });
  await p3.waitForTimeout(1500);
  const numeric = await p3.evaluate(() => ({
    loader: document.querySelectorAll('.nx-loader').length,
    tag: document.querySelector('.chapter-tag-num')?.textContent,
    title: document.querySelector('.chapter-tag-title')?.textContent,
  }));
  check(numeric.loader === 0 && numeric.tag === '04' && /Intelligence/.test(numeric.title || ''), 'Deep link: numeric ?chapter=4 maps 1-based to Ch04', JSON.stringify(numeric));
  await c3.close();
}

/* ================================================================== */
/* C. Chapter-by-chapter visual sweep + name/photo gating              */
/* ================================================================== */
const CHAPTER_SHOTS = [
  ['first-contact', 0.0, 'ch01-first-contact', false],
  ['first-contact', 0.72, 'ch01-lines', false],
  ['birth', 0.45, 'ch02-birth', false],
  ['void-engine', 0.4, 'ch03-void-engine', false],
  ['intelligence', 0.4, 'ch04-intelligence', false],
  ['domains', 0.5, 'ch05-seven-domains', false],
  ['vault', 0.45, 'ch06-memory-vault', false],
  ['forge', 0.45, 'ch07-creators-forge', false],
  ['future', 0.45, 'ch08-unwritten-future', false],
  ['reveal', 0.25, 'ch09-reveal-a-preline', false],
  ['reveal', 0.52, 'ch09-reveal-b-confirmed', false],
  ['reveal', 0.68, 'ch09-reveal-c-name', true],
  ['reveal', 0.9, 'ch09-reveal-d-profile', true],
  ['connection', 0.35, 'ch10-next-connection', true],
];
for (const [chapter, p, name, nameAllowed] of CHAPTER_SHOTS) {
  const { ctx, page, errors } = await makePage();
  const requests = [];
  page.on('request', (r) => requests.push(r.url()));
  await page.goto(`${BASE}/?chapter=${chapter}&p=${p}&quality=high&skipLoader=1`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(4200);
  const info = await page.evaluate(() => ({
    loader: document.querySelectorAll('.nx-loader').length,
    name: /piyush|verma/i.test(document.body.innerText || ''),
    imgs: [...document.querySelectorAll('img')].map((i) => i.getAttribute('src')),
    tag: document.querySelector('.chapter-tag-num')?.textContent,
    canvas: document.querySelectorAll('canvas').length,
    hOverflow: document.documentElement.scrollWidth - window.innerWidth,
  }));
  await shoot(page, name);
  const photoReqs = [...new Set(requests.filter((u) => /\/images\/piyush\//.test(u)).map((u) => u.split('/').pop()))];
  if (name.includes('reveal-a') || name.includes('reveal-b')) {
    check(info.name === false && info.imgs.length === 0, `${name}: no name/photo in visible DOM`, `name=${info.name} imgs=${info.imgs.length}`);
  } else if (nameAllowed) {
    check(info.name === true, `${name}: identity revealed`, `imgs=${info.imgs.join(',')}`);
  } else {
    check(info.name === false && info.imgs.length === 0, `${name}: identity withheld`, `name=${info.name} imgs=${info.imgs.join(',')}`);
    check(photoReqs.length === 0, `${name}: no portrait network requests`, photoReqs.join(','));
  }
  if (name.includes('reveal-d') || name.includes('connection')) {
    check(
      info.imgs.length > 0 && info.imgs.every((s) => s === '/images/piyush/avatar-square.webp'),
      `${name}: only selected photograph rendered`,
      info.imgs.join(','),
    );
    check(photoReqs.length <= 1 || photoReqs.every((s) => s === 'avatar-square.webp'), `${name}: only selected portrait requested`, photoReqs.join(','));
  }
  check(info.loader === 0 && info.canvas === 1, `${name}: single canvas, no loader`, `canvas=${info.canvas}`);
  check(info.hOverflow <= 1, `${name}: no horizontal overflow`, `overflow=${info.hOverflow}`);
  check(errors.length === 0, `${name}: zero errors`, errors.slice(0, 3).join(' | '));
  await ctx.close();
}

/* ================================================================== */
/* D. Domain worldlets from the hub + persistent canvas identity       */
/* ================================================================== */
{
  const { ctx, page, errors } = await makePage();
  await page.goto(BASE + '/?chapter=domains&p=0.5&quality=high&skipLoader=1', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3500);
  await page.evaluate(() => { window.__canvas = document.querySelector('canvas'); });
  await page.click('.domain-card >> nth=0');
  await page.waitForTimeout(4200);
  const dom = await page.evaluate(() => ({
    dossier: Boolean(document.querySelector('.dossier')),
    dossierTitle: document.querySelector('.dossier .display')?.textContent,
    canvasSame: window.__canvas === document.querySelector('canvas'),
    canvasCount: document.querySelectorAll('canvas').length,
  }));
  await shoot(page, 'domain-intelligence');
  check(dom.dossier && /Intelligence/i.test(dom.dossierTitle || ''), 'Domain: dossier opens over hub', JSON.stringify(dom));
  check(dom.canvasSame && dom.canvasCount === 1, 'Domain: same single canvas survives worldlet flight');

  // switch domain via dossier switcher
  const dots = page.locator('.dossier-dot');
  if ((await dots.count()) > 1) {
    await dots.nth(1).click();
    await page.waitForTimeout(3800);
    await shoot(page, 'domain-data');
    check((await page.locator('.dossier').count()) === 1, 'Domain: switcher moves to another worldlet');
  }
  // exit domain
  const exitBtn = page.locator('.dossier-foot .btn-ghost').first();
  await exitBtn.click();
  await page.waitForTimeout(1800);
  check((await page.locator('.dossier').count()) === 0, 'Domain: dossier closes / returns to hub');

  // Persistent canvas across chapter navigation via the rail
  await page.locator('.rail-item').nth(5).click();
  await page.waitForTimeout(3200);
  const afterRail = await page.evaluate(() => ({
    canvasSame: window.__canvas === document.querySelector('canvas'),
    tag: document.querySelector('.chapter-tag-num')?.textContent,
    title: document.querySelector('.chapter-tag-title')?.textContent,
  }));
  await shoot(page, 'rail-vault-from-domains');
  check(afterRail.canvasSame && afterRail.tag === '06', 'Persistent canvas: rail jump to Ch06 keeps identical canvas', JSON.stringify(afterRail));
  check(errors.length === 0, 'Domain flow: zero errors', errors.slice(0, 4).join(' | '));
  await ctx.close();
}

/* ================================================================== */
/* E. Reveal continue, locked contact gating, persistence of reveal    */
/* ================================================================== */
{
  const { ctx, page, errors } = await makePage();
  await page.goto(BASE + '/?chapter=future&p=0.45&quality=high&skipLoader=1', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2600);
  const locked = await page.evaluate(() => {
    const items = [...document.querySelectorAll('.rail-item')];
    const last = items[items.length - 1];
    return { count: items.length, lastDisabled: last?.disabled ?? null, lastLabel: last?.getAttribute('aria-label') };
  });
  check(locked.count === 10 && locked.lastDisabled === true && /locked/i.test(locked.lastLabel || ''), 'Gating: Chapter 10 rail item locked before reveal', JSON.stringify(locked));
  // clicking locked does nothing
  await page.locator('.rail-item').last().click({ force: true }).catch(() => {});
  await page.waitForTimeout(500);
  check((await page.locator('.chapter-tag-num').textContent()) === '08', 'Gating: locked Ch10 cannot be opened');
  await page.keyboard.press('Escape');
  await ctx.close();

  const { ctx: c2, page: p2, errors: e2 } = await makePage();
  await p2.goto(BASE + '/?chapter=reveal&p=0.9&quality=high&skipLoader=1', { waitUntil: 'domcontentloaded' });
  await p2.waitForTimeout(3600);
  const cta = p2.locator('.reveal-profile-continue');
  check((await cta.count()) === 1 && (await cta.isVisible()), 'Reveal: profile layer CTA present at p=0.90');
  await cta.click();
  await p2.waitForTimeout(2800);
  const after = await p2.evaluate(() => ({
    tag: document.querySelector('.chapter-tag-num')?.textContent,
    title: document.querySelector('.chapter-tag-title')?.textContent,
    contact: Boolean(document.querySelector('.portal-copy, .portal-scroll, .contact-composer')),
    revealed: document.querySelector('.hud')?.getAttribute('data-revealed'),
    lastRailDisabled: [...document.querySelectorAll('.rail-item')].pop()?.disabled,
  }));
  await shoot(p2, 'ch10-after-reveal-cta');
  check(after.tag === '10' && /Next Connection/.test(after.title || ''), 'Reveal CTA: moves to Chapter 10 Next Connection', JSON.stringify(after));
  check(after.revealed === 'true' && after.lastRailDisabled === false, 'Reveal: HUD + Ch10 unlock after nameStart');
  check(e2.length === 0, 'Reveal flow: zero errors', e2.slice(0, 4).join(' | '));
  await c2.close();
}

/* ================================================================== */
/* F. Mobile viewport                                                  */
/* ================================================================== */
{
  const mobile = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true };
  // Loader on mobile
  {
    const { ctx, page, errors } = await makePage(mobile);
    await page.goto(BASE + '/?quality=balanced', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.nx-loader', { timeout: 5000 });
    for (let i = 0; i < 160; i++) {
      if ((await page.locator('.nx-loader').getAttribute('data-ready')) === 'true') break;
      await page.waitForTimeout(100);
    }
    await page.waitForTimeout(300);
    await shoot(page, 'mobile-loader-ready');
    const mob = await page.evaluate(() => ({
      skip: Boolean(document.querySelector('.nx-loader-skip')),
      entry: Boolean(document.querySelector('[data-testid="loader-entry"]')),
      hOverflow: document.documentElement.scrollWidth - window.innerWidth,
    }));
    check(mob.skip && mob.entry && mob.hOverflow <= 1, 'Mobile loader: skip + entry visible, no overflow', JSON.stringify(mob));
    check(errors.length === 0, 'Mobile loader: zero errors', errors.slice(0, 3).join(' | '));
    await ctx.close();
  }
  const mobileShots = [
    ['first-contact', 0.0, 'mobile-ch01'],
    ['birth', 0.45, 'mobile-ch02'],
    ['void-engine', 0.4, 'mobile-ch03'],
    ['intelligence', 0.4, 'mobile-ch04'],
    ['domains', 0.5, 'mobile-ch05'],
    ['vault', 0.45, 'mobile-ch06'],
    ['forge', 0.45, 'mobile-ch07'],
    ['future', 0.45, 'mobile-ch08'],
    ['reveal', 0.68, 'mobile-ch09-name'],
    ['reveal', 0.9, 'mobile-ch09-profile'],
    ['connection', 0.35, 'mobile-ch10'],
  ];
  for (const [chapter, p, name] of mobileShots) {
    const { ctx, page, errors } = await makePage(mobile);
    await page.goto(`${BASE}/?chapter=${chapter}&p=${p}&quality=balanced&skipLoader=1`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3600);
    const info = await page.evaluate(() => ({
      hOverflow: document.documentElement.scrollWidth - window.innerWidth,
      tag: document.querySelector('.chapter-tag-num')?.textContent,
    }));
    await shoot(page, name);
    check(info.hOverflow <= 1, `${name}: no horizontal overflow`, `overflow=${info.hOverflow}`);
    check(errors.length === 0, `${name}: zero errors`, errors.slice(0, 2).join(' | '));
    await ctx.close();
  }
}

/* ================================================================== */
/* G. Editorial edition, reduced motion, WebGL fallback, 404           */
/* ================================================================== */
{
  const { ctx, page, errors } = await makePage();
  await page.goto(BASE + '/?editorial=1', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.editorial', { timeout: 5000 });
  await page.waitForTimeout(700);
  await shoot(page, 'editorial-desktop-top');
  const ed = await page.evaluate(() => ({
    loader: document.querySelectorAll('.nx-loader').length,
    canvas: document.querySelectorAll('canvas').length,
    text: document.body.innerText,
    hOverflow: document.documentElement.scrollWidth - window.innerWidth,
  }));
  check(ed.loader === 0 && ed.canvas === 0, 'Editorial: no loader, no WebGL canvas');
  check(/CHAPTER 09 — CREATOR REVEAL/.test(ed.text), 'Editorial: Ch09 Creator Reveal language present');
  check(!/CHAPTER 07 — THE TRUTH|Chapter 07\./.test(ed.text), 'Editorial: no stale Chapter 07 reveal copy');
  check(/PIYUSH VERMA/.test(ed.text) && /avatar-square\.webp/.test(await page.content()), 'Editorial: editorial is revealed (name + selected photo path)');
  check(ed.hOverflow <= 1, 'Editorial: no horizontal overflow', `overflow=${ed.hOverflow}`);
  await page.evaluate(() => document.getElementById('creator')?.scrollIntoView());
  await page.waitForTimeout(400);
  await shoot(page, 'editorial-desktop-creator');
  await page.evaluate(() => document.getElementById('work')?.scrollIntoView());
  await page.waitForTimeout(400);
  await shoot(page, 'editorial-desktop-work');
  check(errors.length === 0, 'Editorial: zero errors', errors.slice(0, 3).join(' | '));
  await ctx.close();

  // Editorial mobile
  {
    const { ctx: mc, page: mp, errors: me } = await makePage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
    await mp.goto(BASE + '/?editorial=1', { waitUntil: 'domcontentloaded' });
    await mp.waitForSelector('.editorial', { timeout: 5000 });
    await mp.waitForTimeout(700);
    const ov = await overflowX(mp);
    await shoot(mp, 'editorial-mobile-top');
    check(ov <= 1, 'Editorial mobile: no horizontal overflow', `overflow=${ov}`);
    check(me.length === 0, 'Editorial mobile: zero errors', me.slice(0, 3).join(' | '));
    await mc.close();
  }

  // Reduced motion
  {
    const { ctx: rc, page: rp, errors: re } = await makePage({ reducedMotion: 'reduce' });
    await rp.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    let loaderSeen = false;
    for (let i = 0; i < 30; i++) {
      if ((await rp.locator('.nx-loader').count()) > 0) loaderSeen = true;
      if ((await rp.locator('.editorial').count()) > 0) break;
      await rp.waitForTimeout(100);
    }
    const rm = await rp.evaluate(() => ({
      editorial: Boolean(document.querySelector('.editorial')),
      canvas: document.querySelectorAll('canvas').length,
      note: document.querySelector('.fairness-note, .ed-note, .edition-note')?.textContent || document.body.innerText.slice(0, 700),
    }));
    await shoot(rp, 'reduced-motion-editorial');
    check(rm.editorial && !loaderSeen, 'Reduced motion: loader skipped, editorial edition shown directly');
    check(rm.canvas === 0, 'Reduced motion: no WebGL canvas mounted');
    check(re.length === 0, 'Reduced motion: zero errors', re.slice(0, 3).join(' | '));
    await rc.close();
  }

  // WebGL off
  {
    const { ctx: wc, page: wp, errors: we } = await makePage();
    await wp.goto(BASE + '/?webgl=off', { waitUntil: 'domcontentloaded' });
    await wp.waitForSelector('.editorial', { timeout: 6000 });
    const w = await wp.evaluate(() => ({
      editorial: Boolean(document.querySelector('.editorial')),
      loader: document.querySelectorAll('.nx-loader').length,
      text: document.body.innerText,
    }));
    await shoot(wp, 'webgl-off-editorial');
    check(w.editorial && w.loader === 0 && /WebGL is unavailable/i.test(w.text), 'WebGL fallback: editorial edition explains WebGL unavailable');
    check(we.length === 0, 'WebGL fallback: zero errors', we.slice(0, 3).join(' | '));
    await wc.close();
  }

  // 404
  {
    const { ctx: nc, page: np, errors: ne } = await makePage();
    const resp = await np.goto(BASE + '/this-route-does-not-exist', { waitUntil: 'domcontentloaded' });
    await np.waitForTimeout(700);
    await shoot(np, 'not-found');
    const nf = await np.evaluate(() => ({
      text: document.body.innerText,
      svg: document.querySelectorAll('svg').length,
      link: document.querySelector('a[href="/"]')?.textContent,
    }));
    check(resp?.status() === 404, '404: correct HTTP status', `status=${resp?.status()}`);
    check(/Return to First Contact/i.test(nf.text) && /First Contact/i.test(nf.link || ''), '404: new copy + return link', JSON.stringify(nf.link));
    const realNe = ne.filter((e) => !/Failed to load resource: the server responded with a status of 404/.test(e));
    check(realNe.length === 0, '404: no unexpected console errors', realNe.slice(0, 3).join(' | '));
    await nc.close();
  }
}

/* ================================================================== */
/* H. Error state: authored models unavailable → degraded loader       */
/* ================================================================== */
{
  const { ctx, page } = await makePage();
  await page.route('**/models/*.glb', (route) => route.abort());
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.nx-loader', { timeout: 5000 });
  let degraded = false;
  for (let i = 0; i < 220; i++) {
    degraded = (await page.locator('.nx-loader-warning').count()) > 0;
    if (degraded) break;
    await page.waitForTimeout(100);
  }
  await page.waitForTimeout(300);
  await shoot(page, 'loader-degraded');
  const warn = await page.evaluate(() => ({
    warning: document.querySelector('.nx-loader-warning')?.textContent?.slice(0, 240) || '',
    retry: Boolean([...document.querySelectorAll('button')].find((b) => /Retry loading/.test(b.textContent || ''))),
    calm: Boolean([...document.querySelectorAll('button')].find((b) => /Open calm edition/.test(b.textContent || ''))),
    entry: Boolean(document.querySelector('[data-testid="loader-entry"]')),
  }));
  check(degraded && warn.entry, 'Degraded loader: failures surfaced without dead end', warn.warning.replace(/\s+/g, ' ').slice(0, 140));
  check(warn.retry && warn.calm, 'Degraded loader: Retry + calm edition escape hatch available');
  await page.click('text=Open calm edition');
  await page.waitForTimeout(500);
  check((await page.locator('.editorial').count()) === 1, 'Degraded loader: calm editorial opens');
  await ctx.close();
}

/* ================================================================== */
/* Summary                                                             */
/* ================================================================== */
const failed = results.filter((r) => !r.ok);
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify({ base: BASE, when: new Date().toISOString(), total: results.length, failed: failed.length, results }, null, 2));
console.log(`\nSUMMARY: ${results.length - failed.length}/${results.length} passed, ${failed.length} failed`);
for (const f of failed) console.log(' FAILED:', f.label, '—', f.detail);
await browser.close();
process.exit(failed.length ? 1 : 0);
