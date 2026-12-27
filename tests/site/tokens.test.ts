import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(import.meta.dirname, "../..");
const read = (file: string) => readFileSync(join(root, file), "utf8");
const tokens = JSON.parse(read("design.tokens.json"));
const { color, font, motion } = tokens;

const theme = /@theme[^{]*\{([\s\S]*?)\n\}/.exec(read("src/styles/global.css"))?.[1] ?? "";
const value = (name: string) => new RegExp(`^\\s*${name}:\\s*([^;]+);`, "m").exec(theme)?.[1].trim().toLowerCase();
const firstFamily = (stack = "") => stack.split(",")[0].replace(/["']/g, "").trim().toLowerCase();

const linearRgb = (hex: string) =>
  [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
const luminance = (hex: string) => linearRgb(hex)
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe("design tokens", () => {
  it.each([
    ["--color-canvas", color.canvas],
    ["--color-surface", color.surface],
    ["--color-ink", color.text],
    ["--color-ink-muted", color.muted],
    ["--color-hairline", color.line],
    ["--color-accent", color.accent],
    ["--color-better", color.better],
    ["--radius-md", `${tokens.radius_px}px`],
    ["--ease-ui", motion.easing],
    ["--dur-ui", `${motion.duration_ms}ms`],
  ])("%s in global.css matches design.tokens.json", (name, expected) => {
    // A theme value may point at another one.
    let actual = value(name);
    const ref = /^var\((--[\w-]+)\)$/.exec(actual ?? "");
    if (ref) actual = value(ref[1]);
    expect(actual).toBe(String(expected).toLowerCase());
  });

  it.each([
    ["--font-sans", font.body],
    ["--font-display", font.heading],
  ])("%s starts with the token font", (name, stack) => {
    expect(firstFamily(value(name))).toBe(firstFamily(stack));
  });

  it.each([
    ["text on canvas", color.text, color.canvas, 7],
    ["text on surface", color.text, color.surface, 7],
    ["muted on canvas", color.muted, color.canvas, 4.5],
    ["muted on surface", color.muted, color.surface, 4.5],
    ["accent on canvas", color.accent, color.canvas, 4.5],
    ["accent on surface", color.accent, color.surface, 4.5],
    ["on_accent on accent", color.on_accent, color.accent, 4.5],
    ["the chosen tab: surface on the ink pill", color.surface, color.text, 7],
    ["muted on the strip behind a switch", color.muted, "#ebecf1", 4.5],
  ])("%s is readable", (_, fg, bg, floor) => {
    expect(contrast(fg as string, bg as string)).toBeGreaterThanOrEqual(floor as number);
  });

  // The spotlight turns the same names over; its colours live only in the stylesheet.
  const css = read("src/styles/global.css");
  const spot = Object.fromEntries([...(/^\.spot \{([\s\S]*?)\n\}/m.exec(css)?.[1] ?? "").matchAll(/(--color-[\w-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1].slice(8), m[2]]));
  const light = (name: string) => value(`--color-${name}`)!;

  it("chart colours stay distinct with and without colour blindness", () => {
    // Lab distance, also as seen with the two common kinds of colour blindness (Machado et al. 2009, full strength).
    const SIGHT = { all: [1, 0, 0, 0, 1, 0, 0, 0, 1], protan: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998], deutan: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881] };
    const lab = (hex: string, m: number[]) => {
      const [r, g, b] = [0, 3, 6].map((i) => Math.max(0, linearRgb(hex).reduce((sum, c, k) => sum + c * m[i + k], 0)));
      const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
      const [x, y, z] = [(0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, 0.2126 * r + 0.7152 * g + 0.0722 * b, (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883].map(f);
      return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
    };
    expect(contrast(light("better"), "#ffffff"), "blue as writing on white").toBeGreaterThanOrEqual(4.5);
    expect(contrast(light("better"), light("better-tint")), "blue on soft blue tint").toBeGreaterThanOrEqual(4.5);
    expect(contrast(light("worse-ink"), "#ffffff"), "burnt orange on white").toBeGreaterThanOrEqual(4.5);
    expect(contrast(light("worse-ink"), light("worse-tint")), "burnt orange on warm cream tint").toBeGreaterThanOrEqual(4.5);
    expect(contrast(light("ink-muted"), light("surface-subtle")), "slate on light cool grey").toBeGreaterThanOrEqual(4.5);
    expect(contrast(light("error"), "#ffffff"), "error crimson on white").toBeGreaterThanOrEqual(4.5);
    expect(contrast(light("error"), light("error-tint")), "error crimson on soft rose").toBeGreaterThanOrEqual(4.5);
    for (const other of ["ink", "data-neutral", "worse"]) {
      for (const [who, m] of Object.entries(SIGHT)) {
        const [a, c] = [lab(light("better"), m), lab(light(other), m)];
        expect(Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]), `blue against ${other}, ${who}`).toBeGreaterThanOrEqual(30);
      }
    }
    for (const other of ["worse", "worse-ink", "better"]) {
      for (const [who, m] of Object.entries(SIGHT)) {
        const [a, c] = [lab(light("error"), m), lab(light(other), m)];
        expect(Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]), `error against ${other}, ${who}`).toBeGreaterThanOrEqual(30);
      }
    }
  });

  it("the spotlight turns over every colour of the page", () => {
    const names = [...theme.matchAll(/--color-([\w-]+):/g)].map((m) => m[1]);
    expect(Object.keys(spot).sort()).toEqual(names.sort());
  });

  it.each([
    ["ink", 7],
    ["ink-muted", 4.5],
    ["ink-subtle", 4.5],
    ["better", 4.5],
    ["worse", 4.5],
    ["error", 4.5],
    ["accent", 4.5],
    ["data-neutral", 3],
    ["data-person", 3],
    ["field", 3],
  ] as const)("%s is readable in the spotlight", (name, floor) => {
    expect(contrast(spot[name], spot.surface)).toBeGreaterThanOrEqual(floor);
  });

  it.each(["better", "worse", "data-neutral", "data-person"])("%s marks are seen on a card and on the page", (name) => {
    for (const ground of [color.canvas, color.surface]) expect(contrast(light(name), ground)).toBeGreaterThanOrEqual(3);
  });

  it("no file still names the old typeface or the old blue", () => {
    const files = (dir: string): string[] =>
      readdirSync(join(root, dir)).flatMap((name) => {
        if (name === "__pycache__") return [];
        const path = `${dir}/${name}`;
        return statSync(join(root, path)).isDirectory() ? files(path) : [path];
      });
    const old = /schibsted|#0047ab|source.?serif|#1d4b8f|#b84318|#faf7f2/i;
    const hits = ["src", "scripts", "pipeline", "public/fonts"].flatMap(files).filter((f) => old.test(f) || old.test(read(f)));
    expect(hits).toEqual([]);
  });
});
