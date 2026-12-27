/**
 * The rules of the site that need no page drawn: colours a reader can tell apart and read, every data file accepted by the
 * schema the pipeline wrote for it, a Hindi name for every city, and a label and size for every unit of the home file.
 * Run with the gate by scripts/verify-data.mjs.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";

import { LANGUAGES } from "@/i18n/languages";
import { pageLang } from "@/i18n/server";
import type { FullHomeFile } from "@/lib/data";
import { cityStart } from "@/lib/home";
import { PALETTE } from "@/lib/shareTicket";

const linearRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
const luminance = (hex: string) => linearRgb(hex).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
/** The common kinds of colour blindness (Machado et al. 2009, full strength), and normal sight. */
const SIGHT = { all: [1, 0, 0, 0, 1, 0, 0, 0, 1], protan: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998], deutan: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881] };
const lab = (hex: string, m: number[]) => {
  const [r, g, b] = [0, 3, 6].map((i) => Math.max(0, linearRgb(hex).reduce((sum, c, k) => sum + c * m[i + k], 0)));
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const [x, y, z] = [(0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, 0.2126 * r + 0.7152 * g + 0.0722 * b, (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883].map(f);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
};

function colours(root: string, fail: (text: string) => void) {
  const read = (file: string) => readFileSync(join(root, file), "utf8");
  const { color } = JSON.parse(read("design.tokens.json")) as { color: Record<string, string> };
  const css = read("src/styles/global.css");
  const theme = /@theme[^{]*\{([\s\S]*?)\n\}/.exec(css)?.[1] ?? "";
  const light = (name: string) => new RegExp(`^\\s*--color-${name}:\\s*(#[0-9a-fA-F]{6})`, "m").exec(theme)?.[1] ?? "#000000";
  const spot = Object.fromEntries([...(/^\.spot \{([\s\S]*?)\n\}/m.exec(css)?.[1] ?? "").matchAll(/(--color-[\w-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1].slice(8), m[2]]));
  const atLeast = (what: string, fg: string, bg: string, floor: number) => {
    const got = contrast(fg, bg);
    if (got < floor) fail(`colours: ${what} has contrast ${got.toFixed(2)}, below ${floor}`);
  };
  for (const [what, fg, bg, floor] of [
    ["text on canvas", color.text, color.canvas, 7], ["text on surface", color.text, color.surface, 7],
    ["muted on canvas", color.muted, color.canvas, 4.5], ["muted on surface", color.muted, color.surface, 4.5],
    ["accent on canvas", color.accent, color.canvas, 4.5], ["accent on surface", color.accent, color.surface, 4.5],
    ["on_accent on accent", color.on_accent, color.accent, 4.5], ["the chosen tab: surface on the ink pill", color.surface, color.text, 7],
    ["blue as writing on white", light("better"), "#ffffff", 4.5], ["blue on its soft tint", light("better"), light("better-tint"), 4.5],
    ["burnt orange on white", light("worse-ink"), "#ffffff", 4.5], ["burnt orange on its tint", light("worse-ink"), light("worse-tint"), 4.5],
    ["muted ink on light grey", light("ink-muted"), light("surface-subtle"), 4.5],
    ["error on white", light("error"), "#ffffff", 4.5], ["error on its tint", light("error"), light("error-tint"), 4.5],
  ] as [string, string, string, number][]) atLeast(what, fg, bg, floor);
  for (const [name, floor] of [["ink", 7], ["ink-muted", 4.5], ["ink-subtle", 4.5], ["better", 4.5], ["worse", 4.5], ["error", 4.5], ["accent", 4.5], ["data-neutral", 3], ["data-person", 3], ["field", 3]] as const) {
    if (spot[name]) atLeast(`${name} in the spotlight`, spot[name], spot.surface, floor);
    else fail(`colours: the spotlight has no ${name}`);
  }
  for (const name of ["better", "worse", "data-neutral", "data-person"]) for (const ground of [color.canvas, color.surface]) atLeast(`${name} marks on ${ground}`, light(name), ground, 3);
  // Chart colours stay distinct with and without colour blindness (Lab distance of at least 30).
  for (const [one, others] of [["better", ["ink", "data-neutral", "worse"]], ["error", ["worse", "worse-ink", "better"]]] as const) {
    for (const other of others) for (const [who, m] of Object.entries(SIGHT)) {
      const [a, b] = [lab(light(one), m), lab(light(other), m)];
      const apart = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      if (apart < 30) fail(`colours: ${one} and ${other} are only ${apart.toFixed(0)} apart for ${who} sight`);
    }
  }
  // The share ticket's three stocks are the site's own colours.
  const graphite = /\.spot\[data-card-tone="same"\] \{[\s\S]*?--color-surface: (#[0-9a-f]{6});/i.exec(css)?.[1] ?? "";
  const [got, want] = [[PALETTE.better.bg, PALETTE.worse.bg, PALETTE.same.bg], [color.accent, color.worse, graphite]].map((l) => l.map((c) => c.toLowerCase()).join());
  if (got !== want) fail(`colours: the share ticket's backgrounds ${got} are not the site's ${want}`);
}

export function verifyStatic(root: string, home: FullHomeFile): string[] {
  const errors: string[] = [];
  const fail = (text: string) => errors.push(text);
  colours(root, fail);

  // Every public data file is accepted by the schema the pipeline wrote for it.
  for (const file of readdirSync(join(root, "public", "data")).filter((f) => f.endsWith(".json"))) {
    const schema = JSON.parse(readFileSync(join(root, "schemas", file.replace(".json", ".schema.json")), "utf8"));
    const result = z.fromJSONSchema(schema).safeParse(JSON.parse(readFileSync(join(root, "public", "data", file), "utf8")));
    if (!result.success) fail(`${file} does not match its schema: ${JSON.stringify(result.error.issues.slice(0, 2))}`);
  }

  // Every city has a Hindi name, and a language's list of city names has no stray, empty or unchanged entry.
  const cities = new Set(home.countries.flatMap((c) => c.cities.map((x) => x.name)));
  const hindi = pageLang("hi").t.cities;
  for (const name of cities) if (!(name in hindi)) fail(`Hindi has no name for the city ${name}`);
  for (const { code } of LANGUAGES) for (const [k, v] of Object.entries(pageLang(code).t.cities)) {
    if (!(k in hindi)) fail(`${code}: names the city "${k}", which is not in the Hindi list`);
    if (!v.trim() || v === k) fail(`${code}: the name for "${k}" is empty or the same`);
  }

  // Every unit a priced city is quoted in has a label and a size to turn the price into a home.
  const labels = pageLang("en").t.buy.home as Record<string, unknown>;
  for (const c of home.countries) for (const city of c.cities) {
    if (city.value == null) continue;
    if (typeof labels[city.unit as string] !== "string") fail(`${c.iso3} ${city.name}: the unit ${city.unit} has no label`);
    if (!(cityStart(city).price > 0)) fail(`${c.iso3} ${city.name}: the unit ${city.unit} has no size to start from`);
  }
  return errors;
}
