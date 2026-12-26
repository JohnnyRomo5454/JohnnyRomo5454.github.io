// The page of IONI: the same in both languages, every link has where to go, and every detail was said in its call.
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

const read = (path) => readFileSync(path, "utf8");
const pages = { es: "ioni/index.html", en: "ioni/en/index.html" };
const css = read("ioni/ioni.css"), portfolio = read("index.html");
let done = 0;
const failed = [];
const check = (ok, what) => {
  done++;
  if (!ok) failed.push(what);
};
const all = (text, pattern) => [...text.matchAll(pattern)].map((found) => found[1]);
const shape = (html) => all(html.slice(html.indexOf("<body>")), /<(\/?[a-z0-9]+)/g).filter((tag) => !/mark/.test(tag));
const whatsapp = (html) => new Set(all(html, /https:\/\/wa\.me\/(\d+)/g));

for (const [language, path] of Object.entries(pages)) {
  const html = read(path), where = `the page in ${language}`;
  check(html.includes(`<html lang="${language}">`), `${where} does not say its language`);

  // ---- places
  const ids = all(html, /\bid="([^"]+)"/g);
  check(new Set(ids).size === ids.length, `${where} has two elements with the same id`);
  for (const to of all(html, /href="#([\w-]+)"/g)) check(ids.includes(to), `${where}: a link goes to #${to}, which is not there`);
  for (const to of all(html, /aria-(?:controls|labelledby)="([\w-]+)"/g)) check(ids.includes(to), `${where}: #${to} is not there`);
  for (const link of all(html, /(?:href|src)="([^"#]+)"/g).filter((one) => !/^https?:/.test(one))) {
    const file = normalize(join(dirname(path), link.replace(/#.*$/, "")));
    check(existsSync(file.endsWith("/") ? `${file}index.html` : statSync(file, { throwIfNoEntry: false })?.isDirectory() ? `${file}/index.html` : file), `${where}: ${link} is not there`);
  }
  for (const other of Object.keys(pages)) check(html.includes(`hreflang="${other}" href="https://johnnyromo5454.github.io/ioni/${other === "es" ? "" : "en/"}"`), `${where} does not point to the one in ${other}`);

  // ---- contact: the same number as in the portfolio, and no other
  check([...whatsapp(html)].join() === [...whatsapp(portfolio)].join(), `${where} has another WhatsApp`);

  // ---- the picture that WhatsApp shows with the link
  const picture = `ioni/preview-${language}.png`;
  check(html.includes(`content="https://johnnyromo5454.github.io/${picture}"`) && existsSync(picture), `${where} has no picture to share`);
  check(statSync(picture).size < 300_000, `${picture} is too heavy to be shared`);

  // ---- the first screen: each question that goes in comes out solved
  check(all(html, /class="chip (asked)"/g).length === 5 && all(html, /class="chip (solved)"/g).length === 5, `${where}: a question of the first screen has no answer`);
  check(!/johnny r|johnny\.webp/i.test(html), `${where} is of the company, and it names a person`);

  // ---- the calls: what arrives at the end was said in the call
  const calls = html.split('class="example"').slice(1);
  check(calls.length === 3, `${where} does not have three calls`);
  for (const [at, call] of calls.entries()) {
    const said = new Set(all(call, /<mark data-k="(\w+)"/g)), kept = all(call, /class="datum" data-k="(\w+)"/g);
    for (const key of kept) check(said.has(key), `${where}, call ${at + 1}: ${key} arrives, and nobody said it`);
    for (const key of said) check(kept.includes(key), `${where}, call ${at + 1}: ${key} was said, and does not arrive`);
    for (const phone of all(call, /\(?\d{3}\)? (\d{3}[ -]\d{4})/g)) check(/^555[ -]01/.test(phone), `${where}, call ${at + 1}: ${phone} could be the phone of somebody`);
    const times = all(call, /<li[^>]*><span>(\d+:\d\d)<\/span>/g).map((time) => Number(time.replace(":", "")));
    check(times.every((time, n) => n === 0 || time > times[n - 1]), `${where}, call ${at + 1}: the times go backwards`);
    check(/asistente de IA|AI assistant/.test(call), `${where}, call ${at + 1}: it does not say that it is an AI`);
  }
}

// ---- both languages say the same
const [es, en] = Object.values(pages).map(read);
check(shape(es).filter((tag) => tag !== "p" && tag !== "/p" && !/^\/?(button|li|span|b)$/.test(tag)).join() === shape(en).filter((tag) => tag !== "p" && tag !== "/p" && !/^\/?(button|li|span|b)$/.test(tag)).join(), "the two languages do not have the same parts");
for (const pattern of [/class="amount">(\$\d+)/g, /<(dt|summary|h3)>/g, /class="(tabs|record|cards|rules|steps|kinds|prices|questions|chip \w+)"/g]) check(all(es, pattern).join() === all(en, pattern).join(), `the two languages differ in ${pattern}`);
for (const html of [es, en]) {
  check((html.match(/class="proof/g) ?? []).length === 4, "a rule has no proof");
  // The month that the page starts with: 12 cents a minute, 2 dollars for the number, and the support.
  const minutes = Number(/id="minutes"[^>]* value="(\d+)"/.exec(html)?.[1]);
  check(html.includes(`US$${50 + Math.round(minutes * 0.12 + 2)}</dd>`), "the month of the calculator does not add up");
}
for (const price of ["US$300", "US$50"]) for (const html of [es, en]) check(html.includes(price), `a page does not say ${price}`);

// ---- sober: greys, and one color: the blue of the logo, from the night to the lightest
const colors = new Set([...all(css, /(#[0-9a-f]{3,8})\b/gi), ...all(es, /="(#[0-9a-f]{3,8})"/gi)].map((color) => color.toLowerCase()));
for (const color of colors) {
  const full = color.length === 4 ? [...color.slice(1)].map((one) => one + one).join("") : color.slice(1);
  const parts = [0, 2, 4].map((at) => Number.parseInt(full.slice(at, at + 2), 16));
const [red, green, blue] = parts;
  check(Math.max(...parts) - Math.min(...parts) <= 12 || (blue > green && green >= red), `${color} is not a blue, and this page has no other color`);
}

const sitemap = read("sitemap.xml");
for (const path of ["ioni/", "ioni/en/"]) check(sitemap.includes(`https://johnnyromo5454.github.io/${path}<`), `${path} is not in the sitemap`);

console.log(`ioni: ${done} checks, ${failed.length} failed`);
for (const what of failed) console.log("  ✘", what);
process.exit(failed.length > 0 ? 1 : 0);
