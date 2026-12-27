// Do the pieces of the first screen touch each other? At many widths.
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const s = spawn('python3', ['-m', 'http.server', '8791', '--bind', '127.0.0.1', '-d', new URL('../v5', import.meta.url).pathname], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 900));
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
for (const path of ['', 'en/']) for (const w of (process.argv[2] ?? '360,390,430,600,699,700,768,820,1024,1100,1200,1280,1366,1440,1536,1680,1920,2560').split(',').map((s) => s.split('x').map(Number))) {
  const p = await b.newPage({ viewport: { width: w[0], height: w[1] ?? 860 }, reducedMotion: 'reduce' });
  await p.goto('http://127.0.0.1:8791/' + path); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250);
  const out = await p.evaluate(() => {
    const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top + scrollY, b: r.bottom + scrollY }; };
    const words = [...document.querySelectorAll('.first h1 span, .lead, .actions a')].map((e) => { const q = document.createRange(); q.selectNodeContents(e); const list = [...q.getClientRects()].map((r) => ({ l: r.left, r: r.right, t: r.top + scrollY + r.height * .12, b: r.bottom + scrollY - r.height * .12 })); return [e.className || e.tagName, list]; });
    const things = [...document.querySelectorAll('.tag, .tile')].filter((e) => e.offsetWidth).map((e) => [e.className.split(' ')[0] + ':' + e.dataset.n, box(e)]);
    const hits = [];
    for (const [n, list] of words) for (const a of list) for (const [m, c] of things) { const x = Math.min(a.r, c.r) - Math.max(a.l, c.l), y = Math.min(a.b, c.b) - Math.max(a.t, c.t); if (x > 3 && y > 3) hits.push(`${n}×${m} ${Math.round(x)}x${Math.round(y)}`); }
    for (const [m, c] of things) if (m.startsWith('tag') && (c.l < 6 || c.r > innerWidth - 6)) hits.push(`${m} out ${Math.round(c.l)}..${Math.round(c.r)}`);
    return { hits: [...new Set(hits)], h: Math.round(box(document.querySelector('.first')).b), over: document.documentElement.scrollWidth - innerWidth };
  });
  console.log(path || 'es', w.join('x'), JSON.stringify(out)); await p.close();
}
await b.close(); s.kill();
