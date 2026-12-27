// The whole page in Chrome: what it does by itself, what it does when touched, and whether all can read it.
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const s = spawn('python3', ['-m', 'http.server', '8792', '--bind', '127.0.0.1', '-d', new URL('../v4', import.meta.url).pathname], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 900));
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }), u = 'http://127.0.0.1:8792/';
const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
for (const [path, w, h] of [['', 1440, 860], ['en/', 390, 780], ['', 820, 1180], ['en/', 1100, 760]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 900 }); const bad = [];
  p.on('pageerror', (e) => bad.push('ERR ' + e.message)); p.on('response', (r) => r.status() >= 400 && bad.push(r.status() + ' ' + r.url().slice(22)));
  await p.goto(u + path); await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  // by itself: the machine, and the three calls
  await p.waitForTimeout(6200); const tags = await p.evaluate(() => [...document.querySelectorAll('.tag.here')].map((e) => e.dataset.n).join());
  await p.locator('.lines').first().evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const t = Date.now(); await p.waitForFunction(() => document.querySelector('#tab-2').ariaSelected === 'true', null, { timeout: 60000 }); const second = (Date.now() - t) / 1000;
  const height = await p.evaluate(() => document.documentElement.scrollHeight);
  console.log(w, path || 'es', '| machine:', tags, '| 2nd call after', second.toFixed(1), 's');
  // touched
  let hidden = 0; for (let i = 0; i < 3; i++) { await p.locator('.listen [role=tab]').nth(i).click(); const d = p.locator('.call').nth(i).locator('button.datum'); for (let k = 0; k < await d.count(); k++) { await d.nth(k).click(); const ok = await p.waitForFunction(() => { const m = document.querySelector('.call:not([hidden]) mark.on'); if (!m || getComputedStyle(m).visibility !== 'visible') return false; const r = m.getBoundingClientRect(); return r.top > 76 && r.bottom < innerHeight; }, null, { timeout: 4000 }).then(() => 1, () => 0); if (!ok) { hidden++; console.log('   hidden', i, k); } } }
  console.log('   details out of sight', hidden, '| height same', height === await p.evaluate(() => document.documentElement.scrollHeight));
  let wrong = 0; for (const [btn, panel, n] of [['.sentence button', '.flow', 8], ['.asks button', '.answers > div', 7]]) for (let i = 0; i < n; i++) { await p.locator(btn).nth(i).click(); if (await p.locator(panel + ':visible').count() !== 1 || !(await p.locator(panel).nth(i).isVisible())) wrong++; const o = await p.locator(panel).nth(i).evaluate((e) => Math.max(e.scrollWidth - e.clientWidth, 0)); if (o > 1) console.log('   overflow', panel, i, o); }
  console.log('   choosers wrong', wrong, '| overflow-x', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  const reel = []; for (let i = 0; i < 5; i++) { await p.locator('.chapter').nth(i).evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(500); reel.push(await p.evaluate(() => [document.querySelector('.glass').dataset.at, getComputedStyle(document.querySelector('.phone')).getPropertyValue('--yaw')].join(':'))); }
  console.log('   telephone', reel.join(' '));
  await p.addScriptTag({ path: axe }); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400);
  const r = await p.evaluate(() => axe.run({ resultTypes: ['violations'] })); console.log('   axe', r.violations.map((v) => v.id + ' (' + v.nodes.length + '): ' + v.nodes.slice(0, 3).map((n) => n.target + (n.any?.[0]?.data?.contrastRatio ? ' ' + n.any[0].data.contrastRatio + ' ' + n.any[0].data.fgColor + '/' + n.any[0].data.bgColor : '')).join(' ; ')).join(' | ') || '0');
  console.log('   problems', [...new Set(bad)].slice(0, 5).join(' · ') || 'none'); await p.close();
}
{ const p = await b.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }); await p.goto(u); await p.waitForTimeout(500);
  console.log('reduced: lines in sight', await p.locator('.call').first().locator('.lines li:visible').count(), '| waiting', await p.locator('.wait, .unseen').count(), '| animations', await p.evaluate(() => document.getAnimations().length)); await p.close(); }
{ const c = await b.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 900 } }), p = await c.newPage(); await p.goto(u); await p.waitForTimeout(500);
  console.log('no scripts: calls', await p.locator('.call:visible').count(), '| companies', await p.locator('.flow:visible').count(), '| answers', await p.locator('.answers > div:visible').count()); await p.screenshot({ path: '/tmp/no-scripts.png', fullPage: true }); }
await b.close(); s.kill();
