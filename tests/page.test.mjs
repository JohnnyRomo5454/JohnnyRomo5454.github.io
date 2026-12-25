// The page of the portfolio: every link has where to go, every text has its Spanish, and every recording is there.
import { existsSync, readFileSync, statSync } from "node:fs";

const html = readFileSync("index.html", "utf8"),
  js = readFileSync("page.js", "utf8"),
  css = readFileSync("page.css", "utf8");
let done = 0;
const failed = [];
const check = (ok, what) => {
  done++;
  if (!ok) failed.push(what);
};
const all = (text, pattern) => [...text.matchAll(pattern)].map((m) => m[1]);

// ---- places
const ids = all(html, /\bid="([^"]+)"/g);
check(new Set(ids).size === ids.length, "two elements with the same id");
for (const to of all(html, /href="#([\w-]+)"/g)) check(to === "top" || ids.includes(to), `a link goes to #${to}, which is not there`);
for (const id of all(js, /\$\("#([\w-]+)"\)/g)) check(ids.includes(id), `the code looks for #${id}, which is not there`);
const stops = all(html.slice(html.indexOf('id="stops"'), html.indexOf("</ol>")), /href="#(\w+)"/g),
  map = all(html.slice(html.indexOf('id="map"'), html.indexOf('id="g0"')), /href="#(\w+)"/g);
check(stops.length === 6 && stops.join() === map.join(), "the menu and the index have the same projects, in the same order");
for (const id of stops) {
  check(html.indexOf(`<section class="p`) > 0 && new RegExp(`<section[^>]*id="${id}"`).test(html), `there is no part for #${id}`);
  check(css.includes(`#map [href="#${id}"]`), `the index has no color for #${id}`);
  for (const l of ["", "-es"]) check(existsSync(`img/map/${id}${l}.webp`), `the index has no picture for #${id}${l}`);
}

// ---- words
for (const es of all(html, /data-es="([^"]*)"/g)) check(es.trim().length > 1, "an empty text in Spanish");
for (const [, tag, inside] of html.matchAll(/<(h2|h3|b|p|a|span|strong)\b(?![^>]*data-es)[^>]*>([^<>{}]*[a-z]{3}[^<>]*)</g))
  check(
    /Johnny Romo|^\s*CRM\s*$|Messages come in|Work gets done|This page moves with JavaScript|Total/.test(inside),
    `<${tag}> without Spanish: ${inside.trim().slice(0, 50)}`,
  );

// ---- recordings
const films = ["ops", "a", "crm", "q", "qc", "w", "ask"];
for (const f of films)
  for (const l of ["", "es/"]) {
    check(existsSync(`video/${l}${f}.webp`), `no first picture for ${l}${f}`);
    for (const small of f === "w" ? [""] : ["", "-s"]) {
      const name = `video/${l}${f}${small}.mp4`;
      check(existsSync(name), `${name} is not there`);
      if (existsSync(name)) check(statSync(name).size < (small ? 750e3 : 1500e3), `${name} is too heavy`);
    }
  }
let told = 0;
for (const [, key, at, atEs, steps] of js.matchAll(
  /\n {4}(\w+): \{\s*at: \[([^\]]*)\],\s*atEs: \[([^\]]*)\],\s*s: \[([\s\S]*?)\n {6}\],/g,
)) {
  told++;
  const n = all(steps, /\[\s*("[^"]*"),\s*"[^"]*",?\s*\]/g).length;
  check(films.includes(key), `${key} is not a recording`);
  for (const times of [at, atEs]) {
    const t = times.split(",").map(Number);
    check(t.length === n && t.every((x, i) => i === 0 || x > t[i - 1]), `the steps of ${key} do not match its times`);
  }
}

check(told === 6, `the steps of ${told} recordings were read, and there are 6`);

// ---- the demos that are here
for (const name of ["agents", "crew", "ask", "operations"]) {
  check(existsSync(`${name}/index.html`), `${name}/ is not there`);
  check(existsSync(`${name}/preview.jpg`), `${name}/ has no picture to share`);
  check(readFileSync("sitemap.xml", "utf8").includes(`/${name}/<`), `${name}/ is not in the map of the site`);
}
for (const name of ["ask", "operations"]) {
  const page = readFileSync(`${name}/index.html`, "utf8");
  for (const file of all(page, /(?:src|href)="\.\/([^"]+)"/g)) check(existsSync(`${name}/${file}`), `${name}/ asks for ${file}, which is not there`);
}

console.log(done, "checks", failed.length, "failed");
if (failed.length) {
  console.error([...new Set(failed)].join("\n"));
  process.exit(1);
}
