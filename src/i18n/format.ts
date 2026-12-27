/**
 * Numbers, money, dates and lists as each language writes them, and the reading of an amount a person types. Nothing here
 * knows which page is being built: a formatter is made for one language and handed to whoever needs it.
 */
import type { Dictionary } from "./en";

/** Half rounds up; toFixed first, so 28.5 never slips to 28 through floating point. */
export function round(v: number): number {
  return Math.floor(Number(v.toFixed(6)) + 0.5);
}

/** A range never parts at its dash: "15–24", "2017–18", "Jan–Sep 2026". The word joiner is unseen. Joining twice changes nothing. */
export const joined = (text: string) => text.replace(/(?<=[^\s\u2060])–(?=[^\s\u2060])/g, "\u2060–\u2060");

/** A whole dictionary with every range joined, in its sentences and in what its sentences are filled with. */
export function joinRanges<T>(words: T): T {
  if (typeof words === "string") return joined(words) as T;
  if (typeof words === "function") return ((...args: unknown[]) => joinRanges((words as (...a: unknown[]) => unknown)(...args))) as T;
  if (Array.isArray(words)) return words.map(joinRanges) as T;
  if (words === null || typeof words !== "object") return words;
  return Object.fromEntries(Object.entries(words).map(([key, value]) => [key, joinRanges(value)])) as T;
}

export function makeFormat(locale: string, t: Dictionary) {
  // Spanish and Italian leave four figures together by default; beside "12.570" on one page that reads as another kind of number.
  const numbers = new Intl.NumberFormat(locale, { useGrouping: "always" });
  const parts = numbers.formatToParts(1234567.5);
  const decimal = parts.find((p) => p.type === "decimal")!.value;
  /** Indian grouping (3,00,000) in English, as India writes it. Hindi groups every figure so; in the other languages it would look like a slip. */
  const indian = (v: number) => (!locale.startsWith("en") || Math.abs(v) < 10_000 ? numbers.format(v) : v.toLocaleString("en-IN"));
  /** Grouped in threes, 391,000, in every language: Hindi keeps lakh grouping for rupees only. */
  const threes = locale.startsWith("hi") ? new Intl.NumberFormat("en-US", { useGrouping: "always" }) : numbers;
  const percent = new Intl.NumberFormat(locale, { style: "percent" }).formatToParts(0.01);
  const currency = new Intl.NumberFormat(locale, { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).formatToParts(1);
  const words = new Intl.NumberFormat(locale, { notation: "compact", compactDisplay: "long", maximumFractionDigits: 1 });
  const lists = new Intl.ListFormat(locale, { style: "long", type: "conjunction" });
  const collator = new Intl.Collator(locale);
  const longDate = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" });
  const month = new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" });
  const monthYear = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" });
  // Hindi's short months ("सित॰") are hard to read, and its full names are short enough.
  const shortMonth = new Intl.DateTimeFormat(locale, { month: locale.startsWith("hi") ? "long" : "short", timeZone: "UTC" });
  /** A period of the data in words: the last quarter of four, a survey month or a year. */
  const monthName = (year: string, m: number) => shortMonth.format(new Date(Date.UTC(Number(year), m - 1, 15))).replace(/^Sept$/, "Sep");
  const span = (period: string): { label: string; kind: "year" | "month" | "months" | "quarters" } => {
    // Whole quarters after a gap in collection: "Jan–Sep 2026".
    const run = /^(\d{4})-Q([1-4])\/\1-Q([1-4])$/.exec(period);
    if (run) return { label: t.period.months(monthName(run[1], 3 * Number(run[2]) - 2), monthName(run[1], 3 * Number(run[3])), run[1]), kind: "months" };
    const q = /^(\d{4})-Q([1-4])$/.exec(period);
    if (q) {
      // English writes "Sep", not the "Sept" of the British locale data.
      const name = monthName(q[1], 3 * Number(q[2]));
      return { label: t.period.yearTo(name, q[1]), kind: "quarters" };
    }
    const m = /^(\d{4})-(\d\d)$/.exec(period);
    if (m) return { label: monthYear.format(new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, 15))), kind: "month" };
    if (/^\d{4}$/.test(period)) return { label: period, kind: "year" };
    throw new Error(`A period in a form the site cannot write: ${period}`);
  };
  const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const day = (name: string, year: string) => {
    const at = MONTHS.indexOf(name);
    if (at < 0) throw new Error(`Not a month: ${name}`);
    return new Date(Date.UTC(Number(year), at, 15));
  };
  const moneyWords = `(?:CHF|EUR|GBP|USD|CAD|JPY|INR|BRL|SEK|PLN|Rs\\.?|[RC]?\\$|[€£¥₹]|${[...t.moneyWords].sort((a, b) => b.length - a.length).join("|")}|zł|kr)`;
  const sides = new RegExp(`^${moneyWords}\\s*|\\s*${moneyWords}$`, "gi");

  return {
    /** As many decimals as the number has, up to three: 2,500 · 3.57 */
    num: (v: number) => numbers.format(v),
    /** A whole number, half rounded up. */
    int: (v: number) => numbers.format(round(v)),
    indian,
    /** Any currency but the rupee: grouped in threes, even in Hindi. */
    west: (v: number) => threes.format(v),
    /** Exactly `places` decimals and no grouping. */
    fixed: (v: number, places: number) => v.toFixed(places).replace(".", decimal),
    /** "12%" around an already written number: "12 %" in German. */
    percentOf: (text: string) => percent.map((p) => (p.type === "integer" ? text : p.value)).join(""),
    /** A sign where this language puts it: "€1,029", "1.029 €". Letters stand apart: "CHF 1,029". */
    withSign: (sign: string, text: string) =>
      currency
        .map((p, i) => {
          if (p.type === "integer") return text;
          if (p.type !== "currency") return p.value;
          // Where the sign leads and is written in letters, a space keeps it off the figure.
          return /[A-Za-z]$/.test(sign) && currency[i + 1]?.type === "integer" ? `${sign}\u00a0` : sign;
        })
        .join(""),
    /** Whether large amounts of any currency are told in lakh and crore (Hindi), not in millions and billions. */
    lakhs: locale.startsWith("hi"),
    /** 1,200,000 as "1.2 million". */
    words: (v: number) => words.format(v),
    // Hindi by hand: browsers disagree on a comma before "और", and the page must read the same as it was built.
    list: (items: string[]) => (locale.startsWith("hi") && items.length > 1 ? `${items.slice(0, -1).join(", ")} और ${items.at(-1)}` : lists.format(items)),
    /** The shortest form, under a small figure: "to Sep 2026", "Apr 2026", "2025". */
    brief: (period: string) => {
      const { label, kind } = span(period);
      const [, year, part] = /^(\d{4})-Q?(\d+)$/.exec(period) ?? [];
      return kind === "quarters" ? t.period.to(monthName(year, 3 * Number(part)), year) : kind === "month" ? `${monthName(year, Number(part))} ${year}` : label;
    },
    /** "year to Sep 2026", "April 2026", "2025". */
    through: (period: string) => span(period).label,
    /** The period as the thing a sentence is about, with its article: "covers the year to Sep 2026", "covers 2025". */
    named: (period: string) => {
      const { label, kind } = span(period);
      return t.period.named(label, kind);
    },
    /** The same inside a sentence, with its own preposition: "in the year to Sep 2026", "in April 2026", "in 2025". */
    when: (period: string) => {
      const { label, kind } = span(period);
      return t.period.when(label, kind);
    },
    /** "Name:" before what it names; French sets a space before the colon. */
    colon: locale.startsWith("fr") ? "\u00a0:" : ":",
    /** What ends a sentence put together outside the dictionary. */
    stop: locale.startsWith("hi") ? "।" : ".",
    /** The marks around a quotation. */
    quotes: ({ en: ["“", "”"], de: ["„", "“"], fr: ["«\u00a0", "\u00a0»"], es: ["«", "»"], it: ["“", "”"], hi: ["“", "”"] } as Record<string, [string, string]>)[locale.slice(0, 2)],
    compare: (a: string, b: string) => collator.compare(a, b),
    date: (iso: string) => longDate.format(new Date(iso)),
    /** The data's "October 2026", "April to June 2026", "year to Jun 2026", "2025" and "2026-27". Anything else stops the build. */
    period: (label: string) => {
      // "2026-27" is a range too: it never parts at its hyphen.
      if (/^\d{4}(-\d{2})?$/.test(label)) return label.replace("-", "\u2060-\u2060");
      // A median of the 12 months up to a quarter (Statistics Portugal): "year to Jun 2026".
      const rolling = /^year to ([A-Z][a-z]{2}) (\d{4})$/.exec(label);
      if (rolling) return t.period.yearTo(monthName(rolling[2], SHORT_MONTHS.indexOf(rolling[1]) + 1), rolling[2]);
      const m = label.match(/^([A-Z][a-z]+)(?: to ([A-Z][a-z]+))? (\d{4})$/);
      if (!m) throw new Error(`A period in a form the site cannot write: ${label}`);
      const [, from, to, year] = m;
      return to ? t.period.range(month.format(day(from, year)), month.format(day(to, year)), year) : monthYear.format(day(from, year));
    },
    /**
     * "2,500", "€2.500", "2 500 francs", "3,00,000", "2,500.50" and "2500.50" are read; the cents are dropped.
     * Anything unclear is refused, never guessed: "300k", "48000/yr", "1e9", "0.500" or "2.500.50". Cents after a short
     * number need this language's own mark: in German "40.00" is a forty thousand half typed, not forty. One digit of cents
     * is read only after a long enough number, so "1.5" is refused. Where the comma marks decimals, "1,234" could mean one and a bit or
     * twelve hundred, so it is refused; "1.234" is one thousand two hundred and thirty-four in every language.
     * Zero is an answer only where `zero` says so: no savings is a fact, no pay is a blank.
     */
    /**
     * A loan rate as typed: "2.75", "2,75", "0.5", ".5", "3" or "3.25 %", with either mark for the decimals, since a rate is never
     * grouped. Up to three decimals; anything else ("2.7.5", "1e1", "abc") is refused.
     */
    readRate: (text: string): number | null => {
      const bare = text.trim().replace(/\s*%$/, "");
      if (!/^(?:\d{1,2}(?:[.,]\d{1,3})?|[.,]\d{1,3})$/.test(bare)) return null;
      return Number(bare.replace(",", "."));
    },
    read: (text: string, zero = false): number | null => {
      const bare = text.trim().replace(sides, "");
      if (decimal === "," && /^\d+,\d{3}$/.test(bare)) return null;
      const cents = bare.match(/^(.*\d)([.,])(\d{1,2})$/);
      const whole = cents?.[1] ?? bare;
      const mark = whole.match(/^[1-9]\d{0,2}([.,'’\s])(?:\d{2,3}\1)*\d{3}$/)?.[1];
      if (!mark && !/^\d+$/.test(whole)) return null;
      if (cents && (mark ? mark === cents[2] : whole.length < 4 && (cents[2] !== decimal || (cents[3].length === 1 && whole.length < 3)))) return null;
      const n = Number(whole.replace(/\D/g, ""));
      return n > 0 || zero ? n : null;
    },
  };
}

export type Format = ReturnType<typeof makeFormat>;
