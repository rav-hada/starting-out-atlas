/**
 * The language files. Every language is checked for its keys and for reading typed amounts; a language leaves
 * tests/pending.ts when it is translated, and from then on it is also checked for text left in English.
 */
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { LANGUAGES, samePage, type LangCode } from "../../src/i18n/languages";
import { markdown } from "../../src/i18n/markdown";
import { pageLang, requireDataTexts } from "../../src/i18n/server";
import { PENDING } from "../pending";

const done = LANGUAGES.map((l) => l.code).filter((code) => code !== "en" && !PENDING.includes(code));

/**
 * Values a language may share with English: names, brands, and words that are the same in it. Figures without a word
 * are always allowed. Add here only what a native reader would write exactly so.
 */
/** Cities, a publisher and statistics offices that every language writes alike. */
const PROPER = [
  "Deutschlandatlas",
  "Central Statistics Office", "Statistics Austria", "Statistics Netherlands", "Statistics Spain (INE)", "Statistics Portugal", "Statistics Sweden", "Statistics Poland",
];

const SAME: Partial<Record<LangCode, string[]>> = {
  de: [
    ...PROPER, "Portugal", "in Portugal",
    // Words German writes the same way and names of publishers.
    "Job", "Details", "Details: ⟦a0⟧", "Statistics Canada", "Eurostat", "US Bureau of Labor Statistics", "OECD", "Reserve Bank of India", "Bank of England", "National Housing Bank", "HM Land Registry", "GOV.UK", "US Census Bureau", "China", "in China", "Japan", "in Japan", "Inflation", "Start", "Bureau of Labor Statistics", "Office for National Statistics",
  ],
  es: [
    ...PROPER, "Austria", "Portugal",
    "Eurostat", "HM Land Registry", "GOV.UK", "China", "India", "⟦a1⟧ euros", "euros", "euro", "real", "⟦a0⟧\u00a0crore", "⟦a0⟧\u00a0lakh\u00a0crore", " lakh", " crore", " lakh crore",
  ],
  fr: [
    // French writes "point" as English does.
    "⟦a0⟧\u00a0point",
    ...PROPER, "Portugal", "zlotys", "⟦a1⟧ zlotys",
    // The same words in French.
    "Pages", "Inflation", "Canada", "France", "dollars", "euros", "francs", "franc", "euro", "dollar", "⟦a1⟧ dollars", "⟦a1⟧ euros", "⟦a1⟧ francs",
    "⟦a0⟧ miles", "⟦a0⟧\u00a0crore", "⟦a0⟧\u00a0lakh\u00a0crore", " lakh", " crore", " lakh crore",
    // Names of publishers.
    "Eurostat", "GOV.UK",
  ],
  it: [
    ...PROPER, "Austria", "in Austria",
    // Names, currencies and places written the same way in Italian; "[object Object]" is how a function returning {label, text} prints.
    "[object Object]", "Statistics Canada", "Eurostat", "National Housing Bank", "HM Land Registry", "GOV.UK", "Bureau of Labor Statistics", "Office for National Statistics", "Canada", "in Canada", "India", "in India", "⟦a1⟧ yen", "⟦a1⟧ yuan", "yen", "yuan", "⟦a0⟧\u00a0crore", "⟦a0⟧\u00a0lakh\u00a0crore", " lakh", " crore", " lakh crore",
  ],
  // Two publishers known by their Latin names, and an atlas by its German one.
  hi: ["OECD", "GOV.UK", "Deutschlandatlas"],
};
const NAMES = /^(Starting Out Atlas|IBGE|Insee|Istat|Destatis|SCHUFA)$/;
/** Words that only an English sentence holds; none of them is a word of German, Spanish, French or Italian. */
const ENGLISH = /\b(the|and|your|with|than|which|their|every|looking|without)\b/i;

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
    if (code === "en") expect(keys(EN).filter((k) => typeof EN.get(k) === "function").length).toBeGreaterThan(200);
    expect(() => requireDataTexts(pageLang(code))).not.toThrow();
    const raw = readFileSync(new URL(`../../src/i18n/${code}.ts`, import.meta.url), "utf8");
    expect(raw.match(/.{0,30},\s*,.{0,20}/g) ?? []).toEqual([]);
  });

  it.each(done.length ? done : ["none yet"])("%s is translated, with the same figures", (code) => {
    if (code === "none yet") return;
    const same = new Set(SAME[code as LangCode]);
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
      const bare = now.replace(/⟦[^⟧]*⟧/g, "");
      if (now === was && /\p{L}{3}/u.test(bare) && !same.has(now) && !NAMES.test(now)) wrong.push(`${path}: still "${now}"`);
      if (ENGLISH.test(bare)) wrong.push(`${path}: English words in "${now}"`);
      // The function as written holds every branch, also those the stand-ins do not reach.
      if (typeof value === "function" && ENGLISH.test(String(value).replace(/\/\*[^]*?\*\/|\/\/ .*/g, ""))) wrong.push(`${path}: English words in a branch`);
    }
    expect(wrong).toEqual([]);
  });
});

describe("the credits page in another language", () => {
  const source = readFileSync(new URL("../../CREDITS.md", import.meta.url), "utf8");
  const links = (text: string) => [...text.matchAll(/href="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, "&")).sort();

  it("draws all of CREDITS.md, so a translation of it keeps every link and fold", () => {
    const html = markdown(source);
    expect(links(html)).toEqual([...source.matchAll(/\]\((?:<([^>]+)>|([^)\s]+))\)/g)].map((m) => m[1] ?? m[2]).sort());
    for (const tag of ["<details>", "</details>", "<summary>"]) expect(html.split(tag).length, tag).toBe(source.split(tag).length);
    expect(html).not.toMatch(/\*\*|\]\(|^#/m);
  });

  it.each(done.length ? done : ["none yet"])("%s keeps the same links", (code) => {
    if (code === "none yet") return;
    expect(links(markdown(pageLang(code as LangCode).pages.creditsPage))).toEqual(links(markdown(source)));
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

it("keeps city overrides sparse and valid, and translates every city into Hindi", () => {
  const home = JSON.parse(readFileSync(new URL("../../public/data/home-affordability.json", import.meta.url), "utf8")) as { countries: { cities: { name: string }[] }[] };
  const activeCities = home.countries.flatMap((c) => c.cities.map((x) => x.name));
  const hiMap = pageLang("hi").t.cities;
  const knownCities = new Set(Object.keys(hiMap));
  expect(activeCities.filter((name) => !knownCities.has(name))).toEqual([]);
  expect(Object.keys(pageLang("en").t.cities)).toEqual([]);
  for (const { code } of LANGUAGES) {
    const map = pageLang(code).t.cities;
    for (const [k, v] of Object.entries(map)) {
      expect(knownCities.has(k), `${code}: unknown city "${k}"`).toBe(true);
      expect(v.trim().length, `${code}: empty city "${k}"`).toBeGreaterThan(0);
      expect(v, `${code}: redundant identity city "${k}"`).not.toBe(k);
    }
  }
});

it("uses 'since' phrasing and never writes 'vs', 'vs.', 'ggü.' or 'बनाम' in any language", () => {
  const forbidden = /\bvs\.?(?=\s|$)|\bggü\.?(?=\s|$)|बनाम/iu;
  const bad: string[] = [];
  for (const { code } of LANGUAGES) {
    for (const [path, value] of words(code)) {
      const rendered = say(value);
      if (forbidden.test(rendered)) bad.push(`${code}${path}: ${rendered}`);
    }
  }
  expect(bad).toEqual([]);
});

it("tells millions of people in lakh and crore in Hindi", () => {
  const { million } = pageLang("hi").t.units;
  expect([[1.69, "1.69"], [0.35, "0.35"], [9.9, "9.9"], [10, "10"], [38.6, "38.6"], [0.02, "0.02"]].map(([n, text]) => million(n as number, text as string))).toEqual(["16.9 लाख", "3.5 लाख", "99 लाख", "1 करोड़", "3.86 करोड़", "20 हज़ार"]);
  expect(million(0, "0")).toBe("0");
});

it("joins a Hindi list without a comma before the last word, and keeps the French 15-year-old sentence whole", () => {
  const { list } = pageLang("hi").f;
  expect([list([]), list(["क"]), list(["क", "ख"]), list(["क", "ख", "ग"])]).toEqual(["", "क", "क और ख", "क, ख और ग"]);
  expect(pageLang("fr").t.job.fifteen).toBe("Les jeunes de 15 ans sont comptés comme ne cherchant pas d’emploi\u00a0: l’enquête ne pose ces questions qu’à partir de 16 ans.");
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
    const sentences = [L.t.flip.subtitles.jobless_per_1000("15–24"), L.t.passport.paths.job("15–24"), L.t.passport.meaning.pay, L.t.passport.was.pay(""), L.t.flip.subtitles.inflation("EUR")];
    for (const s of sentences) expect(s, code).toContain(`1${mark}000`);
  }
});

it("has a verb for the reader's pay on My pay across every language", () => {
  // A verb for the reader's own pay, not "living costs rose 24% and your pay 500%", and no rise of 0%.
  const said = { en: ["your pay rose 500%", "your pay did not change"], de: ["dein Gehalt stieg um 500", "dein Gehalt blieb gleich"], es: ["tu sueldo subió un 500", "tu sueldo no cambió"], fr: ["ton salaire a augmenté de 500", "ton salaire n’a pas changé"], it: ["il tuo stipendio è salito del 500", "il tuo stipendio non è cambiato"], hi: ["आपका वेतन 500% बढ़ा", "आपका वेतन नहीं बदला"] };
  for (const { code } of LANGUAGES) {
    const { t, f } = pageLang(code);
    const finding = (n: number) => t.myPay.finding({ inCountry: "in X", costsDown: false, costs: f.percentOf("24"), from: 2019, whose: "yours", pay: { down: false, size: f.percentOf(String(n)), flat: n === 0 }, second: null, otherYears: null, apart: false });
    expect(finding(500), code).toContain(said[code][0]);
    expect(finding(0), code).toContain(said[code][1]);
  }
});
