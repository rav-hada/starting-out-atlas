// Tones are decided in verdict.ts and turned into colours in tones.ts. Nothing else does either: this reads the source.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { PALETTE } from "../../../src/lib/shareTicket";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const read = (path: string) => readFileSync(join(root, path), "utf8");
const files = (dir: string): string[] =>
  readdirSync(join(root, dir)).flatMap((name) => (statSync(join(root, dir, name)).isDirectory() ? files(`${dir}/${name}`) : /\.(ts|tsx|astro)$/.test(name) ? [`${dir}/${name}`] : []));

/** Whole files with a rule of their own, and why. */
const OWN = {
  "src/lib/verdict.ts": "decides the Pay, Renting, Buying and My pay tones",
  "src/lib/tones.ts": "the one map from a tone to colour classes",
  "src/lib/story.ts": "declares the Tone type",
  "src/lib/step1.ts": "the jobs figures, which have no pay pair",
  "src/lib/home.ts": "\"Can I buy?\": a city, a price and the reader's own money against bank rules",
  "src/lib/shareTicket.ts": "the canvas palette, held to the tokens below",
};
/** Single lines that name a tone without judging a figure. */
const LINES: Record<string, string[]> = {
  // The order of the legend's three keys.
  "src/components/Chart.tsx": ['(["better", "worse", "same"] as const)'],
  // Cheaper cities are all drawn in blue: every one of them is cheaper than the reader's.
  "src/components/CanIBuy.tsx": ['fill={FILL[i ? "better" : "same"]}', "FILL.better"],
};

/** A tone written out, where it is not merely compared; or a colour class of a tone. */
const faults = (path: string, source: string) =>
  source.split("\n").flatMap((line, i) => {
    if (/^\s*(\/\/|\/?\*)/.test(line)) return [];
    let rest = line.replace(/[!=]==?\s*"(better|worse)"/g, "");
    for (const allowed of LINES[path] ?? []) rest = rest.replaceAll(allowed, "");
    const bad = /"(better|worse)"|\b(text|fill|bg|stroke|border)-(better|worse)\b|\b(TEXT|FILL|TINT|KEY)\s*:\s*Record<Tone/.test(rest);
    return bad ? [`${path}:${i + 1}: ${line.trim()}`] : [];
  });

describe("one place for tones and their colours", () => {
  it("no component, view or helper decides a tone or names its colour", () => {
    const scanned = ["src/components", "src/lib", "src/views", "src/layouts", "src/pages"].flatMap(files).filter((f) => !(f in OWN));
    expect(scanned.length).toBeGreaterThan(20);
    expect(scanned.flatMap((f) => faults(f, read(f)))).toEqual([]);
  });

  it("would catch a tone decided or coloured in a component", () => {
    for (const line of ['const tone = gap > 0 ? "better" : "worse";', 'return "worse";', 'className="fill-better"', "const TEXT: Record<Tone, string> = {"]) expect(faults("src/components/X.tsx", line), line).toHaveLength(1);
    expect(faults("src/components/X.tsx", 'if (tone === "worse") return;')).toEqual([]);
  });

  it("only verdict.ts holds the pair rules", () => {
    const rules = /function (direction|shareTone|priceTone|payTone|pairTone)\b|const (even|direction|shareTone|priceTone|payTone|costTone)\s*=\s*\(/;
    expect(["src/components", "src/lib"].flatMap(files).filter((f) => rules.test(read(f)))).toEqual(["src/lib/verdict.ts"]);
  });

  it("the share ticket's three stocks are the site's own colours", () => {
    const tokens = JSON.parse(read("design.tokens.json")).color as Record<string, string>;
    const graphite = /\.spot\[data-card-tone="same"\] \{[\s\S]*?--color-surface: (#[0-9a-f]{6});/i.exec(read("src/styles/global.css"))![1];
    expect([PALETTE.better.bg, PALETTE.worse.bg, PALETTE.same.bg].map((c) => c.toLowerCase())).toEqual([tokens.accent, tokens.worse, graphite].map((c) => c.toLowerCase()));
  });
});
