/** What `npm run verify:data` and its test share: the data as the gate reads it, and the gate itself, built in memory. */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const TABLES = ["comparable_step1_job", "comparable_step3_paid", "pay_checks", "home_rates"];

/** A clean table: quotes, commas inside them, one header line. */
function csv(text) {
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell.replace(/\r$/, "")); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  const [head, ...rest] = rows;
  return rest.map((r) => Object.fromEntries(head.map((k, i) => [k, r[i] ?? ""])));
}

/** @param {string} publicDir */
export function readInput(publicDir) {
  const read = (name) => JSON.parse(readFileSync(join(publicDir, `${name}.json`), "utf8"));
  const clean = Object.fromEntries(TABLES.map((t) => [t, csv(readFileSync(join(ROOT, "data", "clean", `${t}.csv`), "utf8"))]));
  return { job: read("getting-a-job"), paid: read("getting-paid"), home: read("home-affordability"), checks: read("price-checks"), clean };
}

/**
 * The gate and the site's own components in one module, made by the bundler the site is built with. A test can hand in
 * `broken`: a file of src/ and what to put for a piece of its text, to see that the gate notices.
 * @param {{ file: string, from: string, to: string }} [broken]
 */
export async function loadGate(broken) {
  const { build } = createRequire(import.meta.url)("esbuild");
  const stub = (name) => join(ROOT, "tests", "site", "invariants", "fixtures", `${name}-stub.ts`);
  const breaks = broken && {
    name: "broken",
    setup(b) {
      b.onLoad({ filter: /\.tsx?$/ }, ({ path }) => {
        if (path !== join(ROOT, "src", broken.file)) return;
        const text = readFileSync(path, "utf8");
        if (!text.includes(broken.from)) throw new Error(`${broken.file} has no "${broken.from}" to break`);
        return { contents: text.replace(broken.from, broken.to), loader: path.endsWith("x") ? "tsx" : "ts" };
      });
    },
  };
  const made = await build({
    entryPoints: [join(ROOT, "scripts", "verify", "gate.tsx")], bundle: true, write: false, format: "esm", platform: "node", jsx: "automatic", logLevel: "silent",
    define: { "process.env.NODE_ENV": '"production"' },
    // "Your country" and what a reader typed are set by the gate.
    alias: { "@/lib/country": stub("country"), "@/lib/kept": stub("kept"), "@": join(ROOT, "src") },
    banner: { js: 'import { createRequire as makeRequire } from "node:module"; const require = makeRequire(import.meta.url);' },
    plugins: breaks ? [breaks] : [],
  });
  const dir = mkdtempSync(join(tmpdir(), "verify-data-"));
  try {
    writeFileSync(join(dir, "gate.mjs"), made.outputFiles[0].text);
    return await import(pathToFileURL(join(dir, "gate.mjs")).href);
  } finally {
    rmSync(dir, { recursive: true });
  }
}
