/**
 * The layout's rules, read from the CSS and the components, without a browser: which elements may be size containers,
 * and the columns a chart row may have. The drawn geometry is in tests/e2e/layout.spec.ts.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

import { describe, expect, it } from "vitest";

const root = join(import.meta.dirname, "../..");
const read = (file: string) => readFileSync(join(root, file), "utf8");
const files = (dir: string): string[] =>
  readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : [relative(root, join(root, dir, e.name))]));

interface Decl {
  /** The rule's selector, with the selectors and at-rules around it before it. */
  at: string;
  selector: string;
  property: string;
  value: string;
}

/** Every declaration and every at-rule opening of a style sheet, nested ones included. */
export function parse(css: string): { decls: Decl[]; blocks: string[] } {
  const decls: Decl[] = [];
  const blocks: string[] = [];
  const open: string[] = [];
  let text = "";
  for (const c of css.replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (c === "{") {
      blocks.push(text.trim().replace(/\s+/g, " "));
      open.push(blocks.at(-1)!);
      text = "";
    } else if (c === ";" || c === "}") {
      const m = /^\s*([-\w]+)\s*:\s*([\s\S]+?)\s*$/.exec(text);
      if (m) decls.push({ at: open.join(" > "), selector: open.at(-1) ?? "", property: m[1], value: m[2].replace(/\s+/g, " ") });
      if (c === "}") open.pop();
      text = "";
    } else text += c;
  }
  return { decls, blocks };
}

/** The six elements a part may size itself by, each with its name. */
const CONTAINERS: Record<string, string> = { stage: ".stage", flipStage: ".flip-stage", pass: ".pass", board: ".board", verdict: ".verdict", sheet: ".apple-sheet" };

/** What is wrong with where size containers are made and asked for. */
export function containerFaults(css: string): string[] {
  const { decls, blocks } = parse(css);
  const out: string[] = [];
  for (const d of decls) {
    if (d.property === "container-type" || d.property === "container-name") out.push(`${d.property} on ${d.selector}`);
    if (d.property !== "container") continue;
    const m = /^(\w+) \/ inline-size$/.exec(d.value);
    if (!m || CONTAINERS[m[1]] !== d.selector) out.push(`container: ${d.value} on ${d.selector}`);
  }
  for (const b of blocks) {
    const m = /^@container\s+(\S+)/.exec(b);
    if (b.startsWith("@container") && !(m && m[1] in CONTAINERS)) out.push(`unnamed or unknown: ${b}`);
  }
  return out;
}

/**
 * The unnamed containers in components. Each wraps one amount box only, so that its typed digits shrink to the box
 * (100cqi in fitted()); no @container query reads them and nothing is laid out by them.
 */
const AMOUNT_BOXES: Record<string, number> = { "src/components/CanIBuy.tsx": 2, "src/components/PaidCountry.tsx": 1 };

/**
 * The class names that make a container ("@container", "@container/x") or ask for one without naming one of the five
 * ("@lg:", "@[400px]:", "@min-[9px]/other:"). "@min-[560px]/verdict:" asks by name, which is allowed.
 */
export const containerClasses = (source: string): string[] =>
  [...source.matchAll(/(?<=["'`\s:])@(?:container(?![\w-])(?:\/[\w-]+)?(?=["'`\s])|(?:(?:max|min)-)?(?:\[[^\]]*\]|\d?xl|xs|sm|md|lg)(?:\/([\w-]+))?(?=:))|container-type|containerType/g)]
    .filter((m) => !(m[1] && m[1] in CONTAINERS))
    .map((m) => m[0]);

/** A chart row's one shape with a column for the bar: name and figure columns of one width on every row and the scale. */
const SCALE = "var(--col-name) minmax(0, 1fr) var(--col-badge)";
const tracks = (value: string) => value.replace(/\([^()]*(\([^()]*\))?[^()]*\)/g, "()").trim().split(/\s+/).length;

/** Chart rows whose columns could size themselves by their own words, which would give each bar its own length. */
export function columnFaults(css: string): string[] {
  return parse(css)
    .decls.filter((d) => d.property === "grid-template-columns" && /\.(cols|row)(?![\w-])/.test(d.selector))
    .filter((d) => tracks(d.value) > 2 && d.value !== SCALE)
    .map((d) => `${d.selector}: ${d.value}`);
}

const sheets = files("src").filter((f) => f.endsWith(".css"));
const components = files("src").filter((f) => /\.(tsx|astro)$/.test(f));
const css = sheets.map(read).join("\n");

describe("layout rules in the source", () => {
  it("reads the one style sheet and the components", () => {
    expect(sheets).toEqual(["src/styles/global.css"]);
    expect(components.length).toBeGreaterThan(10);
  });

  it("only the five named elements are size containers, and every @container asks one of them by name", () => {
    expect(containerFaults(css)).toEqual([]);
    expect(parse(css).decls.filter((d) => d.property === "container").map((d) => d.selector).sort()).toEqual(Object.values(CONTAINERS).sort());
  });

  it("no component makes a container, but for the amount boxes", () => {
    const found = Object.fromEntries(components.map((f) => [f, containerClasses(read(f))] as const).filter(([, c]) => c.length));
    expect(found).toEqual(Object.fromEntries(Object.entries(AMOUNT_BOXES).map(([f, n]) => [f, Array(n).fill("@container")])));
  });

  it("chart rows keep the name and figure columns, never an auto third one", () => {
    expect(columnFaults(css)).toEqual([]);
    expect(parse(css).decls.filter((d) => d.selector === ".cols" && d.value === SCALE)).toHaveLength(1);
  });

  it("catches what it is for", () => {
    expect(containerFaults(".tabs { container-type: inline-size; }")).toEqual(["container-type on .tabs"]);
    expect(containerFaults("header { container: top / inline-size } .wide{container:stage / inline-size}")).toHaveLength(2);
    expect(containerFaults("@media (width > 1px) { @container (width < 3px) { a { b: c } } }")).toHaveLength(1);
    expect(containerClasses('<div className="x @container @lg:flex max-sm:@[400px]:hidden @min-[9px]/other:p-1 @min-[560px]/verdict:p-1">')).toHaveLength(4);
    expect(columnFaults(".cols { grid-template-columns: var(--col-name) minmax(0, 1fr) auto }")).toHaveLength(1);
  });
});
