// The examples of "Describe a job" are written into a whole quote, in both languages, and what is missing is asked.
import { readFileSync } from "node:fs";

const read = (name) => readFileSync(new URL("../" + name, import.meta.url), "utf8");
new Function(read("quote.js"))();
const page = read("page.js"),
  examples = new Function("return " + page.slice(page.indexOf("const J = [") + 10, page.indexOf("job = $(")).trim().replace(/,$/, ""))();

let checks = 0,
  failed = 0;
const check = (is, what) => {
  checks++;
  if (!is) {
    failed++;
    console.log("  ✗", what);
  }
};

const totals = [];
for (const pair of examples)
  for (const [at, [, job]] of pair.entries()) {
    const { lines, questions, total } = await draftQuote(job, at == 1);
    check(lines.length > 1 && lines.every((line) => !line.need) && !questions.length, `a whole quote: ${job}`);
    check(total > 0, `with its total: ${job}`);
    totals.push(total);
  }
check(
  totals.every((total, i) => i % 2 == 0 || total == totals[i - 1]),
  "the same example costs the same in both languages",
);

const needs = async (job, es) => (await draftQuote(job, es)).lines.map((line) => line.need);
check((await needs("Paint the doors.")).join() == "count", "how many doors");
check((await needs("Install a door.")).join() == "which", "which door");
check((await needs("Pintar las paredes.", true)).join() == "size", "what size");
check((await needs("Fix the chimney.")).join() == "price", "what is not in the list has no price");
check((await draftQuote("Bathroom remodel")).questions.length == 1, "what goes in a remodel");
check((await draftQuote("Hello")).lines.length == 0, "a greeting is not work");
check(!/\(\?<[!=]/.test(read("quote.js") + page), "nothing that Safari cannot read before 2023");

console.log(checks, "checks", failed, "failed");
process.exit(failed ? 1 : 0);
