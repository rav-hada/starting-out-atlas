/**
 * The data-truth gate: every tab, for every country and language, is drawn to HTML and read back, and what it says is held
 * against the data files. Periods and marks are worked out here a second time, from the file's own points and the
 * calendar, and not with the site's helpers: a mistake in those must not agree with itself.
 * Run by scripts/verify-data.mjs (`npm run verify:data`). No browser and no network.
 */
import { createElement as h, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { CountryFlipCard } from "@/components/CountryFlipCard";
import JobStory from "@/components/JobStory";
import PaidStory from "@/components/PaidStory";
import { LangContext } from "@/i18n/react";
import { pageLang, sayJob, sayPaid, type PageLang } from "@/i18n/server";
import { LANGUAGES, type LangCode } from "@/i18n/languages";
import type { FullHomeFile, FullPriceChecks, FullStepFile, Metric } from "@/lib/data";
import { buildBuyFlipModel, buildInflationFlipModel, buildJobCountryFlipModel, buildJobOpeningsFlipModel, buildJobRateFlipModel, buildPayFlipModel, buildRentFlipModel, buyPriceChart, computeTrendScale, type CountryAgeSlice } from "@/lib/flipCard";
import { passport, type FigureId, type Passport } from "@/lib/passport";
import { packJob, packPaid, slimHome, slimChecks, unpackJob, unpackPaid } from "@/lib/slim";
import { OPENINGS, RATES } from "@/lib/step1";
import { MEASURE, changeChart } from "@/lib/step3";

export { verifyStatic } from "./static";

export interface Input {
  job: FullStepFile; paid: FullStepFile; home: FullHomeFile; checks: FullPriceChecks;
  /** The clean tables, parsed: name → rows. */
  clean: Record<string, Record<string, string>[]>;
}
type Series = FullStepFile["comparison"][number];
type Point = Series["points"][number];
/** The site's own list, English first: a new language is checked from its first day. */
const LANGS = LANGUAGES.map((l) => l.code);
type Code = LangCode;

/** "four quarters to …" in each language, written out here on purpose. A new language does not compile without its own. */
const YEAR_TO: Record<Code, string> = { en: "year to", de: "Jahr bis", es: "año hasta", fr: "12 mois à fin", it: "anno fino a", hi: "तक का साल" };
const FIELDS = { period_type: "string", period_label: "string", is_estimate: "boolean", is_provisional: "boolean", unit: "string", axis_baseline: "number" } as const;
/** A change this small, in percent, may take at most this share of the trend chart's height. */
export const SMALL = 4;
/** Bytes an island is sent for each country, with a little to spare. "Can I buy?" grew from five countries to
 * eighteen, fifteen of them with city prices (take-home pay, rules, rates and cities for each): about 9,900 a country;
 * the size of the home behind each city price (December 2026) adds about 150. */
const ISLAND_BUDGET = { job: 3300, paid: 10500 };
const BROKEN = /NaN|undefined|Infinity|∞|\[object/;
export const CLIFF = 0.14;

const plainText = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/[\u2060\u00ad]/g, "").replace(/[\s\u00a0\u202f]+/g, " ").trim();
const flat = (s: string) => s.replace(/[\u2060\u00ad]/g, "").replace(/[\s\u00a0\u202f]+/g, " ");
const months = Object.fromEntries(LANGS.map((l) => [l, Array.from({ length: 12 }, (_, m) => new Intl.DateTimeFormat(l, { month: "long", timeZone: "UTC" }).format(Date.UTC(2026, m, 15)).toLowerCase())])) as Record<Code, string[]>;
const monthsIn = (lang: Code, text: string) =>
  lang === "hi"
    ? (text.match(/[\p{L}\p{M}]{2,}/gu) ?? []).flatMap((w) => { const m = months.hi.indexOf(w); return m < 0 ? [] : [m + 1]; })
    : (text.toLowerCase().match(/\p{L}{3,}/gu) ?? []).flatMap((w) => { const m = months[lang].findIndex((x) => x.startsWith(w)); return m < 0 ? [] : [m + 1]; });

/** How a point's period is spelled: its own quarters, four quarters, a month or a year. */
export const spell = (p: { year: number; through?: string; since?: string }) =>
  p.since ? `${p.since}/${p.through}` : (p.through ?? String(p.year)).replace(/-Q4$/, "");

/** What is wrong with the words a period is given, or null. */
export function periodFault(lang: Code, period: string, label: string): string | null {
  const text = flat(label).trim();
  const [since, through] = period.split("/");
  const years: string[] = text.match(/\b(19|20)\d\d\b/g) ?? [];
  const found = monthsIn(lang, text);
  const says = (want: number[], how: string) => (want.length === found.length && want.every((m, i) => m === found[i]) ? null : `"${text}" does not name ${how}`);
  if (/^\d{4}(-\d\d)?$/.test(period) && !/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) return text === period ? null : `"${text}" should be the year ${period}`;
  const end = through ?? since;
  if (!years.includes(end.slice(0, 4))) return `"${text}" does not name the year ${end.slice(0, 4)}`;
  const q = (x: string) => Number(x.slice(-1)) * 3;
  const hasYearTo = text.toLowerCase().includes(YEAR_TO[lang].toLowerCase());
  if (through) return hasYearTo ? `"${text}" calls ${period} a full year` : says([q(since) - 2, q(through)], "its quarters");
  if (/-Q[1-3]$/.test(period)) return hasYearTo ? says([q(period)], "its last month") : `"${text}" does not say these are four quarters`;
  return says([Number(period.slice(5))], "its month");
}

/** What the file's own period makes of the metric's type. */
const typeOf = (period: string) => (period.includes("/") ? (period.split("/")[0] === period.split("/")[1] ? "quarter" : "quarters") : /-Q\d$/.test(period) ? "four_quarters" : /-(0[1-9]|1[0-2])$/.test(period) ? "month" : "year");

export function verify(input: Input): { errors: string[]; table: string[][]; drawn: number; languages: number } {
  const { job, paid, home, checks, clean } = input;
  const errors = new Map<string, number>();
  const fail = (text: string) => errors.set(text, (errors.get(text) ?? 0) + 1);

  // ---- 1. Every figure carries its six fields, and they agree with its own period.
  const whole = (what: string, metric: Metric | undefined | null, period?: string) => {
    let ok = true;
    for (const [field, kind] of Object.entries(FIELDS)) {
      const value = metric?.[field as keyof Metric];
      if (typeof value !== kind || value === "") { fail(`${what}: ${field} is missing`); ok = false; }
    }
    if (!ok || !metric) return;
    if (metric.axis_baseline !== (metric.unit === "index_2019" ? 100 : 0)) fail(`${what}: axis_baseline ${metric.axis_baseline} does not fit ${metric.unit}`);
    if (!period) return;
    if (metric.period_type !== typeOf(period)) fail(`${what}: ${period} is a ${typeOf(period)}, not "${metric.period_type}"`);
    const fault = periodFault("en", period, metric.period_label);
    if (fault) fail(`${what}: period_label ${fault}`);
  };
  /** A label of a home figure, without its machine period: a month, a year or a tax year, as it is printed. */
  const homeFigure = (what: string, x: { period_label?: string | null; metric?: Metric }) => {
    whole(what, x.metric);
    if (!x.metric?.period_label) return;
    // "January to March 2026" and "Jan–Mar 2026" are one period.
    const [said, meant] = [x.period_label ?? "", x.metric.period_label].map((t) => `${monthsIn("en", t).join("-")} ${(t.match(/\d{4}(-\d\d)?/g) ?? [t]).join()}`);
    if (said !== meant) fail(`${what}: "${x.period_label}" is not the metric's "${x.metric.period_label}"`);
    const named = monthsIn("en", x.metric.period_label).length;
    if (named !== { year: 0, month: 1, quarter: 2, quarters: 2, four_quarters: 1 }[x.metric.period_type]) fail(`${what}: "${x.metric.period_label}" is marked as a ${x.metric.period_type}`);
  };
  const tables = new Map<string, Record<string, string>[]>();
  for (const [name, rows] of Object.entries(clean)) if (name.startsWith("comparable_")) for (const r of rows) {
    const key = `${name}|${r.iso3}|${r.measure}`;
    tables.set(key, [...(tables.get(key) ?? []), r]);
  }
  const rounded = (a: number, b: number) => Math.abs(a - b) <= Math.max(0.006, Math.abs(b) * 1e-6);
  for (const file of [job, paid]) for (const s of file.comparison) {
    const what = `${s.country} ${s.measure}`;
    const last = s.points.at(-1)!;
    whole(what, s.metric, spell(last));
    if (s.metric && s.metric.is_estimate !== !!s.estimate) fail(`${what}: the metric and the series disagree on "estimate"`);
    if (s.metric && s.metric.is_provisional !== !!last.provisional) fail(`${what}: the metric and its newest point disagree on "provisional"`);
    if (s.new_survey) whole(`${what}, new survey`, s.new_survey.metric, spell(s.new_survey));
    // ---- 2. The clean table says the same.
    const rows = tables.get(`${s.clean_table.replace(/^.*\/|\.csv$/g, "")}|${s.country}|${s.measure}`) ?? [];
    for (const [p, m] of [[last, s.metric], ...(s.new_survey ? [[s.new_survey, s.new_survey.metric]] : [])] as [Point, Metric][]) {
      const row = rows.find((r) => Number(r.year) === p.year && (r.through || r.year) === (p.through ?? String(p.year)) && (r.since || "") === (p.since ?? "") && rounded(Number(r.value), p.value));
      if (!row) fail(`${what}: ${spell(p)} is not in ${s.clean_table} with this value and period`);
      else if (m && (row.estimate === "1") !== m.is_estimate) fail(`${what}: "estimate" is ${m.is_estimate} on the site and ${row.estimate} in ${s.clean_table}`);
      else if (m && (row.provisional === "1") !== m.is_provisional) fail(`${what}: "provisional" is ${m.is_provisional} on the site and ${row.provisional} in ${s.clean_table}`);
    }
  }
  for (const c of checks.countries) {
    const x = c.pay_check;
    whole(`${c.iso3} second pay count`, x.metric, spell({ year: Number(x.to_year), through: x.through, since: x.since }));
    const row = clean.pay_checks.find((r) => r.iso3 === c.iso3);
    if (x.metric && (row?.provisional === "1") !== x.metric.is_provisional) fail(`${c.iso3} second pay count: "provisional" is ${x.metric.is_provisional} on the site and ${row?.provisional} in pay_checks.csv`);
  }
  for (const c of home.countries) {
    if (c.rate) homeFigure(`${c.iso3} loan rate`, c.rate);
    homeFigure(`${c.iso3} typical pay`, c.typical_pay);
    const newest = clean.home_rates.filter((r) => r.iso3 === c.iso3).map((r) => r.date).sort().at(-1);
    const early = clean.home_rates.some((r) => r.iso3 === c.iso3 && r.date === newest && r.provisional === "1");
    if (c.rate?.metric && early !== c.rate.metric.is_provisional) fail(`${c.iso3} loan rate: "provisional" is ${c.rate.metric.is_provisional} on the site and ${early} in home_rates.csv`);
    for (const x of c.cities as (FullHomeFile["countries"][number]["cities"][number] & { metric?: Metric })[]) {
      if (x.value != null) homeFigure(`${c.iso3} ${x.name} price`, x);
      for (const [name, part] of [["rent", x.rent], ["pay", x.pay], ["costs", x.costs]] as const) if (part) homeFigure(`${c.iso3} ${x.name} ${name}`, part as { period_label: string; metric?: Metric });
    }
  }
  // Without its fields a figure cannot be drawn, so the pages are not tried.
  if (errors.size) return { errors: listed(errors), table: [], drawn: 0, languages: LANGS.length };

  // ---- 3. Ages: the tabs of one country speak of one group.
  const series = new Map([job, paid].flatMap((f) => f.comparison.map((s) => [`${s.country}|${s.measure}`, s] as const)));
  const of = (iso: string, measure: string) => series.get(`${iso}|${measure}`);
  for (const { iso3: iso } of paid.countries) {
    const ages = new Set(["nominal_pay_index_2019", "real_pay_index_2019", "rent_squeeze_index_2019", "housing_squeeze_index_2019", "payment_squeeze_index_2019"].flatMap((m) => of(iso, m)?.age ?? []));
    if (ages.size > 1) fail(`${iso}: My pay, renting and buying use pay of different ages: ${[...ages].join(", ")}`);
    const [rate, people] = [of(iso, "jobless_per_1000"), of(iso, "jobless_people")];
    // Two surveys ask from age 16. There 15-year-olds are in the 1,000 and count as not looking, which the page says.
    const from16 = rate?.age === "15-24" && people?.age === "16-24" && rate.min_age === 16;
    if (rate && people && rate.age !== people.age && !from16) fail(`${iso}: the rate and the head count of job seekers are of different ages`);
  }

  // ---- 4. What every tab prints, in every language.
  /** The marks a figure made of these series must carry over this period. */
  const marksOf = (iso: string, measures: string[], period: string) => {
    const parts = measures.flatMap((m) => of(iso, m) ?? []);
    return {
      // A share worked out here from two series is an estimate of ours, like every other rent figure.
      estimate: parts.some((s) => s.estimate) || (measures.includes("rent_index_2019") && measures.length > 1),
      provisional: parts.some((s) => s.points.some((p) => p.provisional && spell(p) === period)),
    };
  };
  const about = { notes: [], credits: [], sources: job.meta.sources.map(({ id, name, url }) => ({ id, name, url })), built: "" };
  const paidAbout = {
    notes: [],
    credits: [],
    sources: paid.meta.sources.map(({ id, name, url }) => ({ id, name, url })),
    secondPaySources: Object.fromEntries(checks.countries.map((c) => [c.iso3, { name: c.pay_check.source, url: c.pay_check.url }])),
    officeSources: Object.fromEntries(checks.countries.map((c) => [c.iso3, { name: c.office, url: c.office_url }])),
    built: "",
  };
  const newestYear = Math.max(...[job, paid].flatMap((f) => f.comparison.flatMap((s) => s.points.map((p) => p.year))));
  const isos = job.countries.map((c) => c.iso3);
  const stage = globalThis as { mine?: string; kept?: Record<string, unknown> };
  const seen = new Map<string, string>();
  const scales = new Map<string, { lo: number; hi: number; step: number }>();
  let drawn = 0;
  let card: Passport | undefined;
  for (const code of LANGS) {
    const L: PageLang = pageLang(code);
    const words = { estimate: L.t.job.estimated, provisional: L.t.paid.provisional };
    const draw = (el: ReactElement) => {
      drawn += 1;
      const html = renderToStaticMarkup(h(LangContext.Provider, { value: L }, el));
      // ---- 5. Whatever is drawn prints no broken value and no year after the newest in the data.
      const text = plainText(html);
      const broken = BROKEN.exec(text) ?? (code !== "de" ? /\bnull\b/.exec(text) : null);
      if (broken) fail(`${code}: a page prints "${text.slice(Math.max(0, broken.index - 30), broken.index + 30)}"`);
      for (const year of text.match(/\b20\d\d\b/g) ?? []) if (+year > newestYear) fail(`${code}: a page prints ${year}, later than any figure`);
      return html;
    };
    const pass = passport(L, job, paid, checks, home.countries.map((c) => c.iso3));
    card = code === "en" ? pass : card;
    const jobSent = packJob({ data: job, about, passport: pass }, sayJob(L));
    const paidSent = packPaid({ data: paid, home, checks, about: paidAbout, passport: pass }, sayPaid(L));
    // ---- 6. What an island is sent grows with the countries, not past a budget for each.
    if (code === "en") for (const [what, text, countries, budget] of [["Looking for work", jobSent, job.countries.length, ISLAND_BUDGET.job], ["Pay, renting and buying", paidSent, paid.countries.length, ISLAND_BUDGET.paid]] as const) {
      const bytes = Buffer.byteLength(JSON.stringify(text).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#39;").replace(/</g, "&lt;").replace(/>/g, "&gt;"));
      if (process.env.ISLAND_SIZE) console.log(what, Math.round(bytes / countries));
      if (bytes / countries > budget) fail(`${what}: ${Math.round(bytes / countries)} bytes per country are sent to the page, over the budget of ${budget}`);
    }

    /**
     * One row: its period in words, its marks, its axis. `measures` are the series its figure is made of. A figure that is
     * read back from a ratio (`beside`) has the ratio's period and marks; with `own` it keeps its own marks.
     */
    const readRow = (where: string, iso: string, html: string, measures: string[], all: boolean, { extra, year, beside, own, shared }: { extra?: Metric; year?: string; beside?: string; own?: boolean; shared?: { period: string; label: string } } = {}) => {
      const text = plainText(html);
      const shown = /data-period="([^"]*)">([^<]*)</.exec(html);
      const known = measures.flatMap((m) => of(iso, m)?.points ?? []).map(spell);
      const ratio = (beside && of(iso, beside)?.points.map(spell)) || [];
      const sources = measures.flatMap((m) => of(iso, m) ?? []);
      const fallbackPeriod = year ?? spell(sources[0]?.points.at(-1) ?? { year: 0 });
      const datedYearText = /^\d{4}$/.test(fallbackPeriod) && text.includes(fallbackPeriod);
      const useShared = !shown && !!shared && !datedYearText;
      const period = shown?.[1] ?? (useShared ? shared.period : fallbackPeriod);
      if (shown) {
        const fault = periodFault(code, period, plainText(shown[2]));
        if (fault) fail(`${where}: ${fault}`);
        if (!extra && !known.includes(period) && !ratio.includes(period)) fail(`${where}: shows ${period}, a period its data does not have`);
      } else if (useShared) {
        const fault = periodFault(code, shared.period, shared.label);
        if (fault) fail(`${where}: ${fault}`);
        if (!extra && !known.includes(period) && !ratio.includes(period)) fail(`${where}: shows ${period}, a period its data does not have`);
      } else if (!extra && (!/^\d{4}$/.test(period) || !text.includes(period))) fail(`${where}: does not say its figure is for ${period}`);
      const must = marksOf(iso, beside && !own && !known.includes(period) ? [beside] : measures, period);
      if (extra) { must.estimate ||= extra.is_estimate; must.provisional = extra.is_provisional || false; }
      const says = { estimate: all || (html.includes("data-age-mark") && text.includes(words.estimate)), provisional: html.includes("data-provisional") && text.includes(words.provisional) };
      for (const mark of ["estimate", "provisional"] as const) if (must[mark] !== says[mark]) fail(`${where}: ${must[mark] ? `does not say "${words[mark]}"` : `says "${words[mark]}", which its data does not`}`);
      const axis = /data-axis="(\d+)"/.exec(html)?.[1];
      const want = measures.some((m) => of(iso, m)?.metric.unit === "index_2019") ? "100" : "0";
      if (axis !== undefined && axis !== want) fail(`${where}: its axis starts from ${axis}, its data from ${want}`);
      // A bar of a value starts at 0 and is as long as its share of the scale; only My pay draws rises around a 0% line.
      const [split, bar] = [/data-split="([^"]*)"/.exec(html)?.[1], /data-bar="true"[^>]*transform:([^"]*)"/.exec(html)?.[1]];
      if (bar && !html.includes("data-increase=") && (!bar.startsWith("scaleX(") || Math.abs(Number(bar.slice(7, -1)) - Number(split)) > 1e-3)) fail(`${where}: its bar does not start at 0 or is not as long as its figure`);
      return `${period}|${must.estimate}|${must.provisional}|${/data-split="([^"]*)"/.exec(html)?.[1] ?? ""}`;
    };
    const rowsOf = (html: string) => html.split(/(?=<div role="listitem")/).slice(1);
    const attr = (html: string, name: string) => new RegExp(`^[^>]*\\b${name}="([^"]*)"`).exec(html)?.[1];
    const panel = (html: string, id: string) => html.split('<div role="tabpanel" ').find((p) => p.startsWith(`id="panel-${id}"`)) ?? "";
    /** In every language the same figures, over the same periods, with the same marks. */
    const same = (where: string, signature: string) => {
      if (code === "en") seen.set(where, signature);
      else if (seen.get(where) !== signature) fail(`${code} ${where}: other figures, periods or marks than in English`);
    };
    const allEstimates = (html: string) => html.includes("data-all-estimates") && plainText(html).includes(flat(L.t.common.allEstimates));

    const chart = (where: string, html: string, measures: (iso: string, row: string) => { from: string[]; extra?: Metric }, newest: (iso: string) => string[]) => {
      const all = allEstimates(html);
      const sharedMatch = /data-shared-period="([^"]*)" data-shared-period-label="([^"]*)"/.exec(html);
      const shared = sharedMatch ? { period: sharedMatch[1], label: plainText(sharedMatch[2]) } : undefined;
      const met = new Set<string>();
      const parts = rowsOf(html).map((row) => {
        const iso = attr(row, "data-row") ?? attr(row, "data-other")!;
        met.add(iso);
        const second = attr(row, "data-second") === "true";
        const { from, extra } = measures(iso, row);
        const read = readRow(`${code} ${where}, ${iso}${second ? " second count" : ""}`, iso, row, from, all, { extra, shared });
        const [period] = read.split("|");
        const want = newest(iso);
        if (!second && want.length && !want.includes(period)) fail(`${code} ${where}, ${iso}: shows ${period}, newest is ${want.join(" or ")}`);
        return `${iso}${second}${read}`;
      });
      if (!parts.length) fail(`${code} ${where}: no rows were drawn`);
      return { signature: parts.sort().join(), met };
    };
    const onlyMeasure = (m: string) => ({ from: () => ({ from: [m] }), newest: (iso: string) => (of(iso, m)?.points ?? []).slice(-1).map(spell) });
    /** Pay set against a cost is a series of its own in the file, with its own periods and marks. */
    const RATIO: Record<Exclude<FigureId, "job">, (iso: string) => string> = {
      pay: () => "real_pay_index_2019", rent: () => "rent_squeeze_index_2019", buy: (iso) => (of(iso, "payment_squeeze_index_2019") ? "payment_squeeze_index_2019" : "housing_squeeze_index_2019"),
    };
    /** India's rents are of towns only, so the file has no ratio: the chart sets the two series against each other. */
    const made = (iso: string, ratio: string) => (of(iso, ratio) ? [ratio] : ["nominal_pay_index_2019", "rent_index_2019"]);
    const payChart = (ratio: (iso: string) => string) => ({
      from: (iso: string, row: string) => ({ from: made(iso, ratio(iso)), ...(attr(row, "data-second") === "true" ? { extra: checks.countries.find((c) => c.iso3 === iso)!.pay_check.metric } : {}) }),
      newest: (iso: string) => {
        const [a, b] = made(iso, ratio(iso)).map((m) => (of(iso, m)?.points ?? []).map(spell));
        return a.filter((p) => !b || b.includes(p)).slice(-1);
      },
    });
    const spec = { pay: payChart(RATIO.pay), renting: payChart(RATIO.rent), buying: payChart(RATIO.buy) };

    for (const iso of isos) {
      stage.mine = iso;
      stage.kept = {};
      const jobs = draw(h(JobStory, { packed: jobSent }));
      // Pay & living and Own a home: two pages, one island. The reader's own pay is a step at the foot of Pay.
      const payPage = draw(h(PaidStory, { packed: paidSent, chapter: "pay" }));
      const [beforeStep, fromStep = ""] = payPage.split("data-pay-step");
      const stepEnd = fromStep.indexOf('<div role="tabpanel" ');
      const ownPay = stepEnd < 0 ? fromStep : fromStep.slice(0, stepEnd);
      const money = beforeStep + (stepEnd < 0 ? "" : fromStep.slice(stepEnd)) + draw(h(PaidStory, { packed: paidSent, chapter: "home" }));
      const TAB: Record<string, string> = { renting: "rent", buying: "home-price", inflation: "prices" };
      // Looking for work, open jobs.
      for (const [id, measure] of [["job-hunting", "jobless_per_1000"], ["open-jobs", "seekers_per_100_openings"]] as const) {
        const { from, newest } = onlyMeasure(measure);
        const got = chart(`${id} (${iso})`, panel(jobs, id), from, newest);
        same(`${id} (${iso})`, got.signature);
        if (of(iso, measure) && !got.met.has(iso)) fail(`${code} ${id}: ${iso} has data and no row`);
      }
      if (iso === "IND") {
        const said = plainText(panel(jobs, "job-hunting"));
        const extra = of("IND", "jobless_per_1000")?.new_survey;
        const line = extra && said.slice(Math.max(0, said.indexOf(flat(L.t.job.newSurvey({ country: "", when: "\u0000", value: "\u0000", per: "\u0000", ages: "\u0000" }).split("\u0000")[0]).trim())));
        if (extra) {
          if (extra.metric.is_estimate && !line!.includes(words.estimate)) fail(`${code} job-hunting, IND new survey: does not say "${words.estimate}"`);
          const [, last] = spell(extra).split("/");
          if (last && !monthsIn(code, line!).includes(Number(last.slice(-1)) * 3)) fail(`${code} job-hunting, IND new survey: does not name its quarter`);
        }
      }
      // Jobs in your country.
      const BLOCK: Record<string, string[]> = { jobless_per_1000: ["jobless_people", "jobless_per_1000"], jobless_per_1000_25_34: ["jobless_people_25_34", "jobless_per_1000_25_34"], together: ["jobless_people", "jobless_people_25_34"], everyone: ["jobless_people_all_ages"], jobs: ["job_openings"] };
      const mine = panel(jobs, "your-country");
      const blocks = mine.split('<div class="mt-g6">').flatMap((section) => {
        const sharedMatch = /data-shared-period="([^"]*)" data-shared-period-label="([^"]*)"/.exec(section);
        const shared = sharedMatch ? { period: sharedMatch[1], label: plainText(sharedMatch[2]) } : undefined;
        return rowsOf(section).filter((r) => r.includes("data-badge")).map((row) => {
          const id = attr(row, "data-measure-row")!;
          return id + readRow(`${code} jobs in your country, ${iso} ${id}`, iso, row, BLOCK[id], false, { beside: "seekers_per_100_openings", shared });
        });
      });
      same(`jobs in your country, ${iso}`, blocks.join());
      // Pay, renting, buying.
      for (const [id, { from, newest }] of Object.entries(spec)) {
        const got = chart(`${id} (${iso})`, panel(money, TAB[id] ?? id), from, newest);
        same(`${id} (${iso})`, got.signature);
        const age = of(iso, "nominal_pay_index_2019")?.age;
        const row = rowsOf(panel(money, TAB[id] ?? id)).find((r) => attr(r, "data-row") === iso && attr(r, "data-second") === "false");
        if (row && age && /^\d/.test(age) && !plainText(row).includes(age.replace("-", "–"))) fail(`${code} ${id}, ${iso}: does not say its pay is of ages ${age}`);
        if (row && age && !/^\d/.test(age) && /\d\d–\d\d/.test(plainText(/data-who="[^"]*">(.*?)<\/span>/.exec(row)?.[1] ?? ""))) fail(`${code} ${id}, ${iso}: names an age, its pay is of ${age}`);
      }
      // Living costs, year by year.
      const costs = panel(money, "prices");
      same(`inflation, ${iso}`, rowsOf(costs).map((row) => readRow(`${code} inflation, ${iso} ${attr(row, "data-row")}`, iso, row, ["cpi_index_2019"], false, { year: attr(row, "data-row") })).join());
      // My pay.
      const own = ownPay;
      const RISE: Record<string, string[]> = { own: ["nominal_pay_index_2019"], costs: ["cpi_index_2019"], rent: ["rent_index_2019"], homes: [of(iso, "payment_squeeze_index_2019") ? "payment_index_2019" : "house_price_index_2019"] };
      const rises = rowsOf(own).filter((r) => r.includes("data-axis")).map((row) => {
        const id = attr(row, "data-increase")!;
        const extra = id === "second" ? checks.countries.find((c) => c.iso3 === iso)!.pay_check.metric : undefined;
        return id + readRow(`${code} my pay, ${iso} ${id}`, iso, row, RISE[id] ?? ["nominal_pay_index_2019"], false, { extra, beside: id === "own" || id === "costs" ? RATIO.pay(iso) : id === "rent" ? RATIO.rent(iso) : RATIO.buy(iso), own: id !== "own" });
      });
      if (rises.length < 2) fail(`${code} my pay, ${iso}: its bars were not drawn`);
      same(`my pay, ${iso}`, rises.join());
      const early = rises.some((r) => r.startsWith("own") && r.split("|")[2] === "true");
      if (early !== plainText(own.split("data-increases")[0]).includes(flat(L.t.paid.provisionalNote))) fail(`${code} my pay, ${iso}: the answer ${early ? "leaves out" : "wrongly has"} the provisional note`);

      // The V2 CountryFlipCard, once for each figure that can lead it.
      const figures = pass.countries.find((c) => c.iso === iso)!;
      const MADE: Record<FigureId, string[]> = { job: ["jobless_per_1000"], pay: [RATIO.pay(iso)], rent: made(iso, RATIO.rent(iso)), buy: [RATIO.buy(iso)] };
      const needs = (id: FigureId) => {
        const x = figures[id]!;
        const must = marksOf(iso, MADE[id], x.through);
        // Two pay counts that disagree are both on the card.
        if (x.differ) must.provisional ||= checks.countries.find((c) => c.iso3 === iso)!.pay_check.metric.is_provisional;
        return must;
      };
      const jobUnpackedForCard = unpackJob(jobSent);
      const paidUnpackedForCard = unpackPaid(paidSent);
      const ratedForCard = home.countries.map((c) => c.iso3);
      for (const lead of ["job", "pay", "rent", "buy"] as const) {
        const model =
          lead === "job"
            ? buildJobRateFlipModel(L, jobUnpackedForCard.data, jobUnpackedForCard.about, iso, "jobless_per_1000").model
            : lead === "pay"
              ? buildPayFlipModel(L, paidUnpackedForCard.data, paidUnpackedForCard.checks, paidUnpackedForCard.about, iso, "pay").model
              : lead === "rent"
                ? buildRentFlipModel(L, paidUnpackedForCard.data, paidUnpackedForCard.checks, paidUnpackedForCard.about, iso).model
                : buildBuyFlipModel(L, paidUnpackedForCard.data, paidUnpackedForCard.checks, paidUnpackedForCard.about, iso, ratedForCard, "loan", "buying").model;
        const html = draw(
          h(CountryFlipCard, {
            model,
            countries: lead === "job" ? jobUnpackedForCard.data.countries : paidUnpackedForCard.data.countries,
            onCountryChange: () => {},
            flipped: false,
            onFlippedChange: () => {},
            scrubbedIndex: null,
            onScrubChange: () => {},
            detailsOpen: false,
            detailsId: `flip-details-${lead}`,
            onToggleDetails: () => {},
          }),
        );
        const x = figures[lead];
        const where = `${code} card (${lead}), ${iso}`;
        if (!x) { if (!html.includes("data-no-figure")) fail(`${where}: does not say there is no figure`); continue; }
        const must = needs(lead);
        const [frontHtml, backHtml = ""] = html.split("data-flip-back");
        const front = plainText(frontHtml);
        const periodFront = plainText(/class="flip-period-latest">(.*?)<\/span>/.exec(frontHtml)?.[1] ?? /data-flip-period[^>]*>(.*?)<\/p>/.exec(frontHtml)?.[1] ?? "");
        const periodErr = periodFault(code, x.through.replace(/-Q4$/, ""), periodFront);
        if (periodErr) fail(`${where}: front period: ${periodErr}`);
        const saysProvisional = frontHtml.includes("data-provisional") && front.includes(flat(words.provisional));
        if (must.provisional !== saysProvisional) fail(`${where}: ${must.provisional ? "leaves out" : "wrongly has"} the provisional note`);
        const saysEstimate = frontHtml.includes("data-age-mark") && front.includes(flat(words.estimate));
        if (must.estimate !== saysEstimate) fail(`${where}: ${must.estimate ? "does not say it is an estimate" : "says it is an estimate, which its data does not"}`);
        const subtitle = plainText(/data-flip-subtitle[^>]*>(.*?)<\/p>/.exec(frontHtml)?.[1] ?? "");
        if (lead === "job" && !of(iso, "jobless_per_1000")!.age.split("-").every((n) => new RegExp(`\\b${n}\\b`).test(subtitle))) fail(`${where}: its ages are not those of its data`);
        const trendPeriodMatch = /data-trend-period[^>]*>(.*?)<\/span>/.exec(backHtml);
        if (trendPeriodMatch) {
          const endFault = periodFault(code, x.through.replace(/-Q4$/, ""), plainText(trendPeriodMatch[1]));
          if (endFault) fail(`${where}: the back trend period: ${endFault}`);
        }
        // ---- 5. The trend graph scale: in proportion, and no small change drawn as a cliff.
        const { yMin, yMax } = computeTrendScale(model.points, model.baselineValue, model.scaleMode, model.tone === "same");
        const span = Math.max(yMax - yMin, 1e-9);
        const pairs = model.points.flatMap((p) => (p.value === null ? [] : [[p.value, (p.value - yMin) / span] as const]));
        const [lo, hi] = [Math.min(...pairs.map(([v]) => v)), Math.max(...pairs.map(([v]) => v))];
        let step = 0;
        for (const [a, ha] of pairs) for (const [b, hb] of pairs) {
          if ((a - b) * (ha - hb) < -1e-9 || (a !== b && Math.abs(ha - hb) < 1e-9 && hi !== lo)) fail(`${where}: the points of ${a} and ${b} are not in order`);
          const percent = (100 * Math.abs(a - b)) / Math.max(Math.abs(a), Math.abs(b), 1e-9);
          if (percent > 0 && percent <= SMALL) {
            step = Math.max(step, Math.abs(ha - hb));
            if (Math.abs(ha - hb) > CLIFF) fail(`${where}: a change of ${percent.toFixed(1)}% (${a} to ${b}) takes ${Math.round(100 * Math.abs(ha - hb))}% of the trend chart's height`);
          }
        }
        if (code === "en") scales.set(`${iso} ${lead}`, { lo, hi, step });
        same(`card (${lead}), ${iso}`, [model.points.map((p) => p.value).join(), x.through, pairs.map(([, hVal]) => hVal.toFixed(4)).join()].join("|"));
      }
      // One figure, one period: the card and the chart.
      if (figures.job && !plainText(panel(jobs, "job-hunting")).includes(figures.job.value)) fail(`${code} ${iso}: the card's ${figures.job.value} is not on the chart`);
    }
    // ---- 4b. Flip Card Details sources: all 144 country views checked against raw source_ids.
    if (code === "en") {
      const jobUnpacked = unpackJob(jobSent);
      const rawSourceMeta = new Map(job.meta.sources.map((s) => [s.id, s]));
      const expectedSourcesFor = (rawSeriesList: Series[], hasFigure: boolean): string[] => {
        if (!hasFigure) return [];
        const ids = new Set(rawSeriesList.flatMap((s) => [...s.source_ids, ...(s.extra_source_ids ?? [])]));
        const usesUn = rawSeriesList.some((s) => !!s.uses_un_population);
        const keys = new Set<string>();
        for (const id of ids) {
          const src = rawSourceMeta.get(id);
          if (src) keys.add(`${src.name}|${src.url}`);
        }
        if (usesUn) keys.add(`${L.t.unPopulationFull}|https://population.un.org/wpp/`);
        return [...keys].sort();
      };
      const AGE_SLICES: readonly CountryAgeSlice[] = ["15-24", "25-34", "15-34"];
      for (const iso of isos) {
        for (const r of RATES) {
          const { model } = buildJobRateFlipModel(L, jobUnpacked.data, jobUnpacked.about, iso, r.id);
          const rawS = of(iso, r.id);
          const want = expectedSourcesFor(rawS ? [rawS] : [], model.heroValue !== null);
          const got = model.details.sources.map((s) => `${s.name}|${s.url}`).sort();
          if (got.join(";;") !== want.join(";;")) fail(`flip sources (${iso} ${r.id}): got [${got.join(", ")}], expected [${want.join(", ")}]`);
        }
        {
          const { model } = buildJobOpeningsFlipModel(L, jobUnpacked.data, jobUnpacked.about, iso);
          const rawOpen = of(iso, OPENINGS);
          const rawAll = of(iso, "jobless_people_all_ages");
          const want = expectedSourcesFor([rawOpen, rawAll].filter((x): x is Series => !!x), model.heroValue !== null);
          const got = model.details.sources.map((s) => `${s.name}|${s.url}`).sort();
          if (got.join(";;") !== want.join(";;")) fail(`flip sources (${iso} openings): got [${got.join(", ")}], expected [${want.join(", ")}]`);
          if (rawOpen?.source_ids.includes("mhlw_openings")) {
            const statusRow = model.details.rows.find((row) => row.label === L.t.flip.metaLabels.status);
            if (statusRow?.value === L.t.flip.statusOfficial) fail(`flip status (${iso} openings): MHLW job-centre records mislabelled as "${L.t.flip.statusOfficial}"`);
          }
        }
        for (const slice of AGE_SLICES) {
          const { model } = buildJobCountryFlipModel(L, jobUnpacked.data, jobUnpacked.about, iso, slice);
          const rawYoung = of(iso, "jobless_people");
          const rawOlder = of(iso, "jobless_people_25_34");
          const usedRaw = (slice === "15-24" ? [rawYoung] : slice === "25-34" ? [rawOlder] : [rawYoung, rawOlder]).filter((x): x is Series => !!x && x.comparable);
          const want = expectedSourcesFor(usedRaw, model.heroValue !== null);
          const got = model.details.sources.map((s) => `${s.name}|${s.url}`).sort();
          if (got.join(";;") !== want.join(";;")) fail(`flip sources (${iso} country:${slice}): got [${got.join(", ")}], expected [${want.join(", ")}]`);
        }
      }
    }
    // ---- 4c. Phase 2 Flip Card Details sources: all 18 countries across Pay, Rent, Inflation, and Buy (loan/price).
    if (code === "en") {
      const paidUnpacked = unpackPaid(paidSent);
      const rawPaidMeta = new Map(paid.meta.sources.map((s) => [s.id, s]));
      const rated = home.countries.map((c) => c.iso3);
      const checkPaidSources = (
        where: string,
        gotSources: { name: string; url: string }[],
        rawSeriesList: (Series | undefined)[],
        hasFigure: boolean,
        opts: { secondPayIso?: string; officeIso?: string } = {},
      ) => {
        const wantKeys = new Set<string>();
        if (hasFigure) {
          for (const s of rawSeriesList) {
            if (!s) continue;
            for (const id of [...s.source_ids, ...(s.extra_source_ids ?? [])]) {
              const src = rawPaidMeta.get(id);
              if (src) wantKeys.add(`${src.name}|${src.url}`);
            }
          }
          if (opts.secondPayIso) {
            const second = checks.countries.find((c) => c.iso3 === opts.secondPayIso)?.pay_check;
            if (second) wantKeys.add(`${second.source}|${second.url}`);
          }
          if (opts.officeIso) {
            const office = checks.countries.find((c) => c.iso3 === opts.officeIso);
            if (office) wantKeys.add(`${office.office}|${office.office_url}`);
          }
        }
        const want = [...wantKeys].sort();
        const got = gotSources.map((s) => `${s.name}|${s.url}`).sort();
        if (got.join(";;") !== want.join(";;")) fail(`${where}: got [${got.join(", ")}], expected [${want.join(", ")}]`);
      };
      const hasSecondInChart = (id: "pay" | "rent" | "buy", iso: string) =>
        changeChart(L, paidUnpacked.data, id, paidUnpacked.checks, iso, rated).groups.find((g) => g.id === "mine")?.rows.some((r) => r.second) ?? false;
      for (const iso of paid.countries.map((c) => c.iso3)) {
        const paySeries = of(iso, MEASURE.pay);
        const cpiSeries = of(iso, MEASURE.cpi);
        const rentSeries = of(iso, MEASURE.rentIndex);
        const houseSeries = of(iso, MEASURE.house);
        const paymentSeries = of(iso, MEASURE.payment);
        const rateSeries = of(iso, MEASURE.mortgageRate);

        const payModel = buildPayFlipModel(L, paidUnpacked.data, paidUnpacked.checks, paidUnpacked.about, iso, "pay").model;
        checkPaidSources(`flip sources (${iso} pay)`, payModel.details.sources, [paySeries, cpiSeries], payModel.heroValue !== null, {
          secondPayIso: hasSecondInChart("pay", iso) ? iso : undefined,
        });

        const rentModel = buildRentFlipModel(L, paidUnpacked.data, paidUnpacked.checks, paidUnpacked.about, iso).model;
        checkPaidSources(`flip sources (${iso} rent)`, rentModel.details.sources, [paySeries, rentSeries], rentModel.heroValue !== null, {
          secondPayIso: hasSecondInChart("rent", iso) ? iso : undefined,
        });

        for (const view of ["costs", "countries"] as const) {
          const infModel = buildInflationFlipModel(L, paidUnpacked.data, paidUnpacked.checks, paidUnpacked.about, iso, view).model;
          checkPaidSources(`flip sources (${iso} inflation:${view})`, infModel.details.sources, [cpiSeries], infModel.heroValue !== null, {
            officeIso: iso,
          });
        }

        const buyLoanModel = buildBuyFlipModel(L, paidUnpacked.data, paidUnpacked.checks, paidUnpacked.about, iso, rated, "loan", "buying").model;
        const loanPriceOnly = !of(iso, MEASURE.paymentSqueeze);
        checkPaidSources(
          `flip sources (${iso} buy:loan)`,
          buyLoanModel.details.sources,
          [paySeries, houseSeries, ...(loanPriceOnly ? [] : [paymentSeries, rateSeries])],
          buyLoanModel.heroValue !== null,
          { secondPayIso: hasSecondInChart("buy", iso) ? iso : undefined },
        );

        const buyPriceModel = buildBuyFlipModel(L, paidUnpacked.data, paidUnpacked.checks, paidUnpacked.about, iso, rated, "price", "buying").model;
        const priceHasSecond = buyPriceChart(L, paidUnpacked.data, paidUnpacked.checks, iso).groups.find((g) => g.id === "mine")?.rows.some((r) => r.second) ?? false;
        checkPaidSources(`flip sources (${iso} buy:price)`, buyPriceModel.details.sources, [paySeries, houseSeries], buyPriceModel.heroValue !== null, {
          secondPayIso: priceHasSecond ? iso : undefined,
        });
      }
    }
    // The other choices of "Looking for work".
    stage.mine = "DEU";
    for (const measure of ["jobless_per_1000_25_34", "long_jobless_per_1000", "neet_per_1000"]) {
      stage.kept = { measure };
      const { from, newest } = onlyMeasure(measure);
      same(`job-hunting, ${measure}`, chart(`job-hunting, ${measure}`, panel(draw(h(JobStory, { packed: jobSent })), "job-hunting"), from, newest).signature);
    }
    stage.kept = {};
    // Can I buy?: every sentence of the calculator takes its period from these labels, so the mark must be in them.
    const said = sayPaid(L)({ data: paid, home: slimHome(home), checks: slimChecks(checks), about, passport: pass }).home;
    home.countries.forEach((c, i) => {
      const now = said.countries[i];
      const pairs: [string, { period_label: string; metric: Metric }, string][] = [...(c.rate && now.rate ? [["loan rate", c.rate, now.rate.period_label] as [string, { period_label: string; metric: Metric }, string]] : []), ["typical pay", c.typical_pay, now.typical_pay.period_label],
        ...c.cities.flatMap((x, j) => (x.pay ? [[`${x.name} pay`, x.pay, now.cities[j].pay!.period_label] as [string, { period_label: string; metric: Metric }, string]] : []))];
      for (const [name, raw, label] of pairs) {
        const where = `${code} can I buy, ${c.iso3} ${name}`;
        if (label.includes(words.provisional) !== raw.metric.is_provisional) fail(`${where}: "${label}" ${raw.metric.is_provisional ? "leaves out" : "wrongly has"} "${words.provisional}"`);
        if (!label.includes(raw.period_label.match(/\d{4}/)![0])) fail(`${where}: "${label}" is not ${raw.period_label}`);
        if (monthsIn(code, label.replace(words.provisional, "")).join() !== monthsIn("en", raw.period_label).join()) fail(`${where}: "${label}" does not name the month of ${raw.period_label}`);
      }
    });
  }
  return { errors: listed(errors), table: audit(input, of, scales, card!), drawn, languages: LANGS.length };
}

/** The same fault for every reader's country is one line, with a count. */
function listed(errors: Map<string, number>): string[] {
  const out = new Map<string, number>();
  for (const [text, n] of errors) { const key = text.replace(/ \([A-Z]{3}\)/, ""); out.set(key, (out.get(key) ?? 0) + n); }
  return [...out].map(([text, n]) => (n > 1 ? `${text} (${n} times)` : text));
}

/** One line per country, for a person: periods, marks, ages and the small charts' ranges. */
function audit({ job, home, checks }: Input, of: (iso: string, measure: string) => Series | undefined, scales: Map<string, { lo: number; hi: number; step: number }>, card: Passport): string[][] {
  const num = (v: number) => v.toLocaleString("en", { maximumFractionDigits: 1 });
  return job.countries.map(({ iso3: iso, name }) => {
    const label = (m: string) => of(iso, m)?.metric.period_label;
    const grouped = (pairs: [string, string | undefined][]) => {
      const by = new Map<string, string[]>();
      for (const [what, text] of pairs) if (text) by.set(text, [...(by.get(text) ?? []), what]);
      return [...by].map(([text, what]) => `${what.join(", ")}: ${text}`).join("<br>");
    };
    const loan = of(iso, "payment_squeeze_index_2019") ?? of(iso, "housing_squeeze_index_2019");
    const homes = home.countries.find((c) => c.iso3 === iso);
    const fresh = of(iso, "jobless_per_1000")?.new_survey;
    const check = checks.countries.find((c) => c.iso3 === iso)!.pay_check;
    const periods = grouped([
      ["Looking for work", label("jobless_per_1000")], ["new survey", fresh?.metric.period_label], ["Open jobs", label("seekers_per_100_openings")], ["Pay", label("real_pay_index_2019")],
      ["Renting", label("rent_squeeze_index_2019")], ["Buying", loan?.metric.period_label], ["second pay count", check.metric.period_label], ["Can I buy: loan rate", homes?.rate?.period_label], ["Can I buy: pay", homes?.typical_pay.period_label],
    ]);
    const all: [string, Metric | undefined][] = [
      ["job seekers", of(iso, "jobless_per_1000")?.metric], ["new survey", fresh?.metric], ["open jobs", of(iso, "seekers_per_100_openings")?.metric], ["pay", of(iso, "nominal_pay_index_2019")?.metric],
      ["living costs", of(iso, "cpi_index_2019")?.metric], ["rents", of(iso, "rent_index_2019")?.metric], ["second pay count", check.metric], ["loan rate", homes?.rate?.metric], ["typical pay", homes?.typical_pay.metric],
    ];
    const having = (flag: "is_estimate" | "is_provisional") => all.filter(([, m]) => m?.[flag]).map(([what]) => what).join(", ");
    const flags = [`estimate: ${[having("is_estimate"), "renting, buying"].filter(Boolean).join(", ")}`, ...(having("is_provisional") ? [`provisional: ${having("is_provisional")}`] : [])].join("<br>");
    const age = (m: string) => of(iso, m)?.age.replace("-", "–");
    const from16 = of(iso, "jobless_per_1000")?.min_age === 16;
    const ages = [`Looking for work: ${age("jobless_per_1000") ?? "none"}${from16 ? " (asked from 16)" : ""}`, `Your country: ${[age("jobless_people"), age("jobless_people_25_34")].filter(Boolean).join(" and ") || "none"}`, `Open jobs: ${age("seekers_per_100_openings") ?? "none"}`,
      `Pay, Renting, Buying: ${age("nominal_pay_index_2019")}`, `second pay count: ${check.who}`, ...(homes ? [`Can I buy: ${homes.typical_pay.age.replace("-", "–")}`] : [])].join("<br>");
    const mine = card.countries.find((c) => c.iso === iso)!;
    const SHORT = { job: "job seekers per 1,000", pay: "pay of 1,000 against costs", rent: "rent, % of pay", buy: mine.buy?.priceOnly ? "price, years of pay" : "loan, % of pay" } as const;
    const range = (["job", "pay", "rent", "buy"] as const).flatMap((id) => { const s = scales.get(`${iso} ${id}`); return s ? [`${SHORT[id]} ${num(s.lo)} to ${num(s.hi)}`] : []; });
    const step = Math.max(0, ...(["job", "pay", "rent", "buy"] as const).map((id) => scales.get(`${iso} ${id}`)?.step ?? 0));
    return [name, periods, flags, ages, `${range.join("<br>")}<br>pass: a change up to ${SMALL}% takes at most ${Math.round(100 * step)}% of the height`];
  });
}
