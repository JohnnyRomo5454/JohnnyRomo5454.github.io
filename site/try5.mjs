// Whether all can read it (axe), with less movement and without scripts; and how long the page is.
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const s = spawn('python3', ['-m', 'http.server', '8792', '--bind', '127.0.0.1', '-d', new URL('../v5', import.meta.url).pathname], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 900));
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }), u = 'http://127.0.0.1:8792/', axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
for (const [path, w, h] of [['', 1901, 895], ['en/', 390, 780], ['', 820, 1180], ['en/', 1100, 760]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto(u + path); await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  await p.addScriptTag({ path: axe }); const out = [];
  for (const sel of ['body', '.calls', '.reel', '.types', '.packs', '.answers']) { await p.locator(sel).first().evaluate((e) => e.scrollIntoView({ block: 'start', behavior: 'instant' })); await p.waitForTimeout(1300); const r = await p.evaluate(() => axe.run({ resultTypes: ['violations'] })); for (const v of r.violations) out.push(v.id + ': ' + v.nodes.slice(0, 3).map((n) => n.target + ' ' + (n.any?.[0]?.data?.contrastRatio ?? '')).join(' ; ')); }
  console.log(w, path, 'axe', [...new Set(out)].join(' | ') || 0); await p.close();
}
{ const p = await b.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }); await p.goto(u); await p.waitForTimeout(500); console.log('reduced: animations', await p.evaluate(() => document.getAnimations().length), 'unseen', await p.locator('.unseen').count()); await p.close(); }
{ const c = await b.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 900 } }), p = await c.newPage(); await p.goto(u); await p.waitForTimeout(500); console.log('no scripts', await p.locator('.call:visible').count(), await p.locator('.flow:visible').count(), await p.locator('.chapter:visible').count(), await p.locator('.answers > div:visible').count()); await p.screenshot({ path: '/tmp/v/nojs.jpg', type: 'jpeg', fullPage: true }); }
await b.close(); s.kill();
