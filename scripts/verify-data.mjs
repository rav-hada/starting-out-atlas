/**
 * `npm run verify:data`: the data-truth gate, in about two seconds. No browser, no network.
 *   1. the data files match their manifest (pipeline/build.py --verify),
 *   2. every figure has its six fields, and they agree with the clean tables,
 *   3. every tab, for every country in every language, prints the right period and marks on an honest scale (scripts/verify/gate.tsx),
 *   4. the data rules of pipeline/data_checks.py, and the colour, schema, city-name and size rules of scripts/verify/static.ts.
 * It prints one row per country and, when all is well, saves it as reports/country-audit-table.md.
 *
 *   --public DIR      read the public files from DIR (to see the gate fail on a broken copy); the manifest check and the report are left out
 *   --no-manifest     leave out the Python part, where another job runs it
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";

import { ROOT, loadGate, readInput } from "./verify/bundle.mjs";

const REPORT = join(ROOT, "reports", "country-audit-table.md");
const started = performance.now();
const { values: args } = parseArgs({ options: { public: { type: "string" }, "no-manifest": { type: "boolean" } } });
const publicDir = args.public ? resolve(args.public) : join(ROOT, "public", "data");

/** The Python checks run beside the rest. */
function python(...args) {
  const own = join(ROOT, ".venv", "bin", "python");
  return new Promise((done) => {
    const run = spawn(existsSync(own) ? own : "python3", args, { cwd: ROOT });
    let out = "";
    run.stdout.on("data", (d) => (out += d));
    run.stderr.on("data", (d) => (out += d));
    run.on("error", (e) => done({ code: 1, out: String(e) }));
    run.on("close", (code) => done({ code, out: out.trim() }));
  });
}

const HEAD = ["Country", "Latest period", "Estimate / provisional", "Ages by tab", "Small charts: lowest to highest since 2019"];
const markdown = (table) => [
  "# Country audit table",
  "",
  "Made by `npm run verify:data` from `public/data/`; do not edit. Every period, mark and age below is checked against the clean tables and against what each tab prints in every language.",
  "The renting and buying figures are our own estimates for every country, and the charts say so once.",
  "",
  `| ${HEAD.join(" | ")} |`,
  `|${HEAD.map(() => "---").join("|")}|`,
  ...table.map((r) => `| ${r.join(" | ")} |`),
  "",
].join("\n");

const [checkManifest, checkRules] = !args.public && !args["no-manifest"] ? [python("pipeline/build.py", "--verify"), python("-m", "pipeline.data_checks")] : [null, null];
const errors = [];
let table = [], drawn = 0, languages = 0;
try {
  const input = readInput(publicDir);
  const { verify, verifyStatic } = await loadGate();
  const result = verify(input);
  errors.push(...result.errors, ...verifyStatic(ROOT, input.home));
  ({ table, drawn, languages } = result);
} catch (e) {
  errors.push(`the pages cannot be drawn: ${e instanceof Error ? e.message : e}`);
}
const files = await checkManifest;
if (files) {
  console.log(files.out);
  if (files.code) errors.push("the data files do not match their manifest (above)");
}
const rules = await checkRules;
if (rules) {
  if (rules.code) console.log(rules.out);
  if (rules.code) errors.push("the data rules in pipeline/data_checks.py found faults (above)");
}

if (table.length) console.log(`\n${markdown(table).replaceAll("<br>", "; ")}`);
for (const e of errors.slice(0, 40)) console.error(`error: ${e}`);
if (errors.length > 40) console.error(`… and ${errors.length - 40} more`);
if (!errors.length && !args.public) {
  mkdirSync(dirname(REPORT), { recursive: true });
  writeFileSync(REPORT, markdown(table));
}
console.log(`verify:data ${errors.length ? `FAILED: ${errors.length} faults` : `passed: ${table.length} countries, ${languages} languages, ${drawn} pages and cards drawn`}, ${((performance.now() - started) / 1000).toFixed(1)} s`);
process.exitCode = errors.length ? 1 : 0;
