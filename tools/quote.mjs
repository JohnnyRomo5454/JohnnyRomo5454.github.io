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
const items = Object.entries(DEMO_PRICES).flatMap(([category, list]) =>
  list.map(([name, unit, price]) => {
    const id = \`00000000-0000-4000-8000-\${String(++n).padStart(12, "0")}\`;
    cents.set(id, price);
    return { id, name, unit, category, description: "" };
  }),
);
globalThis.draftQuote = async (job, es) => {
  const { proposal } = await proposeDraft(demoModel, prepareRequest({ locale: es ? "es" : "en", job, items, photos: [] }), new AbortController().signal);
  const lines = proposal.lines.map((line) => {
    const qty = line.quantityThousandths / 1000,
      price = line.item ? (cents.get(line.item.id) ?? null) : null;
    return {
      name: es ? (DEMO_SPANISH[line.item?.name ?? ""] ?? line.description) : line.description,
      qty,
      unit: UNITS[line.unit]?.[es ? 1 : 0] ?? "",
      cents: price,
      amount: price === null ? null : Math.round(qty * price),
      missing: line.quantityCheck === "missing" || qty === 0,
    };
  });
  return { lines, total: lines.reduce((sum, line) => sum + (line.amount ?? 0), 0) };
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
