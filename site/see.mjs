// Pictures of the page, scene by scene: node see.mjs <path> <out> <width> <height> [only]
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const [path, out, w, h, only] = process.argv.slice(2);
const port = 8800 + Math.floor(Math.random() * 90);
const s = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '-d', new URL('../v4', import.meta.url).pathname], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 900));
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.DPR ?? 1), hasTouch: +w < 900, isMobile: +w < 700 });
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log(m.text()));
await p.goto(`http://127.0.0.1:${port}/${path}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
const shots = {
  first: ['.first', 'start', 0, 4200], listen: ['.listen', 'start', 0, 6500], record: ['.record', 'end', 60, 800],
  ch1: ['.chapter:nth-child(1)', 'center', 0, 1600], ch2: ['.chapter:nth-child(2)', 'center', 0, 1500], ch3: ['.chapter:nth-child(3)', 'center', 0, 1500], ch4: ['.chapter:nth-child(4)', 'center', 0, 2400], ch5: ['.chapter:nth-child(5)', 'center', 0, 1500],
  also: ['.also', 'center', 0, 700], kinds: ['.sentence', 'start', -110, 2600], rules: ['.rules', 'start', 0, 1400], rules2: ['.rules li:nth-child(4)', 'end', 90, 700], price: ['.price', 'start', 0, 1400], meter: ['.meter', 'end', 60, 700],
  start: ['.start', 'start', 0, 1300], questions: ['.questions', 'start', 0, 1300], close: ['.close', 'end', 0, 1500],
};
for (const [name, [sel, block, shift, time]] of Object.entries(shots)) {
  if (only && !only.split(',').includes(name)) continue;
  await p.evaluate(([sel, block, shift]) => { document.documentElement.style.scrollBehavior = 'auto'; document.querySelector(sel).scrollIntoView({ block, behavior: 'instant' }); scrollBy({ top: shift, behavior: 'instant' }); }, [sel, block, shift]);
  await p.waitForTimeout(time); await p.screenshot({ path: `${out}-${name}.png` });
}
console.log('height', await p.evaluate(() => document.documentElement.scrollHeight), 'overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
await b.close(); s.kill();
