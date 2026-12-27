/**
 * The language files. Every language is checked for its keys and for reading typed amounts; a language leaves
 * tests/pending.ts when it is translated, and from then on it also keeps the figures of the English sentences.
 */
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { LANGUAGES, samePage, type LangCode } from "../../src/i18n/languages";
import { pageLang, requireDataTexts } from "../../src/i18n/server";
import { PENDING } from "../pending";

const done = LANGUAGES.map((l) => l.code).filter((code) => code !== "en" && !PENDING.includes(code));

/** A stand-in for any argument a sentence takes: it writes itself as ⟦its name⟧, so a lost figure shows. */
function sample(name: string): never {
  const said = () => `⟦${name}⟧`;
  return new Proxy({}, {
    get: (_, key) => (key === Symbol.toPrimitive || key === "toString" || key === "valueOf" ? said : typeof key === "string" && key in String.prototype && key !== "length" ? () => said() : sample(`${name}.${String(key)}`)),
  }) as never;
}
/** A text as it reads; one that comes in pieces (a label and a sentence) reads piece after piece. */
const flat = (value: unknown): string => (value && typeof value === "object" && !(Symbol.toPrimitive in value && String(value).startsWith("⟦")) ? Object.values(value).map(flat).join(" | ") : String(value));
const say = (value: unknown): string => flat(typeof value === "function" ? value(...[0, 1, 2, 3].map((i) => sample(`a${i}`))) : value);

/** Every leaf of a dictionary by its path. */
function leaves(value: unknown, path = "", into = new Map<string, unknown>()) {
  if (value && typeof value === "object") for (const [key, child] of Object.entries(value)) leaves(child, `${path}.${key}`, into);
  else into.set(path, value);
  return into;
}
const words = (code: LangCode) => leaves({ t: pageLang(code).t, pages: pageLang(code).pages });
const EN = words("en");
/** Empty on purpose: English shows CREDITS.md, and some pieces of a sentence are nothing in some cases. */
const emptyInEnglish = new Set([...EN].filter(([, v]) => v === "").map(([k]) => k));

/** The marks for arguments, and the numbers written into the words, however a language groups them. */
const marks = (text: string) => [...new Set(text.toLowerCase().match(/⟦[^⟧]*⟧/g) ?? [])].sort();
const numbers = (text: string): string[] => (text.replace(/⟦[^⟧]*⟧/g, "").replace(/(\d)[.,\s\u00a0\u202f](?=\d)/g, "$1").match(/\d+/g) ?? []);

describe("every language file", () => {
  it.each(LANGUAGES.map((l) => l.code))("%s has every key, every data text and no doubled commas", (code) => {
    // How many ways there are to write money and which cities need a localized spelling is each language's own.
    const keys = (from: Map<string, unknown>) => [...from.keys()].filter((k) => !k.startsWith(".t.moneyWords.") && !k.startsWith(".t.cities.")).sort();
    expect(keys(words(code))).toEqual(keys(EN));
    expect(() => requireDataTexts(pageLang(code))).not.toThrow();
    const raw = readFileSync(new URL(`../../src/i18n/${code}.ts`, import.meta.url), "utf8");
    expect(raw.match(/.{0,30},\s*,.{0,20}/g) ?? []).toEqual([]);
  });

  it.each(done.length ? done : ["none yet"])("%s keeps the figures of the English sentences", (code) => {
    if (code === "none yet") return;
    const wrong: string[] = [];
    for (const [path, value] of words(code as LangCode)) {
      if (path.startsWith(".t.cities.")) continue;
      const was = say(EN.get(path));
      const now = say(value);
      if (!now.trim() && !(emptyInEnglish.has(path) && path !== ".pages.creditsPage")) wrong.push(`${path}: empty`);
      if (path === ".pages.creditsPage") continue;
      // Hindi works the lakh or crore out of the count itself; tested below.
      if (code === "hi" && path === ".t.units.million") continue;
      if (typeof value === "function" && marks(now).join() !== marks(was).join()) wrong.push(`${path}: figures ${marks(now)} for ${marks(was)}`);
      // Spanish writes the 1990s as "los años 90".
      const lost = numbers(was).filter((n) => !numbers(now).includes(n) && !(n === "1990" && now.includes("años 90")));
      if (lost.length) wrong.push(`${path}: lost ${lost.join(", ")}`);
    }
    expect(wrong).toEqual([]);
  });
});

describe("reading a typed amount", () => {
  const amounts = [1, 7, 99, 100, 999, 1_000, 1_234, 2_500, 10_000, 300_000, 1_234_567];

  it.each(LANGUAGES.map((l) => l.code))("%s reads back every figure it writes", (code) => {
    const { f } = pageLang(code);
    for (const n of amounts) {
      for (const text of [f.num(n), f.indian(n), f.withSign("€", f.num(n)), f.withSign("CHF", f.num(n)), String(n)]) expect(f.read(text), JSON.stringify(text)).toBe(n);
    }
  });

  it.each(LANGUAGES.map((l) => l.code))("%s reads the common ways of writing it, and never a thousand times more or less", (code) => {
    const { f } = pageLang(code);
    for (const text of ["1.234,5", "1 234,5", "1\u202f234,5", "1\u00a0234", "1,234.5", "1234.5", "1234,5", "1234", "€ 1.234", "1.234 €", "1.234", "1'234"]) {
      expect(f.read(text), JSON.stringify(text)).toBe(1_234);
    }
    const comma = f.fixed(0.5, 1) === "0,5";
    // A comma and three figures: twelve hundred in English and Hindi, and unclear where the comma marks decimals.
    expect(f.read("1,234")).toBe(comma ? null : 1_234);
    // A thousands figure half typed is no figure yet, and a zero never leads one.
    const own = comma ? "," : ".";
    const other = own === "." ? "," : ".";
    for (const text of [`40${other}00`, `400${other}00`, `2${other}50`, `400${other}0`, "0.500", "0,500", "0.001"]) expect(f.read(text), JSON.stringify(text)).toBeNull();
    for (const text of [`420${own}00`, `420${own}5`]) expect(f.read(text), JSON.stringify(text)).toBe(420);
    for (const text of ["1.2345", "12,34,5", "1.5", "300k", "1e9", "-5", ""]) expect(f.read(text), JSON.stringify(text)).toBeNull();
    expect([f.read("0"), f.read("0", true)]).toEqual([null, 0]);
  });
});

it("tells millions of people in lakh and crore in Hindi", () => {
  const { million } = pageLang("hi").t.units;
  expect([[1.69, "1.69"], [0.35, "0.35"], [9.9, "9.9"], [10, "10"], [38.6, "38.6"], [0.02, "0.02"]].map(([n, text]) => million(n as number, text as string))).toEqual(["16.9 लाख", "3.5 लाख", "99 लाख", "1 करोड़", "3.86 करोड़", "20 हज़ार"]);
  expect(million(0, "0")).toBe("0");
});

it("finds the same page in another language", () => {
  expect(samePage("/", "de")).toBe("/de/");
  expect(samePage("/de/getting-paid/", "fr")).toBe("/fr/getting-paid/");
  expect(samePage("/it/credits/", "en")).toBe("/credits/");
  expect(samePage("/es", "en")).toBe("/");
});

it("parts thousands the same way in figures and in sentences across every language", () => {
  for (const { code } of LANGUAGES) {
    const L = pageLang(code);
    const mark = L.f.num(1000).replace(/\d/g, "");
    expect(mark, code).toHaveLength(1);
    expect(L.f.num(12570).replace(/\d/g, ""), code).toBe(mark);
    const sentences = [L.t.flip.subtitles.jobless_per_1000("15–24"), L.t.passport.paths.job("15–24"), L.t.passport.meaning.pay, L.t.passport.was.pay(""), L.t.flip.subtitles.inflation(L.f.withSign("€", L.f.num(1000)))];
    for (const s of sentences) expect(s, code).toContain(`1${mark}000`);
  }
});
