import { createServer } from "node:http"; import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs"; import { extname, join } from "node:path"; import { devices, firefox, webkit } from "playwright";
const T = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2" };
const s = createServer((q, r) => { let f = join(process.cwd(), new URL(q.url, "http://h").pathname); if (existsSync(f) && statSync(f).isDirectory()) f = join(f, "index.html"); if (!existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { "content-type": T[extname(f)] ?? "application/octet-stream" }).end(readFileSync(f)); });
await new Promise((ok) => s.listen(0, "127.0.0.1", ok)); const base = `http://127.0.0.1:${s.address().port}/`; mkdirSync("shots");
const { defaultBrowserType: _, ...iphone } = devices["iPhone 15"], { defaultBrowserType: __, ...ipad } = devices["iPad Mini"];
for (const [name, engine, options, path] of [["iphone", webkit, iphone, "ioni/"], ["mac", webkit, { viewport: { width: 1440, height: 860 } }, "ioni/"], ["ipad", webkit, ipad, "ioni/en/"], ["firefox", firefox, { viewport: { width: 1440, height: 860 } }, "ioni/en/"]]) {
  const b = await engine.launch(), p = await (await b.newContext(options)).newPage(); await p.goto(base + path); await p.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; }); await p.waitForTimeout(6000);
  await p.screenshot({ path: `shots/${name}-00.jpg`, type: "jpeg", quality: 78, scale: "css" }); let n = 1;
  const go = async (sel, i = 0, block = "center", wait = 1900) => { await p.locator(sel).nth(i).evaluate((e, block) => e.scrollIntoView({ block, behavior: "instant" }), block); await p.waitForTimeout(wait); await p.screenshot({ path: `shots/${name}-${String(n++).padStart(2, "0")}.jpg`, type: "jpeg", quality: 78, scale: "css" }); };
  const reel = async (part) => { await p.evaluate((part) => { const b = document.querySelector(".reel").getBoundingClientRect(); scrollTo(0, scrollY + b.top + part * (b.height - innerHeight)); }, part); await p.waitForTimeout(1500); await p.screenshot({ path: `shots/${name}-${String(n++).padStart(2, "0")}.jpg`, type: "jpeg", quality: 78, scale: "css" }); };
  await go(".works"); await go(".listen", 0, "start"); for (const at of [.1, .2, .3, .5, .7, .9]) await reel(at); await go(".kinds"); await go(".rules"); await go(".price"); await go(".start"); await go(".questions"); await go(".close", 0, "end");
  await b.close();
}
s.close();
