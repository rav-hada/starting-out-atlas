/**
 * The four step files in public/data/, checked with zod against the JSON Schemas the Python
 * pipeline exports (schemas/*.schema.json, written once in pipeline/schemas.py).
 * A file that does not match fails the site build.
 */
import { z } from "zod";

import jobSchema from "../../schemas/getting-a-job.schema.json" with { type: "json" };
import realJobSchema from "../../schemas/getting-a-real-job.schema.json" with { type: "json" };
import paidSchema from "../../schemas/getting-paid.schema.json" with { type: "json" };
import lifeSchema from "../../schemas/getting-a-life.schema.json" with { type: "json" };
import homeSchema from "../../schemas/home-affordability.schema.json" with { type: "json" };
import checksSchema from "../../schemas/price-checks.schema.json" with { type: "json" };
import job from "../../public/data/getting-a-job.json" with { type: "json" };
import realJob from "../../public/data/getting-a-real-job.json" with { type: "json" };
import paid from "../../public/data/getting-paid.json" with { type: "json" };
import life from "../../public/data/getting-a-life.json" with { type: "json" };
import home from "../../public/data/home-affordability.json" with { type: "json" };
import checks from "../../public/data/price-checks.json" with { type: "json" };

export const STEP_NAMES = ["getting-a-job", "getting-a-real-job", "getting-paid", "getting-a-life"] as const;
export type StepName = (typeof STEP_NAMES)[number];

const jsonSchemas: Record<StepName, unknown> = {
  "getting-a-job": jobSchema,
  "getting-a-real-job": realJobSchema,
  "getting-paid": paidSchema,
  "getting-a-life": lifeSchema,
};

const files: Record<StepName, unknown> = {
  "getting-a-job": job,
  "getting-a-real-job": realJob,
  "getting-paid": paid,
  "getting-a-life": life,
};

/** A zod schema built from the pipeline's JSON Schema for one step file. */
export function stepSchema(name: StepName) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return z.fromJSONSchema(jsonSchemas[name] as any);
}

/** Point and series types shared by every step file (mirrors pipeline/schemas.py). */
export type Unit =
  | "people"
  | "per_1000"
  | "jobs"
  | "per_100_openings"
  | "per_100"
  | "cents_per_dollar"
  | "usd_per_year"
  | "usd_per_month"
  | "cad_per_month"
  | "ppp_usd_per_year"
  | "ppp_usd_per_month"
  | "ppp_usd_per_hour"
  | "index_2019"
  | "years"
  | "months"
  | "hours";
/** What a shown figure says about itself (pipeline/metric.py, lib/metric.ts). None of it may be missing. */
export interface Metric {
  period_type: "year" | "four_quarters" | "quarters" | "quarter" | "month";
  period_label: string;
  is_estimate: boolean;
  is_provisional: boolean;
  unit: string;
  /** Where a bar of it starts: 100 for an index against 2019, else 0. */
  axis_baseline: 0 | 100;
}
/**
 * What the home behind a city's price is like; `kind` says which homes its source describes. On the page, a city whose size
 * comes from the same source as an earlier city's carries only its figures (`homeSize` in home.ts fills in the rest).
 */
export interface HomeSize {
  kind?: "owner_homes" | "certified_homes" | "sold_mean" | "sold_homes_mean" | "sold_median" | "owner_homes_england" | "all_homes" | "flats";
  sqm?: number | null;
  /** The flats among the same homes (Ireland's apartments), m². */
  flat_sqm?: number | null;
  rooms?: number | null;
  bedrooms?: number | null;
  band_sqm?: number[] | null;
  period_label?: string;
  source_id?: string;
}
export type CoverageState = "live" | "pending_permission" | "pending_files" | "partial" | "unavailable";
export interface Coverage {
  state: CoverageState;
  reason?: string | null;
  source?: string | null;
  until?: number | null;
}
export type PackedMetric = Metric | string;
export interface Point {
  year: number;
  value: number;
  note?: string;
  /** The last period the figure covers: "2026-Q3" (four quarters ending then), "2026-04" (a survey month) or "2025". */
  through?: string;
  /** A ratio's two parts, each 2019 = 100 over its own window, and where that 2019 window ends. */
  pay_index?: number;
  cost_index?: number;
  base_through?: string;
  /** Set where the window is shorter than four quarters: its first quarter. It is set against the same quarters of 2019. */
  since?: string;
  /** The publisher marks any part of this figure as provisional. */
  provisional?: boolean;
}
export interface Series {
  id: string;
  label: string;
  country: string;
  unit: Unit;
  source_id: string;
  clean_table: string;
  estimate: boolean;
  points: Point[];
}
/** Browser-safe subset of a step file sent to chart islands (`slim.ts`), satisfied by `FullStepFile` too. */
export interface StepFile {
  meta: {
    sources: { id: string; name: string; url: string; datasets: string[] }[];
  };
  countries: { iso3: string; name: string }[];
  /** Every country on one definition, from data/clean/comparable_<step>.csv. */
  comparison: {
    measure: string;
    country: string;
    age: string;
    source_ids: string[];
    extra_source_ids?: string[];
    comparable: boolean;
    estimate?: boolean;
    points: Point[];
    /** Of the newest point (`Metric` on disk, compact string after `slimStep`). */
    metric: PackedMetric;
    coverage: Coverage;
    geo_scope?: "national" | "urban";
    min_age?: 16;
    uses_un_population?: true;
    /** First year of a survey change the publisher does not link: the points stop before it. */
    survey_changed?: number;
    /** A level from the survey that replaced it: not comparable with 2019. */
    new_survey?: Point & { metric: PackedMetric; age?: string };
  }[];
  /** Buying's long view since 1995 (Getting paid only): a home's price against average pay, where both series reach back. */
  long_view?: LongView[];
}

/** One country of the long view: first years of its two series, and the change only where both start by `from_year`. */
export interface LongView {
  country: string;
  from_year: number;
  homes_from?: number;
  pay_from?: number;
  to_year?: number;
  /** Years of pay a home takes in `to_year`, as a multiple of `from_year`. */
  ratio?: number;
  source_ids?: string[];
  metric?: PackedMetric;
  /** In the files: every year both series have. */
  years?: { year: number; ratio: number }[];
  /** On the page: `years` as thousandths, one a year from `from_year` to `to_year`; a gap is null. */
  trend?: (number | null)[];
}

export interface FullStepFile extends StepFile {
  meta: {
    step: 1 | 2 | 3 | 4;
    slug: StepName;
    title: string;
    question: string;
    built: string;
    base_year: number;
    sources: { id: string; name: string; url: string; datasets: string[] }[];
  };
  headline: Omit<Series, "id" | "points" | "label"> & {
    label: string;
    value: number;
    year: number;
    baseline_value: number;
    baseline_year: number;
    change: number;
    note?: string;
  };
  series: Series[];
  /** Reference definitions; exactly one is the lead measure. */
  measures: { id: string; unit: Unit; age: string; definition: string; lead: boolean }[];
  /** Lead measure per country: latest value against 2019 (or the nearest earlier year from 2010). */
  compared: {
    country: string;
    unit: Unit;
    year?: number;
    value?: number;
    baseline_year?: number;
    baseline_value?: number;
    change?: number;
    index_2019?: number;
    people?: number;
    comparable: boolean;
    estimate: boolean;
    no_comparable_data?: boolean;
    breaks_since_baseline?: number[];
    caveats: string[];
    trend_reliable: boolean;
    coverage: Coverage;
    note?: string;
  }[];
  comparison: {
    measure: string;
    country: string;
    unit: Unit;
    age: string;
    source_ids: string[];
    extra_source_ids?: string[];
    datasets: string[];
    national_definition: string;
    adjustment: string;
    comparable: boolean;
    estimate: boolean;
    clean_table: string;
    points: Point[];
    metric: Metric;
    coverage: Coverage;
    geo_scope?: "national" | "urban";
    min_age?: 16;
    uses_un_population?: true;
    survey_changed?: number;
    new_survey?: Point & { metric: Metric; age?: string };
  }[];
}

/** Each file is checked once per build, however many pages and frames ask for it. */
const checked = new Map<string, unknown>();
function once<T>(key: string, check: () => T): T {
  if (!checked.has(key)) checked.set(key, check());
  return checked.get(key) as T;
}

/** Load and check one step file; throws with the zod issues when it does not match. */
export function loadStep(name: StepName): FullStepFile {
  return once(name, () => stepSchema(name).parse(files[name]) as FullStepFile);
}

/** Loan rates, bank rules, buying costs and city prices behind "Can I buy?" (pipeline/home.py). */
export interface HomeFile {
  meta: { sources: { id: string; name: string; url: string; kind: "official" | "market" | "estimate" }[] };
  countries: {
    iso3: string;
    name: string;
    currency: string;
    coverage: Coverage;
    /** Missing where no loan rate may be shown (Japan): the reader types one. */
    rate?: { value: number; period_label: string; product: string; value_2019?: number | null; steps: { loan_share: number; value: number }[]; source_id: string; metric?: Metric };
    /** `value` is a month before tax. */
    typical_pay: { value: number; age: string; who: string; period_label: string; source_id: string; metric?: Metric };
    /** `cap` and `estimate` belong to India's fees, whose rate is on the whole price. */
    tax_bands: { kind: string; region?: string | null; over: number; rate: number; cap?: number; estimate?: boolean; period_label: string; source_id: string }[];
    take_home: { region?: string | null; gross: number; net: number; period_label?: string; source_id?: string }[];
    savings_returns: { kind: "fund" | "account"; rate: number; period_label: string; source_id: string }[];
    rules_checked: string;
    rules: { rule: string; region?: string | null; value: number; unit: string; estimate: boolean }[];
    /** `whole_country`: no open city price, so the country is one place; it has no position. */
    cities: { name: string; region: string; unit: string; whole_country?: boolean; value?: number | null; value_2019?: number | null; typical_size_sqm?: number | null; size?: HomeSize | null; estimate?: boolean; metric?: Metric; /** The publisher marks the newest price as provisional (Japan). */ provisional?: boolean; period_label?: string | null; source_id?: string | null; lat?: number; lon?: number; costs?: { property_tax_share: number; property_tax_at_least?: boolean; insurance_year: number; period_label: string; source_id: string } | null; rent?: { value: number; unit: string; period_label: string; source_id: string; metric?: Metric; estimate?: boolean } | null; pay?: { value: number; period_label: string; source_id: string; metric?: Metric } | null }[];
  }[];
}

export interface FullHomeFile extends HomeFile {
  meta: { built: string; sources: { id: string; name: string; url: string; kind: "official" | "market" | "estimate" }[] };
  countries: (Omit<HomeFile["countries"][number], "rate" | "typical_pay" | "take_home" | "savings_returns" | "rules" | "cities"> & {
    rate?: NonNullable<HomeFile["countries"][number]["rate"]> & { metric: Metric };
    typical_pay: HomeFile["countries"][number]["typical_pay"] & { metric: Metric };
    take_home: { region?: string | null; gross: number; net: number; period_label: string; source_id: string }[];
    savings_returns: { kind: "fund" | "account"; rate: number; label: string; period_label: string; source_id: string }[];
    rules: { rule: string; region?: string | null; value: number; unit: string; estimate: boolean; source: string }[];
    cities: (Omit<HomeFile["countries"][number]["cities"][number], "pay"> & {
      pay?: { value: number; unit: string; value_2019?: number; who: string; age: string; period_label: string; source_id: string; metric: Metric } | null;
    })[];
  })[];
}

export function loadHome(): FullHomeFile {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return once("home", () => z.fromJSONSchema(homeSchema as any).parse(home) as FullHomeFile);
}

/** How each country makes its inflation figure, and a second official count of pay (pipeline/price_checks.py). */
export interface PriceChecks {
  countries: {
    iso3: string;
    office: string;
    own_home: "as_if_rented" | "owner_costs" | "rents_in_towns" | "not_counted";
    counts: { topics: string; means?: string | null; partial?: true }[];
    leaves_out: { label?: string; topics: string; means?: string | null; partial?: true }[];
    pay_check: { who: string; from_year: string; real_pay_index: number; through: string; since?: string; names_pay?: true; metric: PackedMetric };
  }[];
}

export interface FullPriceChecks extends PriceChecks {
  meta: { built: string; sources: { id: string; name: string; url: string }[] };
  countries: {
    iso3: string;
    name: string;
    office: string;
    office_url: string;
    own_home: "as_if_rented" | "owner_costs" | "rents_in_towns" | "not_counted";
    imf_mark: "A" | "B" | "C" | "D";
    imf_date: string;
    imf_page: number;
    imf_url: string;
    /** What the figure includes and leaves out, in plain words, with the office's own sentence and page. */
    counts: { label: string; topics: string; means?: string | null; partial?: true; quote: string; url: string }[];
    leaves_out: { label: string; topics: string; means?: string | null; partial?: true; quote: string; url: string }[];
    note?: string | null;
    note_url?: string | null;
    pay_check: { who: string; source: string; url: string; from_year: string; to_year: string; real_pay_index: number; through: string; since?: string; names_pay?: true; metric: Metric };
  }[];
}

export function loadPriceChecks(): FullPriceChecks {
  return once("checks", () =>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    z.fromJSONSchema(checksSchema as any).parse(checks) as FullPriceChecks);
}
