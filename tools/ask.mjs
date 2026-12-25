// Brings the build of "Ask your business" into ask/, with the tags that a shared link needs.
// In ask-your-business: npm run build. Here: node tools/ask.mjs ../ask-your-business
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const build = `${process.argv[2] ?? "../ask-your-business"}/apps/web/dist`;
const page = readFileSync(`${build}/index.html`, "utf8");
const url = "https://johnnyromo5454.github.io/ask/";
const tags = `    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="Ask your spreadsheet. See the exact rows." />
    <meta property="og:description" content="A live demo with invented data. In English and Spanish." />
    <meta property="og:image" content="${url}preview.jpg" />
    <meta name="twitter:card" content="summary_large_image" />
`;
const ready = page
  .replace(/<title>.*?<\/title>/, "<title>Ask Your Business, live demo. Johnny Romo</title>")
  .replace(/( *<link rel="icon")/, `${tags}$1`);
if (!ready.includes("og:image") || !ready.includes("live demo. Johnny"))
  throw new Error("The page of the build changed: look at its title and its icon.");

rmSync("ask/assets", { recursive: true, force: true });
for (const name of ["assets", "start.js", "icon.svg", "fonts-license.txt"]) cpSync(`${build}/${name}`, `ask/${name}`, { recursive: true });
writeFileSync("ask/index.html", ready);
console.log("ask/ is up to date");
