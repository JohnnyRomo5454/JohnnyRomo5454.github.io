// One piece of the page, whole: node one.mjs <path> <selector> <out> <width> <height> [wait] [script]
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const [path, sel, out, w, h, wait = 1500, script] = process.argv.slice(2); const port = 8900 + Math.floor(Math.random() * 90);
const s = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '-d', new URL('../v4', import.meta.url).pathname], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 800));
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.DPR ?? 1), hasTouch: +w < 900, isMobile: +w < 700 });
p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto(`http://127.0.0.1:${port}/${path}`); await p.evaluate(() => document.fonts.ready);
await p.evaluate((s) => { document.documentElement.style.scrollBehavior = 'auto'; document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }); }, sel);
if (script) console.log(JSON.stringify(await p.evaluate(script)));
await p.waitForTimeout(+wait); await p.locator(sel).first().screenshot({ path: out }); await b.close(); s.kill();
