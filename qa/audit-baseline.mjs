// Audit screenshots of the baseline NEXUS INFINITY build.
// Usage: node qa/audit-baseline.mjs
import { chromium } from 'playwright-core';
import fs from 'node:fs';

const OUT = '/tmp/opencode/audit';
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.BASE_URL || 'http://localhost:3100';

const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: true,
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
    '--enable-webgl',
    '--autoplay-policy=no-user-gesture-required',
  ],
});

const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await context.newPage();
const errors = [];
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(`console: ${m.text()}`);
});
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('requestfailed', (r) => errors.push(`reqfailed: ${r.url()} ${r.failure()?.errorText}`));

// WebGL check
await page.goto(BASE + '/?editorial=1', { waitUntil: 'domcontentloaded' });
const webgl = await page.evaluate(() => {
  const c = document.createElement('canvas');
  const gl = c.getContext('webgl2') || c.getContext('webgl');
  if (!gl) return { ok: false };
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  return {
    ok: true,
    version: gl.getParameter(gl.VERSION),
    renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'unknown',
  };
});
console.log('WEBGL', JSON.stringify(webgl));

const chapters = [
  ['prologue', '0.0', 'prologue-boot'],
  ['prologue', '0.45', 'prologue-lines'],
  ['void', '0.15', 'void-a'],
  ['void', '0.75', 'void-b'],
  ['core', '0.35', 'core'],
  ['domains', '0.5', 'domains'],
  ['vault', '0.4', 'vault'],
  ['forge', '0.5', 'forge'],
  ['future', '0.45', 'future'],
  ['truth', '0.1', 'truth-a'],
  ['truth', '0.5', 'truth-b'],
  ['truth', '0.82', 'truth-c'],
  ['human', '0.1', 'human'],
  ['next-signal', '0.35', 'portal'],
];

for (const [chapter, p, name] of chapters) {
  const url = `${BASE}/?chapter=${chapter}&p=${p}&quality=high`;
  await page.goto('about:blank');
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(5200);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log('shot', name, 'errors:', errors.length);
}

// Editorial
await page.goto(BASE + '/?editorial=1', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
await page.screenshot({ path: `${OUT}/editorial-top.png` });
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.55));
await page.waitForTimeout(500);
await page.screenshot({ path: `${OUT}/editorial-mid.png` });

console.log('ERRORS', errors.length);
for (const e of errors.slice(0, 20)) console.log(' -', e);
await browser.close();
