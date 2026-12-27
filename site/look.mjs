// Pictures of the page: node look.mjs <path> <out> <width> <height> [scenes]
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const [path, out, w, h, only] = process.argv.slice(2), port = 8800 + Math.floor(Math.random() * 90);
const s = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '-d', new URL('../v5', import.meta.url).pathname], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 900));
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.DPR ?? 1), hasTouch: +w < 900, isMobile: +w < 700 });
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('response', (r) => r.status() >= 400 && console.log(r.status(), r.url()));
await p.goto(`http://127.0.0.1:${port}/${path}`); await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; return document.fonts.ready; });
const total = await p.evaluate(() => document.documentElement.scrollHeight);
const at = (sel, up = 0) => p.evaluate(([sel, up]) => scrollTo(0, scrollY + document.querySelector(sel).getBoundingClientRect().top - up), [sel, up]);
const reel = (part) => p.evaluate((part) => { const b = document.querySelector('.reel').getBoundingClientRect(); scrollTo(0, scrollY + b.top + part * (b.height - innerHeight)); }, part);
const scenes = { works: [() => at('.works', 200), 600], first: [() => at('body'), 5600], listen: [() => at('.listen'), 1500], c1: [() => reel(.1), 1500], c12: [() => reel(.2), 900], c2: [() => reel(.3), 1300], c3: [() => reel(.5), 1300], c4: [() => reel(.7), 2300], c5: [() => reel(.9), 1300], also: [() => at('.also', 200), 700], kinds: [() => at('.kinds', 40), 700], rules: [() => at('.rules', -10), 700], price: [() => at('.price'), 700], start: [() => at('.start'), 700], close: [() => at('.close', +h - 560), 700] };
for (const [name, [go, wait]] of Object.entries(scenes)) { if (only && !only.split(',').includes(name)) continue; await go(); await p.waitForTimeout(wait); await p.screenshot({ path: `${out}-${name}.jpg`, type: 'jpeg', quality: 90 }); }
console.log('height', total, 'overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await b.close(); s.kill();
