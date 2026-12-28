/** Getting a job: rows, counts and headings, all computed from public/data/getting-a-job.json. */
import type { Lang } from "../i18n/lang";
import type { StepFile } from "./data";
import { metricOf, readMetric, shown, together as combined, type Shown } from "./metric";
import { roundEnd } from "./scale";

import { breaksSince2019, byName, latest, nameOf, periodOf, pointAt, publishers, round, seriesFor, valueAt, type Tone } from "./story";
import { countTone } from "./verdict";

export type RateMeasure = "jobless_per_1000" | "jobless_per_1000_25_34" | "long_jobless_per_1000" | "neet_per_1000";
export const OPENINGS = "seekers_per_100_openings";

export type Age = "15–24" | "25–34";
/** The four things the first chart can show; their words are in the dictionary under the same id. */
export const RATES: { id: RateMeasure; age: Age }[] = [
  { id: "jobless_per_1000", age: "15–24" },
  { id: "jobless_per_1000_25_34", age: "25–34" },
  { id: "long_jobless_per_1000", age: "15–24" },
  { id: "neet_per_1000", age: "15–24" },
];
/** People a rate is out of, and open jobs a count of seekers is set against. */
const PER = 1000;
const TEN = 10;
/** Countries whose official vacancy survey lists few open jobs: said on the card and the row, not only in Details. */
export const FEW_VACANCIES = new Set(["ESP", "PRT"]);
/** People per open job, to one decimal, from a count per 100 openings. */
export const perJob = (per100: number) => Number((per100 / 100).toFixed(1));

/** The youngest age a survey asks about work, where it is above 15 (the United States and the United Kingdom). */
export const firstAge = (data: StepFile, measure: string, iso: string): 15 | 16 => (seriesFor(data, measure, iso)?.min_age === 16 ? 16 : 15);

/** A chart's footer line: who published what it draws. The UN is named where its population figures fill a gap. */
export function footSources(L: Lang, data: StepFile, measures: string[], countries: string[]): string {
  const un = data.comparison.some((s) => measures.includes(s.measure) && countries.includes(s.country) && s.uses_un_population);
  return [publishers(L, data, measures, countries), ...(un ? [L.t.unPopulation] : [])].filter(Boolean).join(", ");
}

/** A directional change for a pill badge; uses arrows (never bare +/−) so it is never read as arithmetic beside a figure. */
export const signedSize = (size: string, up: boolean) => `${up ? "↑" : "↓"}\u00a0${size}`;

export interface RateRow {
  iso: string;
  name: string;
  now: number;
  was: number;
  /** The rounded figures as printed; more or fewer is judged on these, so a row never contradicts its label. */
  nowText: string;
  wasText: string;
  /** "+24", "−1.2" or "no change": the difference between the two printed figures. */
  change: string;
  tone: Tone;
  /** The figure's period and marks, straight from the data. */
  metric: Shown;
  /** This row's own newest figure: its year and the period it covers. */
  year: number;
  through: string;
  /** Set where a change of survey ends the series: it is shown to its last year. */
  stopped?: boolean;
}

type Series = StepFile["comparison"][number];

/** Countries whose figures stop early, grouped by the year the survey changed and the last year shown. */
export interface Broke<R> {
  title: string;
  mine: string;
  rows: R[];
}

const lastYear = (s: Series) => latest(s)!.year;
/** A series with a figure for 2019 and a newer one to set against it. */
const usable = (s: Series) => valueAt(s, 2019) != null && lastYear(s) > 2019;

function brokeGroups<R>(L: Lang, series: Series[], row: (s: Series) => R): Broke<R>[] {
  const groups = new Map<string, Broke<R>>();
  for (const s of series) {
    const [next, last] = [s.survey_changed!, lastYear(s)];
    const key = `${next} ${last}`;
    if (!groups.has(key)) groups.set(key, { title: L.t.paid.group.broke(next, last), mine: L.t.paid.group.yourCountryBroke(next, last), rows: [] });
    groups.get(key)!.rows.push(row(s));
  }
  return [...groups.values()];
}

/** A figure as it is printed: the number it stands for, its decimals and its words. */
export interface Printed {
  value: number;
  places: 0 | 1;
  text: string;
}
const printed = (L: Lang, v: number, places: 0 | 1): Printed => {
  const value = places ? Number(v.toFixed(1)) : round(v);
  return { value, places, text: places ? L.f.fixed(v, 1) : L.f.int(v) };
};

/** The difference between two printed figures, so the columns always add up. */
export function changeText(L: Lang, now: Printed, was: Printed): string {
  const d = Math.abs(now.value - was.value);
  if (d < 0.05) return L.t.common.noChange;
  const size = now.places || was.places ? L.f.fixed(d, 1) : L.f.num(d);
  return signedSize(size, now.value > was.value);
}

/** Grey rows do not point up or down. */
const toned = (L: Lang, change: string, tone: Tone) => (tone === "same" && change !== L.t.common.noChange ? L.t.common.aboutSame : change);

/** Whole people from 10 up, one decimal below. */
function one1000(L: Lang, v: number): Printed {
  return v >= 10 ? printed(L, v, 0) : printed(L, round(v * 10) / 10, 1);
}
export const per1000 = (L: Lang, v: number): string => one1000(L, v).text;

/** Two figures of one row: one decimal on both when either is below 10, so their difference is as exact as they are. */
function pair(L: Lang, now: number, was: number): [Printed, Printed] {
  return Math.min(now, was) < 9.95 ? [printed(L, now, 1), printed(L, was, 1)] : [one1000(L, now), one1000(L, was)];
}

/** A country whose figure is made in another way: the figure, and what is different about it. */
export interface OtherRow {
  iso: string;
  name: string;
  now: string;
  was: string;
  /** The same two figures as numbers, for the bar. */
  value: { now: number; was: number };
  change: string;
  tone: Tone;
  why: string;
  year: number;
  through: string;
  metric: Shown;
}
/** Why a country stands apart. One the dictionary does not explain stops the build. */
function whyNot(L: Lang, iso: string): string {
  const why = (L.t.job.why as Record<string, string>)[iso];
  if (!why) throw new Error(`No words for why ${iso} is not comparable`);
  return why;
}

const others = (L: Lang, series: StepFile["comparison"], print: (now: number, was: number) => [Printed, Printed]): OtherRow[] =>
  series
    .filter((s) => !s.comparable && usable(s))
    .map((s) => {
      const p = latest(s)!;
      const value = { now: p.value, was: valueAt(s, 2019)! };
      const [now, was] = print(value.now, value.was);
      const tone = countTone(value.now, value.was, true, now.value === was.value);
      return { iso: s.country, name: nameOf(L, s.country), now: now.text, was: was.text, value, change: toned(L, changeText(L, now, was), tone), tone, why: whyNot(L, s.country), year: p.year, through: periodOf(p), metric: metricOf(L, s) };
    });

export function rateChart(L: Lang, data: StepFile, measure: RateMeasure) {
  const { age } = RATES.find((r) => r.id === measure)!;
  const words = L.t.job.rates[measure];
  const all = data.comparison.filter((s) => s.measure === measure && valueAt(s, 2019) != null);
  const whole = all.filter((s) => !s.survey_changed);
  const counted = whole.filter((s) => s.comparable && usable(s));
  // Every row is the country's own newest figure.
  const rowAt = (s: Series) => {
    const p = latest(s)!;
    const now = p.value;
    const was = valueAt(s, 2019)!;
    const [printedNow, before] = pair(L, now, was);
    const tone = countTone(now, was, true, printedNow.value === before.value);
    return { iso: s.country, name: nameOf(L, s.country), metric: metricOf(L, s), now, was, nowText: printedNow.text, wasText: before.text, rose: printedNow.value - before.value, change: toned(L, changeText(L, printedNow, before), tone), tone, year: p.year, through: periodOf(p) };
  };
  const rows: RateRow[] = counted
    .map(rowAt)
    // Biggest rise first and biggest fall last, so the count in the heading can be seen in the colours.
    .sort((a, b) => b.rose - a.rose || b.now - a.now)
    .map(({ rose: _, ...row }) => row as RateRow);
  const broke = brokeGroups(L, all.filter((s) => s.survey_changed), (s): RateRow => {
    const { rose: _, ...row } = rowAt(s);
    return { ...row, stopped: true };
  });
  const brokeRows = broke.flatMap((g) => g.rows);
  const seen = new Set([...counted.map((s) => s.country), ...brokeRows.map((r) => r.iso)]);
  /** Has a figure, but one that is not measured like the others: named, not counted. */
  const estimates = whole.filter((s) => !s.comparable).map((s) => nameOf(L, s.country));
  const missing = data.countries.map((c) => nameOf(L, c.iso3)).filter((name, i) => !seen.has(data.countries[i].iso3) && !estimates.includes(name));
  const worse = rows.filter((r) => r.tone === "worse").length;
  const apart = others(L, whole, (a, b) => pair(L, a, b));
  return {
    rows,
    broke,
    worse,
    estimates,
    others: apart,
    missing,
    max: roundEnd(Math.max(...[...rows, ...brokeRows].flatMap((r) => [r.now, r.was]), ...apart.flatMap((r) => [r.value.now, r.value.was]))),
    heading: L.t.job.rateHeading(L.f.num(worse), L.f.num(rows.length), words.more),
    counted: L.t.job.rateLine({ per: L.f.num(PER), age, line: words.line, students: measure !== "neet_per_1000" }),
  };
}

/** Countries whose survey changed after 2019, on the page's main measure, in the order of their names. */
export function surveyChanges(L: Lang, data: StepFile, measure: RateMeasure = "jobless_per_1000"): string[] {
  const { rows } = rateChart(L, data, measure);
  return byName(L, rows.filter((r) => breaksSince2019(seriesFor(data, measure, r.iso), r.year).length).map((r) => r.iso));
}

/** The level a new survey gives, on its own line: never set against 2019. */
export function newSurvey(L: Lang, data: StepFile, measure: string, iso: string): string | undefined {
  const s = seriesFor(data, measure, iso);
  const p = s?.new_survey;
  if (!p) return;
  const { is_estimate, is_provisional } = readMetric(p.metric, `${iso} new survey`);
  const marks = [...(is_estimate ? [L.t.job.estimated] : []), ...(is_provisional ? [L.t.paid.provisional] : [])];
  const when = [L.f.when(periodOf(p)), ...(marks.length ? [`(${marks.join(", ")})`] : [])].join(" ");
  return L.t.job.newSurvey({ country: nameOf(L, iso), when, value: per1000(L, p.value), per: L.f.num(PER), ages: (p.age ?? s!.age).replace("-", "–") });
}

export function openingsChart(L: Lang, data: StepFile) {
  const all = data.comparison.filter((s) => s.measure === OPENINGS);
  const whole = all.filter((s) => !s.survey_changed);
  const counted = whole.filter((s) => s.comparable && usable(s));
  // The data is per 100 openings; read as people per open job, to one decimal (1.0 means one person for each open job).
  const rowAt = (s: Series) => {
    const p = latest(s)!;
    const [now, was] = [perJob(p.value), perJob(valueAt(s, 2019)!)];
    const tone = countTone(p.value, valueAt(s, 2019)!, true, now === was);
    return { iso: s.country, name: nameOf(L, s.country), now, was, raw: p.value, change: toned(L, changeText(L, printed(L, now, 1), printed(L, was, 1)), tone), tone, year: p.year, through: periodOf(p), metric: metricOf(L, s), stopped: !!s.survey_changed };
  };
  const rows = counted.map(rowAt).sort((a, b) => b.raw - a.raw);
  const broke = brokeGroups(L, all.filter((s) => s.survey_changed && valueAt(s, 2019) != null), rowAt);
  const brokeRows = broke.flatMap((g) => g.rows);
  const rose = rows.filter((r) => r.tone === "worse").length;
  const apart = others(L, whole, (a, b) => [printed(L, perJob(a), 1), printed(L, perJob(b), 1)]);
  const missing = byName(L, data.countries.map((c) => c.iso3).filter((iso) => ![...rows, ...apart, ...brokeRows].some((r) => r.iso === iso))).map((iso) => nameOf(L, iso));
  return {
    rows,
    broke,
    rose,
    others: apart,
    missing,
    max: roundEnd(Math.max(...[...rows, ...brokeRows].flatMap((r) => [r.now, r.was]))),
    heading: L.t.job.openingsHeading(L.f.num(rose), L.f.num(rows.length), rose === rows.length),
    counted: L.t.job.openingsLine(L.f.num(TEN)),
    missingLine: L.f.list(missing),
  };
}

/** Countries with at least one figure we can compare. */
export function jobCountries(data: StepFile) {
  return data.countries.filter((c) => RATES.some((r) => seriesFor(data, r.id, c.iso3)?.comparable && valueAt(seriesFor(data, r.id, c.iso3), 2019) != null));
}

/** A head count as it is printed: whole thousands, or millions with two decimals. */
export function headCount(n: number): number {
  const step = n >= 1_000_000 ? 10_000 : 1_000;
  return round(n / step) * step;
}

/** "322,000", "1.69 million", "6.00 million": millions always with two decimals, so figures side by side match. */
export function heads(L: Lang, n: number): string {
  const v = headCount(n);
  if (v < 1_000_000) return L.f.num(v);
  const millions = v / 1_000_000;
  return L.t.units.million(Number(millions.toFixed(2)), L.f.fixed(millions, 2));
}

/** One bar of people or jobs: the printed count then and now. */
export interface Count {
  now: number;
  was: number;
  tone: Tone;
}

const AGES = [
  { id: "jobless_per_1000", heads: "jobless_people", ages: "15–24" },
  { id: "jobless_per_1000_25_34", heads: "jobless_people_25_34", ages: "25–34" },
] as const;

/** The note for a series a change of survey ends, and its last year; null for a whole series. */
function stops(L: Lang, s: Series | undefined) {
  return s?.survey_changed ? { last: lastYear(s), note: L.t.paid.group.yourCountryBroke(s.survey_changed, lastYear(s)) } : null;
}

/**
 * One country beside 2019: people first, added up, then everyone looking against the open jobs. `asked` is a calendar
 * year, or the country's newest year, where every figure is its own newest one and says which period that is. A year past a
 * series' last one gives that last one. Only figures of one period are added up or set against each other.
 */
export function countryChart(L: Lang, data: StepFile, iso: string, asked: number) {
  const main = seriesFor(data, "jobless_per_1000", iso);
  const broke = stops(L, main);
  const last = (main && latest(main)!.year) || Math.max(...data.comparison.filter((s) => s.country === iso).map(lastYear));
  const year = Math.min(asked, last);
  const top = (m: string) => {
    const s = seriesFor(data, m, iso);
    return s?.comparable ? s : undefined;
  };
  const pick = (s: Series | undefined, y: number) => (y >= last ? latest(s) : s?.points.find((p) => p.year === y) ?? (s && lastYear(s) < y ? latest(s) : undefined));
  const rate = (m: RateMeasure, period?: string) => {
    const p = period ? pointAt(top(m), period) : pick(top(m), year);
    const was = valueAt(top(m), 2019);
    if (!p || was == null) return null;
    const [now, before] = pair(L, p.value, was);
    return { nowText: now.text, wasText: before.text, through: periodOf(p), metric: metricOf(L, top(m)!, p), tone: countTone(p.value, was, true, now.value === before.value) };
  };
  const first = firstAge(data, "jobless_per_1000", iso);
  const ages = AGES.map((a) => {
    const p = pick(top(a.heads), year);
    const was = valueAt(top(a.heads), 2019);
    const people = p && was != null ? { ...counted(headCount(p.value), headCount(was), true), through: periodOf(p), metric: metricOf(L, top(a.heads)!, p) } : null;
    const beside = people ? rate(a.id, people.through) : null;
    // Head counts cover the ages the survey asks; the rate is per 1,000 of the whole age group.
    return { id: a.id, ages: a.ages === "15–24" ? `${first}–24` : a.ages, rateAges: a.ages, estimated: !!beside?.metric.is_estimate, people, rate: beside };
  });
  const [young, older] = ages.map((a) => a.people);
  // The printed figures are added, so a reader who checks the sum gets the same total.
  const together = young && older && young.through === older.through ? { ...counted(young.now + older.now, young.was + older.was, true), through: young.through, metric: combined(L, young.metric, older.metric) } : null;

  const per = top(OPENINGS);
  const jobsBroke = stops(L, per);
  const ratio = pick(per, year);
  const was = valueAt(per, 2019);
  let openings = null;
  if (ratio && was != null) {
    const period = periodOf(ratio);
    const [everyoneAt, jobsAt] = [pointAt(top("jobless_people_all_ages"), period)?.value, pointAt(top("job_openings"), period)?.value];
    const [everyoneWas, jobsWas] = [valueAt(top("jobless_people_all_ages"), 2019), valueAt(top("job_openings"), 2019)];
    // Where one count runs to a newer quarter than the ratio, it is read back from the ratio of the same period.
    const everyoneNow = everyoneAt ?? (jobsAt == null ? null : (ratio.value * jobsAt) / 100);
    const jobsNow = jobsAt ?? (everyoneAt == null ? null : (100 * everyoneAt) / ratio.value);
    const of = metricOf(L, per!, ratio);
    /** A count's own marks; one read back from the ratio takes the ratio's. */
    const metric = (m: string, unit: string) => {
      const p = pointAt(top(m), period);
      return p ? metricOf(L, top(m)!, p) : shown(L, period, { ...of, unit });
    };
    if (everyoneNow != null && jobsNow != null && everyoneWas != null && jobsWas != null) {
      openings = {
        now: perJob(ratio.value), was: perJob(was), through: period, year: ratio.year, note: jobsBroke?.note,
        metric: of,
        everyone: { ...counted(headCount(everyoneNow), headCount(everyoneWas), true), metric: metric("jobless_people_all_ages", "people") },
        jobs: { ...counted(headCount(jobsNow), headCount(jobsWas), false), metric: metric("job_openings", "jobs") },
      };
    }
  }

  // One scale for the young and one for everyone and the open jobs, each the same in every year, so bars can be compared as the year changes.
  const years = Array.from({ length: Math.max(0, last - 2018) }, (_, i) => 2019 + i);
  const highest = (of: (y: number) => number[]) => Math.max(...years.flatMap(of));
  const max = roundEnd(highest((y) => {
    const parts = AGES.map((a) => pick(top(a.heads), y)?.value).filter((v): v is number => v != null).map(headCount);
    return [parts.reduce((sum, v) => sum + v, 0)];
  }));
  const maxAll = roundEnd(Math.max(
    highest((y) => (per && y <= (jobsBroke?.last ?? y) ? [pick(top("jobless_people_all_ages"), y)?.value ?? 0, pick(top("job_openings"), y)?.value ?? 0].map(headCount) : [0])),
    openings ? Math.max(openings.everyone.now, openings.everyone.was, openings.jobs.now, openings.jobs.was) : 0,
  ));
  /** The period of the chosen year's figures on the youngest ages, and of the newest choice in the list. */
  const chosen = pick(main, year);
  const through = chosen ? periodOf(chosen) : String(year);
  const newest = main ? periodOf(latest(main)!) : String(last);
  return {
    year, last, through, newest, note: broke?.note, ages, first, together, openings,
    /** The subtitles of the two charts. */
    subtitle: L.t.job.countryLine(L.f.when(through)),
    openingsSubtitle: openings ? L.t.job.openingsCountryLine(L.f.when(openings.through)) : "",
    long: rate("long_jobless_per_1000"), neet: rate("neet_per_1000"), max, maxAll,
  };
}

function counted(now: number, was: number, moreIsWorse: boolean): Count {
  return { now, was, tone: countTone(now, was, moreIsWorse) };
}
