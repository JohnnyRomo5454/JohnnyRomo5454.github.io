// The pictures that WhatsApp shows with the link: the first screen, composed for 1200 x 630.
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = process.argv[2] ?? new URL('../v5', import.meta.url).pathname;
const s = spawn('python3', ['-m', 'http.server', '8767', '--bind', '127.0.0.1', '-d', root], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 900));
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
for (const [l, u] of [['es', ''], ['en', 'en/']]) {
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' }); await p.goto('http://127.0.0.1:8767/' + u);
  await p.addStyleTag({ content: `header nav, header .language, header .button, header .menu, .lead, .actions .button, .handy, .still { display: none !important } header { transform: scale(1.3); transform-origin: 0 0; left: 0; top: 16px !important } .first { height: 630px; padding-top: 122px !important } .first h1 { font-size: 66px !important } .pitch { margin-top: 18px !important } .actions { margin-top: 0 !important } .actions a { font-size: 25px; text-decoration: none; font-weight: 650 !important } .machine { width: 1150px !important; margin-top: -128px !important; left: 60px !important } .tag b { font-size: 21px !important } .tag span { font-size: 17px !important } .tag { max-width: 340px !important }` });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500); await p.screenshot({ path: `${root}/preview-${l}.jpg`, type: "jpeg", quality: 88 }); await p.close();
}
await b.close(); s.kill();
