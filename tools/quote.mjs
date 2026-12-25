// Makes quote.js, the small engine of the sample quote in the page, from the code of AI Quotes.
// node tools/quote.mjs ../cotizador      (that folder has its packages installed: npm ci)
import { rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const quotes = resolve(process.argv[2] ?? "../cotizador"),
  entry = join(quotes, ".page-quote.ts");
writeFileSync(
  entry,
  `import { demoModel, prepareRequest, proposeDraft } from "@ai-quotes/ai";
import { DEMO_PRICES } from "./packages/db/src/demo-data.ts";
import { DEMO_SPANISH } from "./packages/db/src/demo-data-es.ts";

const UNITS = { sq_ft: ["sq ft", "pies²"], linear_ft: ["ft", "pies"], each: ["", ""], hour: ["h", "h"], sq_m: ["m²", "m²"], lump_sum: ["", ""] };
const cents = new Map();
let n = 0;
const english = Object.entries(DEMO_PRICES).flatMap(([category, list]) =>
  list.map(([name, unit, price]) => {
    const id = \`00000000-0000-4000-8000-\${String(++n).padStart(12, "0")}\`;
    cents.set(id, price);
    return { id, name, unit, category, description: "" };
  }),
);
const spanish = english.map((item) => ({ ...item, name: DEMO_SPANISH[item.name] ?? item.name }));
/* the questions about one line are shown in it, and the others at the end */
const WHICH = /^(?:Which one do you mean|¿A cuál te refieres): (.+)\\?$/;
const HEIGHT = /^(?:How high are|¿Qué altura)/;
const OF_A_LINE = /^(?:What are the measures|How many are there|¿Qué medidas|¿Cuántas unidades)|(?:What do you charge for it|¿Cuánto cobras)\\?$/;
globalThis.draftQuote = async (job, es) => {
  const items = es ? spanish : english;
  const { proposal } = await proposeDraft(demoModel, prepareRequest({ locale: es ? "es" : "en", job, items, photos: [] }), new AbortController().signal);
  const which = proposal.questions.flatMap((question) => WHICH.exec(question)?.[1] ?? []);
  const lines = proposal.lines.map((line) => {
    const qty = line.quantityThousandths / 1000,
      price = line.item ? (cents.get(line.item.id) ?? null) : null,
      missing = line.quantityCheck === "missing" || qty === 0;
    return {
      name: line.description,
      qty,
      unit: UNITS[line.unit]?.[es ? 1 : 0] ?? "",
      cents: price,
      amount: price === null ? null : Math.round(qty * price),
      missing,
      /* what is still needed: which one it is, how many, how high, or its size */
      need: price === null ? (line.unit === "lump_sum" ? "price" : "which") : !missing ? null : line.unit === "each" ? "count" : line.unit === "hour" ? "hours" : "size",
      options: price === null && line.unit !== "lump_sum" ? which.shift() : undefined,
    };
  });
  const height = proposal.questions.find((question) => HEIGHT.test(question));
  return {
    lines,
    height,
    questions: proposal.questions.filter((question) => !WHICH.test(question) && !HEIGHT.test(question) && !OF_A_LINE.test(question)),
    total: lines.reduce((sum, line) => sum + (line.amount ?? 0), 0),
  };
};
`,
);
try {
  const { build } = await import(pathToFileURL(createRequire(join(quotes, "package.json")).resolve("rolldown")).href);
  await build({ input: entry, output: { file: resolve("quote.js"), format: "iife", minify: true }, logLevel: "warn" });
} finally {
  rmSync(entry);
}
console.log("quote.js is up to date,", Math.round(statSync("quote.js").size / 1024), "KB");
