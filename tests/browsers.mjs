// The page and its demos in the engines of Safari and Firefox, on a phone and on a computer.
// `npm install --no-save playwright && npx playwright install webkit firefox && node tests/browsers.mjs`
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { chromium, devices, firefox, webkit } from "playwright";

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".mp4": "video/mp4", ".woff2": "font/woff2", ".wasm": "application/wasm", ".json": "application/json", ".xml": "application/xml", ".txt": "text/plain" };
const server = createServer((request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, "http://here").pathname)).replace(/^(\.\.[/\\])+/, "");
  let file = join(process.cwd(), path);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file)) return response.writeHead(404).end();
  const body = readFileSync(file), size = body.length;
  const head = { "content-type": TYPES[extname(file)] ?? "application/octet-stream", "accept-ranges": "bytes" };
  // Safari only plays a video that can be asked for in parts.
  const part = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range ?? "");
  if (!part) return response.writeHead(200, { ...head, "content-length": size }).end(body);
  const from = part[1] ? Number(part[1]) : size - Number(part[2]), to = part[1] && part[2] ? Math.min(Number(part[2]), size - 1) : size - 1;
  response.writeHead(206, { ...head, "content-range": `bytes ${from}-${to}/${size}`, "content-length": to - from + 1 }).end(body.subarray(from, to + 1));
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${server.address().port}/`;

const wanted = (process.env.BROWSERS ?? "webkit,firefox").split(",");
const phone = (name) => { const { defaultBrowserType: _, ...rest } = devices[name]; return rest; };
const screens = {
  webkit: [["iPhone", phone("iPhone 15")], ["iPad", phone("iPad Mini")], ["Mac", { viewport: { width: 1440, height: 900 } }]],
  firefox: [["computer", { viewport: { width: 1440, height: 900 } }], ["narrow window", { viewport: { width: 390, height: 844 } }]],
  chromium: [["Android", phone("Pixel 7")], ["computer", { viewport: { width: 1440, height: 900 } }]],
};

const failed = [];
let done = 0;
const check = (ok, what) => { done++; if (!ok) { failed.push(what); console.log("  ✘", what); } };

/** A whole job in the operations center, with the fingers or with the mouse. */
async function operations(page, where) {
  const side = page.locator(".sides button"), onePlace = await side.first().isVisible();
  if (onePlace) await side.nth(1).click();
  for (let n = 0; n < 3; n++) {
    await page.locator(".ideas button").first().click();
    await page.waitForFunction((n) => document.querySelectorAll(".phone .bubble").length >= n, (n + 1) * 2, { timeout: 20_000 });
  }
  if (onePlace) await side.first().click();
  const decision = page.locator(".decision");
  await decision.waitFor({ timeout: 20_000 });
  check(/\$1,680/.test(await decision.innerText()), `${where}: the decision has its amount`);
  await decision.locator(".btn.main").click();
  await page.waitForFunction(() => /\$1,680/.test(document.querySelector(".phone")?.textContent ?? ""), null, { timeout: 20_000 });
  if (onePlace) {
    // The quote arrived while the phone was out of sight: it has to be there without looking for it.
    await side.nth(1).click();
    await page.waitForTimeout(500);
    const seen = await page.evaluate(() => {
      const [room, button] = [".phone .thread", ".phone .card .btn.main"].map((one) => document.querySelector(one).getBoundingClientRect());
      return button.height > 0 && button.top >= room.top && button.bottom <= room.bottom;
    });
    check(seen, `${where}: the quote is in sight when the customer comes back`);
  }
  await page.reload();
  await page.waitForFunction(() => /\$1,680/.test(document.querySelector(".phone")?.textContent ?? ""), null, { timeout: 20_000 });
  check(true, `${where}: a reload loses nothing`);
}

/** The page of IONI: the calls open, each detail shows where it was said, and what can be chosen is chosen. */
async function ioni(page, where) {
  const [tabs, calls] = [page.locator(".listen [role=tab]"), page.locator(".call")];
  const isOpen = await page.waitForFunction(() => !document.querySelector(".door"), null, { timeout: 9_000 }).then(() => true, () => false);
  check(isOpen, `${where}: the door does not open`);
  for (let n = 0; n < 3; n++) {
    await tabs.nth(n).click();
    check((await calls.nth(n).isVisible()) && (await page.locator(".call:visible").count()) === 1, `${where}: call ${n + 1} does not open alone`);
    const data = calls.nth(n).locator("button.datum");
    for (let at = 0; at < (await data.count()); at++) {
      await data.nth(at).click();
      // It comes into sight moving, and each engine takes its time.
      const isSeen = await page
        .waitForFunction(() => {
          const mark = document.querySelector(".call:not([hidden]) mark.on"), box = mark?.getBoundingClientRect();
          return mark && getComputedStyle(mark).visibility === "visible" && box.top >= 0 && box.bottom <= innerHeight;
        }, null, { timeout: 4_000 })
        .then(() => true, () => false);
      check(isSeen, `${where}: call ${n + 1}, detail ${at + 1}: where it was said is out of sight`);
    }
  }
  await tabs.nth(2).focus();
  await page.keyboard.press("ArrowRight");
  check(await calls.first().isVisible(), `${where}: the calls do not move with the keyboard`);
  check((await calls.first().locator(".lines li:visible").count()) === 9, `${where}: the whole call cannot be read`);

  // The telephone shows what the words beside it say.
  await page.locator(".reel").evaluate((reel) => reel.scrollIntoView({ block: "center", behavior: "instant" }));
  // It goes on by itself, and only after there was time to read.
  const moves = (time) => page.waitForFunction(() => document.querySelector(".glass").dataset.at === "1", null, { timeout: time }).then(() => true, () => false);
  check(!(await moves(5_000)), `${where}: the telephone does not give time to read`);
  check(await moves(9_000), `${where}: the telephone does not go on by itself`);
  await page.waitForSelector("canvas.body", { timeout: 15_000 }).catch(() => {});
  for (let n = 4; n >= 0; n--) {
    await page.locator(".dock button").nth(n).click();
    const isShown = await page
      .waitForFunction((n) => {
        const now = document.querySelectorAll(".chapter.now"), out = [...document.querySelectorAll(".flying")].filter((piece) => Number(piece.style.opacity) > 0.95);
        return document.querySelector(".glass").dataset.at === String(n) && now.length === 1 && now[0] === document.querySelectorAll(".chapter")[n] && out.length >= 2 && out.every((piece) => piece.dataset.c === String(n));
      }, n, { timeout: 8_000 })
      .then(() => true, () => false);
    check(isShown, `${where}: the telephone does not show part ${n + 1}, with what goes around it`);
  }
  check((await page.locator("canvas.body").count()) === 1, `${where}: the telephone does not turn`);

  // A company and a question open when they are chosen.
  for (const [button, panel] of [[".types button", ".flow:visible"], [".asks button", ".answers > div:visible"]]) {
    const chosen = page.locator(button).nth(4);
    await chosen.click();
    check((await page.locator(panel).count()) === 1 && (await chosen.getAttribute("aria-expanded")) === "true", `${where}: ${button} does not open alone`);
  }
  await page.reload();
  check(await page.locator(".door").isVisible(), `${where}: the door is not there after a reload`);
  await page.waitForFunction(() => !document.querySelector(".door"), null, { timeout: 9_000 }).catch(() => {});
  await page.locator(".language a").click();
  await page.locator("h1").waitFor();
  check(!(await page.locator(".door").isVisible()), `${where}: the door comes back when only the language changes`);
  await page.locator("#minutes").fill("500");
  check((await page.locator(".total dd").textContent()) === "US$112", `${where}: the calculator does not add up`);
}

const places = [
  ["the page", "#en"], ["the page in Spanish", "#es"], ["operations", "operations/#en", operations], ["operations in Spanish", "operations/#es/agents"],
  ["agents", "agents/#en"], ["ask", "ask/#en"], ["crew", "crew/#en"],
  ["IONI", "ioni/en/", ioni], ["IONI in Spanish", "ioni/", ioni],
];
for (const name of wanted) {
  const browser = await { chromium, firefox, webkit }[name].launch();
  console.log(name, browser.version());
  for (const [screen, options] of screens[name]) for (const [what, address, story] of places) {
    const where = `${name}, ${screen}, ${what}`;
    const context = await browser.newContext(options), page = await context.newPage(), problems = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("response", (answer) => { if (answer.status() >= 400) problems.push(`${answer.status()} ${answer.url()}`); });
    try {
      await page.goto(base + address, { waitUntil: "load", timeout: 30_000 });
      await page.locator("h1, h2, main").first().waitFor({ timeout: 15_000 });
      await page.waitForTimeout(1_200);
      const wide = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      check((await wide()) <= 1, `${where}: something goes out of the screen (${await wide()} px)`);
      if (what.startsWith("the page")) {
        // The whole page, as somebody who reads it.
        const height = await page.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 0; y < height; y += 700) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(90); }
        check(await page.evaluate(() => [...document.images].filter((image) => image.complete && image.naturalWidth === 0 && image.getAttribute("src")).length) === 0, `${where}: a picture does not open`);
      }
      if (story) await story(page, where);
    } catch (error) {
      check(false, `${where}: ${error.message.split("\n")[0]}`);
      await page.screenshot({ path: `browser-${done}.png` }).catch(() => {});
    }
    check(problems.length === 0, `${where}: ${problems.slice(0, 3).join(" · ")}`);
    await context.close();
  }
  await browser.close();
}
server.close();
console.log(`${done} checks ${failed.length} failed`);
process.exit(failed.length > 0 ? 1 : 0);
