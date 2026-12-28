/**
 * The contract of a shown figure. The pipeline writes these six fields for every figure (pipeline/metric.py); a chart row, a
 * bar and the country card take their period, their "estimate" and "provisional" marks and the start of their axis from
 * here and from nowhere else. A figure with a field missing throws, so it stops the build and `npm run verify:data`.
 */
import type { Lang } from "../i18n/lang";
import type { Metric, StepFile } from "./data";
import { latest, periodOf, pointAt } from "./story";

export type { Metric } from "./data";
/** A metric in the reader's language. `period` is the period as the data spells it: "2026-Q3", "2026-04", "2025". */
export interface Shown extends Metric {
  period: string;
}

const KINDS: Record<string, string> = {
  period_type: "string", period_label: "string", is_estimate: "boolean", is_provisional: "boolean", unit: "string", axis_baseline: "number",
};
/** The metric itself, or an error that names the field it lacks. */
export function lock<M extends Metric>(metric: M | undefined, what: string): M {
  for (const [field, kind] of Object.entries(KINDS)) {
    const value = metric?.[field as keyof Metric];
    if (typeof value !== kind || value === "") throw new Error(`${what}: the figure has no ${field}, so it cannot be shown`);
  }
  if ((metric!.axis_baseline === 100) !== (metric!.unit === "index_2019")) throw new Error(`${what}: only an index against 2019 is drawn from 100`);
  return metric!;
}

/** What kind of period "2026-Q3", "2026-Q1/2026-Q3", "2026-04" or "2025" is. */
export function periodType(period: string): Metric["period_type"] {
  const [since, through] = period.split("/");
  if (through) return since === through ? "quarter" : "quarters";
  return /-Q[1-4]$/.test(period) ? "four_quarters" : /^\d{4}-(0[1-9]|1[0-2])$/.test(period) ? "month" : "year";
}

type Marks = Pick<Metric, "unit" | "is_estimate" | "is_provisional">;
/** A figure over one period, with its name in the reader's language. */
export function shown(L: Lang, period: string, { unit, is_estimate, is_provisional }: Marks): Shown {
  return lock({ period, period_type: periodType(period), period_label: L.f.through(period), is_estimate, is_provisional, unit, axis_baseline: unit === "index_2019" ? 100 : 0 }, period);
}

type Series = StepFile["comparison"][number];
type Point = Series["points"][number];

/** One point of a series: the newest has the file's own metric, an older one the marks of its own point. */
export function metricOf(L: Lang, s: Series, p: Point = latest(s)!): Shown {
  const own = readMetric(s.metric, `${s.country} ${s.measure}`);
  return shown(L, periodOf(p), p.year === latest(s)!.year ? own : { unit: own.unit, is_estimate: !!s.estimate, is_provisional: !!p.provisional });
}

/** A series over a period it may name another way: the year to March, for a survey of April. */
export function metricAt(L: Lang, s: Series, period: string): Shown {
  return shown(L, period, metricOf(L, s, pointAt(s, period) ?? latest(s)!));
}

/** A figure made of others is an estimate, or provisional, as soon as one of them is. */
export function together(L: Lang, ...parts: Shown[]): Shown {
  return shown(L, parts[0].period, { unit: parts[0].unit, is_estimate: parts.some((m) => m.is_estimate), is_provisional: parts.some((m) => m.is_provisional) });
}

/** One letter for each unit the two islands are sent. A unit without one stops the build. */
const UNIT = { i: "index_2019", k: "per_1000", o: "per_100_openings", n: "people", j: "jobs", r: "percent_a_year", y: "years" } as const;
/** For the browser, in a few bytes: "iep" is an index, an estimate and provisional. The period is the point's own. */
export function packMetric(metric: Metric, what: string): string {
  const m = lock(metric, what);
  const letter = Object.entries(UNIT).find(([, unit]) => unit === m.unit)?.[0];
  if (!letter) throw new Error(`${what}: no letter for the unit ${m.unit}`);
  return `${letter}${m.is_estimate ? "e" : ""}${m.is_provisional ? "p" : ""}`;
}
export function readMetric(metric: Metric | string, what: string): Marks {
  if (typeof metric !== "string") return lock(metric, what);
  const [letter, ...marks] = metric;
  return { unit: UNIT[letter as keyof typeof UNIT], is_estimate: marks.includes("e"), is_provisional: marks.includes("p") };
}
