// The page of IONI: the same in both languages, every link has where to go, and every detail was said in its call.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

const read = (path) => readFileSync(path, "utf8");
const pages = { es: "ioni/index.html", en: "ioni/en/index.html" };
const css = read("ioni/ioni.css"), script = read("ioni/ioni.js"), portfolio = read("index.html");
let done = 0;
const failed = [];
const check = (ok, what) => {
  done++;
  if (!ok) failed.push(what);
};
const all = (text, pattern) => [...text.matchAll(pattern)].map((found) => found[1]);
const shape = (html) => all(html.slice(html.indexOf("<body>")), /<(\/?[a-z0-9]+)/g).filter((tag) => !/^\/?(mark|p|button|li|span|b)$/.test(tag));
const whatsapp = (html) => new Set(all(html, /https:\/\/wa\.me\/(\d+)/g));

for (const [language, path] of Object.entries(pages)) {
  const html = read(path), where = `the page in ${language}`;
  check(html.includes(`<html lang="${language}">`), `${where} does not say its language`);

  // ---- places
  const ids = all(html, /\bid="([^"]+)"/g);
  check(new Set(ids).size === ids.length, `${where} has two elements with the same id`);
  for (const to of all(html, /href="#([\w-]+)"/g)) check(ids.includes(to), `${where}: a link goes to #${to}, which is not there`);
  for (const to of all(html, /aria-(?:controls|labelledby)="([\w-]+)"/g)) check(ids.includes(to), `${where}: #${to} is not there`);
  for (const link of all(html, /(?:href|src|srcset)="([^"#]+)"/g).filter((one) => !/^(https?|data):/.test(one))) {
    const file = normalize(join(dirname(path), link.replace(/[?#].*$/, "")));
    check(existsSync(file.endsWith("/") ? `${file}index.html` : statSync(file, { throwIfNoEntry: false })?.isDirectory() ? `${file}/index.html` : file), `${where}: ${link} is not there`);
  }
  for (const other of Object.keys(pages)) check(html.includes(`hreflang="${other}" href="https://johnnyromo5454.github.io/ioni/${other === "es" ? "" : "en/"}"`), `${where} does not point to the one in ${other}`);

  // ---- contact: the same number as in the portfolio, and no other
  check([...whatsapp(html)].join() === [...whatsapp(portfolio)].join(), `${where} has another WhatsApp`);
  check(!/johnny r|johnny\.webp/i.test(html), `${where} is of the company, and it names a person`);

  // ---- the picture that WhatsApp shows with the link
  const picture = `ioni/preview-${language}.jpg`;
  check(html.includes(`content="https://johnnyromo5454.github.io/${picture}"`) && existsSync(picture), `${where} has no picture to share`);
  check(statSync(picture).size < 300_000, `${picture} is too heavy to be shared`);

  // ---- the machine: each question that goes in comes out solved, and each piece has its cable and its light
  const machine = html.slice(html.indexOf('class="machine"'), html.indexOf('class="still"'));
  const asked = all(machine, /class="tag asked[^"]*" data-n="(\w+)"/g), solved = all(machine, /class="tag solved[^"]*" data-n="(\w+)"/g);
  check(asked.length === 3 && solved.length === 3, `${where}: a question of the first screen has no answer`);
  for (const piece of [...asked, ...solved, "heart", "bubble"]) {
    check(machine.includes(`<div class="tile" data-n="${piece}"`) || machine.includes(`<div class="tile extra" data-n="${piece}"`), `${where}: the machine has no ${piece}`);
    check(piece === "heart" || piece === "bubble" || machine.includes(`<path class="spark" data-n="${piece}"`), `${where}: ${piece} has no cable`);
  }

  // ---- the calls: what arrives at the end was said in the call
  const calls = html.split('<div class="call panel"').slice(1);
  check(calls.length === 3, `${where} does not have three calls`);
  for (const [at, call] of calls.entries()) {
    const said = new Set(all(call, /<mark data-k="(\w+)"/g)), kept = all(call, /class="datum" data-k="(\w+)"/g);
    check(kept.length >= 4, `${where}, call ${at + 1}: almost nothing arrives`);
    for (const key of kept) check(said.has(key), `${where}, call ${at + 1}: ${key} arrives, and nobody said it`);
    for (const key of said) check(kept.includes(key), `${where}, call ${at + 1}: ${key} was said, and does not arrive`);
    const times = all(call, /<span>(\d+:\d\d)<\/span><\/li>/g).map((time) => Number(time.replace(":", "")));
    check(times.length >= 5 && times.every((time, n) => n === 0 || time > times[n - 1]), `${where}, call ${at + 1}: the times go backwards`);
    check(/asistente de IA|AI assistant/.test(call), `${where}, call ${at + 1}: it does not say that it is an AI`);
  }
  // ---- the door: it knows how to open even if the rest of the script never arrives
  check(html.includes('class="door"') && /setTimeout\(\(\) => document\.documentElement\.classList\.remove\("opening"/.test(html), `${where}: the door could stay closed`);

  // ---- around the telephone: each part of what it does has something that comes out of it
  const parts = all(html, /class="(chapter)"/g).length;
  check(parts === 5 && Array.from({ length: parts }, (_, n) => html.includes(`class="flying" data-c="${n}"`)).every(Boolean), `${where}: a part of the telephone has nothing around it`);
  for (const phone of all(html.replace(/<path[^>]*>/g, ""), /\(?\b\d{3}\)? (\d{3}[ -]\d{4})\b/g)) check(/^555[ -]01/.test(phone), `${where}: ${phone} could be the phone of somebody`);

  // ---- what a month costs: 12 cents a minute, 2 dollars for the number, and the support
  const minutes = Number(/id="minutes"[^>]* value="(\d+)"/.exec(html)?.[1]);
  check(html.includes(`<dd>US$${50 + Math.round(minutes * 0.12 + 2)}</dd>`), `${where}: the month of the calculator does not add up`);
  for (const price of ["US$300", "US$50"]) check(html.includes(price), `${where} does not say ${price}`);
}

// ---- both languages say the same
const [es, en] = Object.values(pages).map(read);
check(shape(es).join() === shape(en).join(), "the two languages do not have the same parts");
for (const pattern of [/class="amount"><small>US<\/small>(\$\d+)/g, /<(dt|h3)>/g, /class="(call|tabs|record|chapter|flying|flow|quote|pack|meter|stairs|answers|tag \w+)[ "]/g, /3d\/icons\/(\w+)\.webp/g, /data-n="(\w+)"/g]) check(all(es, pattern).length > 0 && all(es, pattern).join() === all(en, pattern).join(), `the two languages differ in ${pattern}`);

// ---- the pictures: all of them are there, and together they are light
const frames = readdirSync("ioni/3d/phone").filter((name) => name.endsWith(".webp"));
check(frames.length === 33 && ["068.webp", "100.webp", "132.webp"].every((name) => frames.includes(name)), "the telephone does not turn all the way");
for (const name of all(script, /"([\w-]+\.webp)"/g)) check(existsSync(`ioni/3d/${name}`), `the script asks for ${name}, which is not there`);
for (const name of all(css, /url\("([^"]+)"\)/g)) check(existsSync(`ioni/${name}`), `the style asks for ${name}, which is not there`);
const weigh = (folder) => readdirSync(folder, { withFileTypes: true }).reduce((sum, file) => sum + (file.isDirectory() ? weigh(join(folder, file.name)) : statSync(join(folder, file.name)).size), 0);
check(weigh("ioni/3d") < 2_600_000, `the pictures weigh ${Math.round(weigh("ioni/3d") / 1000)} KB together`);

// ---- one color: white, greys, and the blue of the logo, from the night to the lightest
const colors = new Set([...all(css, /(#[0-9a-f]{3,8})\b/gi), ...all(es, /="(#[0-9a-f]{3,8})"/gi)].map((color) => color.toLowerCase()));
for (const color of colors) {
  const full = color.length === 4 ? [...color.slice(1)].map((one) => one + one).join("") : color.slice(1);
  const [red, green, blue] = [0, 2, 4].map((at) => Number.parseInt(full.slice(at, at + 2), 16));
  check(Math.max(red, green, blue) - Math.min(red, green, blue) <= 12 || (blue > green && green >= red), `${color} is not a blue, and this page has no other color`);
}

const sitemap = read("sitemap.xml");
for (const path of ["ioni/", "ioni/en/"]) check(sitemap.includes(`https://johnnyromo5454.github.io/${path}<`), `${path} is not in the sitemap`);

console.log(`ioni: ${done} checks, ${failed.length} failed`);
for (const what of failed) console.log("  ✘", what);
process.exit(failed.length > 0 ? 1 : 0);
