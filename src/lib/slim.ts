/**
 * What the two chart islands are sent. The pages cut the checked files down to what the browser code reads and pack them,
 * with the notes and credits, into one string; the island unpacks it. tests/site/slim.test.ts proves that every chart
 * function gives the same answers from this as from the full files.
 *
 * A component that starts to read a field not kept here must add it here and to that test.
 * This file reaches the browser, so it imports no data and no schema.
 */
import type { Coverage, HomeFile, Metric, PackedMetric, PriceChecks, StepFile } from "./data";
import { takeHomeRegion } from "./home";
import { packMetric, readMetric } from "./metric";
import type { Passport } from "./passport";
import { OPENINGS, RATES } from "./step1";
import { MEASURE } from "./step3";
import type { About } from "./story";

const JOB_MEASURES: string[] = [...RATES.map((r) => r.id), OPENINGS, "jobless_people", "jobless_people_25_34", "jobless_people_all_ages", "job_openings"];
const PAID_MEASURES: string[] = Object.values(MEASURE);

const packPacked = (m: PackedMetric, what: string): string =>
  typeof m === "string" ? m : packMetric(m as Metric, what);

function slimCoverage(c: Coverage): Coverage | undefined {
  const out: Coverage = {
    state: c.state,
    ...(c.reason ? { reason: c.reason } : {}),
    ...(c.source ? { source: c.source } : {}),
    ...(c.until != null ? { until: c.until } : {}),
  };
  return out.state === "live" && !out.reason && !out.source && out.until === undefined ? undefined : out;
}

type WireComparison = Omit<StepFile["comparison"][number], "coverage"> & { coverage?: Coverage };
export type WireStepFile = Omit<StepFile, "comparison"> & { comparison: WireComparison[] };
type WireHomeCountry = Omit<HomeFile["countries"][number], "coverage"> & { coverage?: Coverage };
export type WireHomeFile = Omit<HomeFile, "countries"> & { countries: WireHomeCountry[] };

function restoreStep(data: WireStepFile): StepFile {
  return {
    ...data,
    comparison: data.comparison.map((s) => ({
      ...s,
      coverage: s.coverage ?? { state: "live" },
    })),
  };
}

function restoreHome(home: WireHomeFile): HomeFile {
  return {
    ...home,
    countries: home.countries.map((c) => ({
      ...c,
      coverage: c.coverage ?? { state: "live" },
    })),
  };
}

/**
 * The countries, and the figures of the given measures from 2019 on. A point's note is kept only where it marks a break.
 * Everything else in the file is read by the pages alone, while the site is built.
 */
function slimStep(data: StepFile, measures: string[]): WireStepFile {
  return {
    meta: { sources: [] },
    countries: data.countries,
    comparison: data.comparison
      .filter((s) => measures.includes(s.measure))
      .map((s) => {
        const cov = slimCoverage(s.coverage);
        return {
          measure: s.measure,
          country: s.country,
          age: s.age,
          source_ids: s.source_ids,
          ...(s.extra_source_ids?.length ? { extra_source_ids: s.extra_source_ids } : {}),
          comparable: s.comparable,
          ...(cov ? { coverage: cov } : {}),
          ...(s.geo_scope ? { geo_scope: s.geo_scope } : {}),
          ...(s.min_age ? { min_age: s.min_age } : {}),
          ...(s.uses_un_population ? { uses_un_population: true as const } : {}),
          // Sent only when true, to save bytes: in the browser, no `estimate` means false.
          ...(s.estimate ? { estimate: true } : {}),
          ...(s.survey_changed ? { survey_changed: s.survey_changed } : {}),
          metric: packPacked(s.metric, `${s.country} ${s.measure}`),
          ...(s.new_survey
            ? {
                new_survey: {
                  ...only(s.new_survey, "year", "value", "through", "since", "note"),
                  ...(s.new_survey.age ? { age: s.new_survey.age } : {}),
                  metric: packPacked(s.new_survey.metric, `${s.country} new survey`),
                },
              }
            : {}),
          // A calendar year needs no `through`: the year says it.
          points: s.points.filter((p) => p.year >= 2019).map((p) => ({
            year: p.year,
            value: p.value,
            ...(p.through && (p.since || (p.through !== String(p.year) && p.through !== `${p.year}-Q4`)) ? { through: p.through } : {}),
            ...(p.since ? { since: p.since } : {}),
            ...(p.pay_index != null ? { pay_index: p.pay_index, cost_index: p.cost_index, ...(p.base_through && p.base_through !== "2019" ? { base_through: p.base_through } : {}) } : {}),
            ...(p.note?.startsWith("Break") ? { note: "Break" } : {}),
            ...(p.provisional ? { provisional: true } : {}),
          })),
        };
      }),
  };
}

export const slimJob = (data: StepFile) => slimStep(data, JOB_MEASURES);
/** Pay, renting and buying, with Buying's long view: only what its chart reads. */
export const slimPaid = (data: StepFile): WireStepFile => ({
  ...slimStep(data, PAID_MEASURES),
  ...(data.long_view ? {
    long_view: data.long_view.map((e) => ({
      ...only(e, "country", "from_year", "homes_from", "pay_from", "to_year", "ratio"),
      ...(e.metric ? { metric: packPacked(e.metric, `${e.country} long view`) } : {}),
      // The card's line: years of pay against from_year, a thousandth at a time, one a year from from_year; a gap is null.
      ...(e.years && e.to_year ? { trend: Array.from({ length: e.to_year - e.from_year + 1 }, (_, i) => {
        const y = e.years!.find((x) => x.year === e.from_year + i);
        return y ? Math.round(y.ratio * 1000) : null;
      }) } : {}),
    })),
  } : {}),
});

/** The named fields of a record, and no others: the files carry more than the types name, all of it for the pipeline. */
function only<T extends object, K extends keyof T>(from: T, ...keys: K[]): Pick<T, K> {
  return Object.fromEntries(keys.filter((k) => k in from).map((k) => [k, from[k]])) as Pick<T, K>;
}

/** "Can I buy?" is sent what it reads: not the wording of a bank rule. The metrics are put into words, and left out, by `sayPaid`. Only the sources of what is sent are kept. */
export function slimHome(home: HomeFile): WireHomeFile {
  const used = new Set(
    home.countries.flatMap((c) => [
      c.rate?.source_id, c.typical_pay.source_id, ...c.tax_bands.map((b) => b.source_id), ...c.take_home.map((h) => h.source_id),
      ...c.savings_returns.map((r) => r.source_id), ...c.cities.flatMap((x) => [x.source_id, x.size?.source_id, x.rent?.source_id, x.costs?.source_id, x.pay?.source_id]),
    ]),
  );
  return {
    meta: { sources: home.meta.sources.filter((s) => used.has(s.id)).map((s) => only(s, "id", "name", "url", "kind")) },
    countries: home.countries.map((c) => {
      const cov = slimCoverage(c.coverage);
      // Only the take-home points a city reads: a state's or the whole country's are left out where every city has its own.
      const read = new Set(c.cities.map((x) => takeHomeRegion(c, x)));
      const takeHome = c.take_home.filter((h) => read.has(h.region || ""));
      return {
        ...only(c, "iso3", "name", "currency", "rules_checked"),
        ...(cov ? { coverage: cov } : {}),
        rate: c.rate && { ...only(c.rate, "value", "period_label", "product", "value_2019", "source_id", "metric"), steps: c.rate.steps.map((x) => only(x, "loan_share", "value")) },
        typical_pay: only(c.typical_pay, "value", "age", "who", "period_label", "source_id", "metric"),
        savings_returns: c.savings_returns.map((r) => only(r, "kind", "rate", "period_label", "source_id")),
        tax_bands: c.tax_bands.map((b) => only(b, "kind", "region", "over", "rate", "cap", "estimate", "period_label", "source_id")),
        // A region's date and source are the same on all its points, so its first point alone carries them.
        take_home: takeHome.map((h, i) => (takeHome.findIndex((x) => x.region === h.region) === i ? only(h, "region", "gross", "net", "period_label", "source_id") : only(h, "region", "gross", "net"))),
        rules: c.rules.map((r) => only(r, "rule", "region", "value", "unit", "estimate")),
        cities: c.cities.map((x, i) => ({
          ...only(x, "name", "region", "unit", "whole_country", "value", "value_2019", "typical_size_sqm", "estimate", "period_label", "source_id", "lat", "lon"),
          ...(x.metric?.is_provisional ? { provisional: true } : {}),
          // A size from the same source as an earlier city's sends only its figures.
          size: x.size && (c.cities.slice(0, i).some((y) => y.size?.source_id === x.size!.source_id)
            ? only(x.size, "sqm", "flat_sqm", "rooms", "bedrooms", "band_sqm")
            : only(x.size, "kind", "sqm", "flat_sqm", "rooms", "bedrooms", "band_sqm", "period_label", "source_id")),
          rent: x.rent && only(x.rent, "value", "unit", "period_label", "source_id", "metric", "estimate"),
          costs: x.costs && only(x.costs, "property_tax_share", "property_tax_at_least", "insurance_year", "period_label", "source_id"),
          pay: x.pay && only(x.pay, "value", "period_label", "source_id", "metric"),
        })),
      };
    }),
  };
}

/** Without the offices' own sentences and links, which only the foot of the page prints. */
export function slimChecks(checks: PriceChecks): PriceChecks {
  return {
    countries: checks.countries.map((c) => ({
      iso3: c.iso3,
      office: c.office,
      own_home: c.own_home,
      counts: c.counts.map((f) => ({ topics: f.topics, ...(f.means ? { means: f.means } : {}), ...(f.partial ? { partial: true as const } : {}) })),
      // A name is read only for people left out; the rest of the list is printed by the page.
      leaves_out: c.leaves_out.map(({ label, topics, means, partial }) => ({ ...(topics.split(" ").includes("people") ? { label } : {}), topics, ...(means ? { means } : {}), ...(partial ? { partial: true as const } : {}) })),
      pay_check: {
        who: c.pay_check.who,
        from_year: c.pay_check.from_year,
        real_pay_index: c.pay_check.real_pay_index,
        through: c.pay_check.through,
        ...(c.pay_check.since ? { since: c.pay_check.since } : {}),
        ...(c.pay_check.names_pay ? { names_pay: true as const } : {}),
        metric: packPacked(c.pay_check.metric, `${c.iso3} second pay count`),
      },
    })),
  };
}

export { readMetric };

/*
 * Packing. A list of three or more records is written as its field names once, then one short row each: ["^", names, row, …].
 * The names used most come first, so a row can stop early; "^" in a row means the record has no such field.
 * Then quotes and tildes are swapped, because an island's text is an HTML attribute, where each quote would take six bytes.
 */
const MARK = "^";
type Record_ = { [key: string]: unknown };
const isRecord = (v: unknown): v is Record_ => typeof v === "object" && v !== null && !Array.isArray(v);
const swap = (text: string) => text.replace(/["~]/g, (c) => (c === '"' ? "~" : '"'));

function fold(v: unknown): unknown {
  if (Array.isArray(v)) {
    if (v.length < 3 || !v.every(isRecord)) return v.map(fold);
    const used = new Map<string, number>();
    for (const r of v) for (const k in r) if (r[k] !== undefined) used.set(k, (used.get(k) ?? 0) + 1);
    const keys = [...used.keys()].sort((a, b) => used.get(b)! - used.get(a)!);
    const rows = v.map((r) => {
      const row = keys.map((k) => (r[k] === undefined ? MARK : fold(r[k])));
      while (row.at(-1) === MARK) row.pop();
      return row;
    });
    return [MARK, keys, ...rows];
  }
  return isRecord(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fold(x)])) : v;
}

function unfold(v: unknown): unknown {
  if (Array.isArray(v)) {
    if (v[0] !== MARK) return v.map(unfold);
    const [, keys, ...rows] = v as [string, string[], ...unknown[][]];
    return rows.map((row) => Object.fromEntries(row.flatMap((x, i) => (x === MARK ? [] : [[keys[i], unfold(x)]]))));
  }
  return isRecord(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, unfold(x)])) : v;
}

export const pack = (value: unknown): string => swap(JSON.stringify(fold(value)));
export const unpack = <T>(text: string): T => unfold(JSON.parse(swap(text))) as T;

export interface JobProps {
  data: StepFile;
  about: About;
  /** The reader's country across all three chapters, in the page's language already (passport.ts). */
  passport: Passport;
}
export interface PaidProps extends JobProps {
  home: HomeFile;
  checks: PriceChecks;
}
export interface WireJobProps {
  data: WireStepFile;
  about: About;
  passport: Passport;
}
export interface WirePaidProps extends WireJobProps {
  home: WireHomeFile;
  checks: PriceChecks;
}
/** `say` puts what is left of the data's own words into the page's language, after the cut (i18n/server.ts). */
type Say<T> = (sent: T) => T;
export const packJob = ({ data, about, passport }: JobProps, say: Say<WireJobProps> = (x) => x) => pack(say({ data: slimJob(data), about, passport }));
export const unpackJob = (text: string): JobProps => {
  const out = unpack<WireJobProps>(text);
  return { ...out, data: restoreStep(out.data) };
};
export const packPaid = ({ data, home, checks, about, passport }: PaidProps, say: Say<WirePaidProps> = (x) => x) => pack(say({ data: slimPaid(data), home: slimHome(home), checks: slimChecks(checks), about, passport }));
export const unpackPaid = (text: string): PaidProps => {
  const out = unpack<WirePaidProps>(text);
  return { ...out, data: restoreStep(out.data), home: restoreHome(out.home) };
};
