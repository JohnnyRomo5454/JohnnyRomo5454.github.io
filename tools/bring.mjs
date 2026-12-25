// Brings the build of a demo that lives in its own project, with the tags that a shared link needs.
// In that project: npm run build. Here: node tools/bring.mjs ask ../ask-your-business
//                                       node tools/bring.mjs operations ../ai-operations
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const DEMOS = {
  ask: {
    title: "Ask Your Business, live demo. Johnny Romo",
    share: "Ask your spreadsheet. See the exact rows.",
    about: "A live demo with invented data. In English and Spanish.",
    files: ["assets", "start.js", "icon.svg", "fonts-license.txt"],
  },
  operations: {
    title: "AI operations center, live demo. Johnny Romo",
    share: "Four AI agents do the work. You approve what matters.",
    about: "A live demo with an invented company. Write like a customer, or try to break it. In English and Spanish.",
    files: ["assets", "start.js", "icon.svg", "font-license.txt"],
  },
};

const [name, from] = process.argv.slice(2);
const demo = DEMOS[name];
if (!demo || !from) throw new Error(`Say which demo and where its project is: ${Object.keys(DEMOS).join(" or ")}`);

const build = `${from}/apps/web/dist`;
const url = `https://johnnyromo5454.github.io/${name}/`;
const tags = `    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${demo.share}" />
    <meta property="og:description" content="${demo.about}" />
    <meta property="og:image" content="${url}preview.jpg" />
    <meta name="twitter:card" content="summary_large_image" />
`;
const ready = readFileSync(`${build}/index.html`, "utf8")
  .replace(/<title>.*?<\/title>/, `<title>${demo.title}</title>`)
  .replace(/( *<link rel="icon")/, `${tags}$1`);
if (!ready.includes("og:image") || !ready.includes(demo.title))
  throw new Error("The page of the build changed: look at its title and its icon.");

rmSync(`${name}/assets`, { recursive: true, force: true });
for (const file of demo.files) cpSync(`${build}/${file}`, `${name}/${file}`, { recursive: true });
writeFileSync(`${name}/index.html`, ready);
console.log(`${name}/ is up to date`);
