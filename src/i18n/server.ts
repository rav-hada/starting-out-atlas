/**
 * Every language, for the parts that run while the site is built: the pages, and the step that puts the data's own words
 * into each language before a chart is sent them. A chart's browser code never imports this file.
 */
import type { Metric } from "../lib/data";
import { lock } from "../lib/metric";
import { loadHome, loadPriceChecks, loadStep, type PriceChecks } from "../lib/data";
import type { WireJobProps, WirePaidProps } from "../lib/slim";
import { MEASURE } from "../lib/step3";
import { nameOf } from "../lib/story";
import { de, dePages } from "./de";
import { en, enPages, type PagesDictionary } from "./en";
import { es, esPages } from "./es";
import { fr, frPages } from "./fr";
import { hi, hiPages } from "./hi";
import { it, itPages } from "./it";
import { joinRanges } from "./format";
import { speak, type Lang } from "./lang";
import type { LangCode } from "./languages";

export interface PageLang extends Lang {
  pages: PagesDictionary;
}

const WORDS = { en: [en, enPages], de: [de, dePages], es: [es, esPages], fr: [fr, frPages], it: [it, itPages], hi: [hi, hiPages] } as const;
export const pageLang = (code: LangCode): PageLang => ({ ...speak(code, WORDS[code][0]), pages: joinRanges(WORDS[code][1]) });

/** The parts of the method printed country by country. */
export const METHOD = [MEASURE.pay, MEASURE.cpi, MEASURE.house, MEASURE.rentIndex] as const;
const forPeople = (f: PriceChecks["countries"][number]["counts"][number]) => f.topics.split(" ").includes("people");

/** Every text of the data files that a page prints, apart from names and quotes. */
export function dataTexts(): string[] {
  const [paid, home, checks] = [loadStep("getting-paid"), loadHome(), loadPriceChecks()];
  return [...new Set([
    ...paid.comparison.filter((s) => (METHOD as readonly string[]).includes(s.measure)).flatMap((s) => [s.national_definition, s.adjustment]),
    ...home.countries.flatMap((c) => [...(c.rate ? [c.rate.product] : []), c.typical_pay.who, ...c.rules.map((r) => r.source)]),
    ...checks.countries.flatMap((c) => [
      c.office, c.pay_check.who, ...(c.note ? [c.note] : []),
      ...[...c.counts, ...c.leaves_out].flatMap((f) => [f.label, ...(f.means ? [f.means] : [])]),
    ]),
  ])];
}

/** Stops the build, listing every text the data brings that a language has no entry for. */
export function requireDataTexts(L: PageLang) {
  const people = loadPriceChecks().countries.flatMap((c) => c.leaves_out.filter(forPeople).map((f) => f.label));
  const missing = [
    ...dataTexts().filter((t) => !Object.hasOwn(L.pages.data, t)),
    ...[...new Set(people)].filter((t) => !Object.hasOwn(L.t.inflation.people, t)),
  ];
  if (missing.length) {
    throw new Error(`The data brings ${missing.length} text(s) with no entry for "${L.code}". Add each to en.ts and to every language file:\n${missing.map((t) => `  ${JSON.stringify(t)}`).join("\n")}`);
  }
}

export function dataText(L: PageLang, text: string): string {
  const said = (L.pages.data as Record<string, string>)[text];
  if (said === undefined) throw new Error(`No "${L.code}" entry for the data text ${JSON.stringify(text)}`);
  return said;
}

const countries = <C extends { iso3: string; name: string }>(L: Lang, list: C[]) => list.map((c) => ({ ...c, name: nameOf(L, c.iso3) }));

export const sayJob = (L: PageLang) => ({ data, ...rest }: WireJobProps): WireJobProps => ({ ...rest, data: { ...data, countries: countries(L, data.countries) } });

export const sayPaid = (L: PageLang) => ({ data, home, checks, ...rest }: WirePaidProps): WirePaidProps => {
  const d = (text: string) => dataText(L, text);
  // The period carries its own "provisional", so no sentence of the calculator can leave it out.
  // A city without a price has no period; a few state fee pages carry no date ("undated", which the calculator words).
  const when = <T extends { period_label?: string | null; metric?: Metric }>(x: T): T => {
    if (!x.period_label || x.period_label === "undated") return x;
    return { ...x, metric: undefined, period_label: [L.f.period(x.period_label), ...(x.metric && lock(x.metric, x.period_label).is_provisional ? [L.t.paid.provisional] : [])].join(", ") };
  };
  return {
    ...rest,
    data: { ...data, countries: countries(L, data.countries) },
    home: {
      ...home,
      countries: countries(L, home.countries).map((c) => ({
        ...c,
        rules_checked: L.f.period(c.rules_checked),
        rate: c.rate && when({ ...c.rate, metric: lock(c.rate.metric, `${c.iso3} loan rate`), product: d(c.rate.product) }),
        typical_pay: when({ ...c.typical_pay, metric: lock(c.typical_pay.metric, `${c.iso3} typical pay`), who: d(c.typical_pay.who) }),
        tax_bands: c.tax_bands.map(when),
        take_home: c.take_home.map(when),
        savings_returns: c.savings_returns.map(when),
        cities: c.cities.map((x) => ({ ...when(x), rent: x.rent && { ...when(x.rent), estimate: !!x.rent.metric?.is_estimate }, costs: x.costs && when(x.costs), pay: x.pay && when(x.pay) })),
      })),
    },
    checks: {
      ...checks,
      countries: checks.countries.map((c) => ({
        ...c,
        office: d(c.office),
        counts: c.counts.map((f) => ({ ...f, means: f.means && d(f.means) })),
        leaves_out: c.leaves_out.map((f) => ({ ...f, means: f.means && d(f.means) })),
        pay_check: { ...c.pay_check, who: d(c.pay_check.who) },
      })),
    },
  };
};
