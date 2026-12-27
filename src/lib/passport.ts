/**
 * The reader's country in one card, the same on both pages: one figure for each chapter, from the same functions as the
 * charts. Worked out while the site is built, because each page is sent only its own data.
 */
import { joined } from "../i18n/format";
import type { Lang } from "../i18n/lang";
import type { PriceChecks, StepFile } from "./data";
import { PERSON } from "./example";
import { packMetric, readMetric, shown, together, type Shown } from "./metric";
import { rateChart, firstAge } from "./step1";
import { CHARTS, MEASURE, changeChart, periodFor, plain, priceYearsOfPay, sides, type ChartId } from "./step3";
import { packTones, pairTone, verdictFor } from "./verdict";
import { pointAt, publishers, round, seriesFor, valueAt, type Tone } from "./story";

export type FigureId = "job" | "pay" | "rent" | "buy";

export interface CountryFigure {
  /** As printed large: "27%", or "27% or 31%" where two official pay counts disagree. */
  value: string;
  /** The same for a small tile: "27–31%". */
  short: string;
  /** Against 2019, with its sign: "−3 pts". Null where there is no single answer. */
  delta: string | null;
  was: string;
  /** Pay: what the example earns and what 2019's life costs now, whose difference is the figure. Not where two pay counts differ. */
  sums?: [pay: string, cost: string];
  tone: Tone;
  way: "up" | "down" | "same";
  /** Why the figure is not counted like the others, if it is not. */
  note?: string;
  /** The same for a share ticket, which someone else reads: which caveat, or the last year before a survey changed. */
  ticket?: "estimate" | "split" | "pay" | "rent" | "buy" | number;
  /** The newest year of this figure, and the period it covers. */
  year: number;
  through: string;
  /** A change of survey ends the series: it is shown to its last year. */
  stopped?: boolean;
  /** The second pay count covers another period than the first. */
  secondThrough?: string;
  /** The marks of the figure, straight from the data, packed (metric.ts). */
  metric: string;
  /** The quarter the bars of the years before end in ("-Q1" for a survey of April), where that is not the calendar year. */
  ends?: string;
  /** Whose figure it is: the age group of the pay, or the ages of a jobs survey that are not 15–24. */
  who?: string;
  /** The jobs survey asks about work from 16 only, so the 15-year-olds in the 1,000 count as not looking. */
  fifteen?: boolean;
  /** Two official pay counts give different answers. */
  differ?: boolean;
  /** What a second count of pay, of other years, says. */
  other?: string;
  /** Buying: no open loan rate, so the figure is the price in years of pay. */
  priceOnly?: boolean;
  /** Buying, beside the loan: the price in years of pay, one number or "low–high" where two pay counts differ. */
  price?: string;
  /** One bar a year from 2019 on, null where there is no figure. */
  years: (number | null)[];
  /** Bitmask of provisional bars in `years` (bit `i` = `1 << i`). Omitted when none. */
  prov?: number;
  /** Pay without a rent series (e.g. China): nominal monthly difference per year so the Job page tile stays exact when scrubbed. */
  payOff?: (number | null)[];
  /** Pay, rent and buying: each bar's colour, by the same pair rule as the figure. The last is the figure's own (`toneAt`). */
  tones?: string;
}
export interface Passport {
  /** Who publishes what each figure is made of. */
  of: Record<FigureId, { sources: string; /** Every country's figure is worked out by us, so it is said once and not on each. */ estimates?: boolean }>;
  countries: ({ iso: string } & Partial<Record<FigureId, CountryFigure>>)[];
}

/** The figure's metric in the reader's language. */
export const figureMetric = (L: Lang, x: CountryFigure): Shown => shown(L, x.through, readMetric(x.metric, x.value));
/** The period of one of the yearly bars: the last is the figure's own; the years before may run to March or June. */
export const barPeriod = (x: CountryFigure, i: number): string => (i === x.years.length - 1 ? x.through : `${PERSON.year + i}${x.ends ?? ""}`);
/** Whether bar `i` of a figure is marked provisional in the raw data. */
export const isProvisionalAt = (x: CountryFigure, i: number): boolean => !!((x.prov ?? 0) & (1 << i));
/** The marks one country's figure needs beside it: not one every country has, nor one its own note already gives. */
export function ownMarks(L: Lang, passport: Passport, id: FigureId, x: CountryFigure) {
  const { is_estimate, is_provisional } = figureMetric(L, x);
  return { estimate: is_estimate && !passport.of[id].estimates && x.ticket !== "estimate", provisional: is_provisional };
}

const way = (v: number) => (v > 0 ? "up" : v < 0 ? "down" : "same") as CountryFigure["way"];
const tidy = (v: number, decimals = 0) => (decimals ? Number(v.toFixed(decimals)) : Math.round(v));

/** `rated`: the countries with a loan rate today, whether or not there is one for 2019. */
export function passport(L: Lang, job: StepFile, paid: StepFile, checks: PriceChecks, rated: string[] = []): Passport {
  const rates = rateChart(L, job, "jobless_per_1000");
  const span = (to: number) => Array.from({ length: to - PERSON.year + 1 }, (_, i) => PERSON.year + i);

  const jobFigure = (iso: string): CountryFigure | undefined => {
    const row = rates.rows.find((r) => r.iso === iso);
    const apart = rates.others.find((r) => r.iso === iso);
    const group = rates.broke.find((g) => g.rows.some((r) => r.iso === iso));
    const own = row ?? group?.rows.find((r) => r.iso === iso);
    const [value, was, delta, tone] = own ? [own.nowText, own.wasText, own.change, own.tone] : apart ? [apart.now, apart.was, apart.change, apart.tone] : [];
    const newest = own ?? apart;
    if (!value || !was || !tone || !newest) return;
    const series = seriesFor(job, "jobless_per_1000", iso);
    let provMask = 0;
    const years = span(newest.year).map((y, i) => {
      if (series?.points.find((pt) => pt.year === y)?.provisional) provMask |= 1 << i;
      const v = valueAt(series, y);
      return v == null ? null : tidy(v);
    });
    return {
      year: newest.year,
      through: newest.through,
      ...(own?.stopped ? { stopped: true } : {}),
      // Another survey can cover other ages (India: 15–29), and the card says whose it is.
      ...(series && series.age !== "15-24" ? { who: series.age.replace("-", "–") } : {}),
      ...(firstAge(job, "jobless_per_1000", iso) === 16 ? { fifteen: true } : {}),
      metric: packMetric(newest.metric, `${iso} card`),
      value, short: value, was, delta: delta ?? null, tone, way: tone === "same" ? "same" : tone === "worse" ? "up" : "down",
      ...(apart ? { note: L.t.job.estimate(rates.rows.length).mine, ticket: "estimate" as const } : group ? { note: group.mine, ticket: newest.year } : {}),
      years,
      ...(provMask ? { prov: provMask } : {}),
    };
  };

  const paidFigure = (id: ChartId, iso: string): CountryFigure | undefined => {
    const mine = changeChart(L, paid, id, checks, iso, rated).groups.find((g) => g.id === "mine");
    const rows = mine?.rows.filter((r) => r.pay !== null) ?? [];
    if (!mine || !rows.length) return;
    const [first, second] = rows;
    const other = mine.rows.find((r) => r.pay === null)?.result;
    const only = !!first.priceOnly;
    const verdict = verdictFor(paid, checks, iso, id, rated)!;
    const plainTitle = mine.title === L.t.common.yourCountry;
    // A price alone has no result in words: there the verdict says whether the two counts differ.
    const same = only ? verdict.status !== "split" : !second || first.result === second.result;
    /** Low to high, whichever count comes first. */
    const range = (a: number, b: number, say: (v: number) => string) => {
      const [low, high] = [Math.min(a, b), Math.max(a, b)].map(say);
      return low === high ? low : joined(`${low}–${high}`);
    };
    const fixed = (v: number) => L.f.fixed(v, 1);
    const percent = (v: number) => L.f.int(PERSON.rentShare + v);
    const price = first.price && range(first.price.now, second?.price?.now ?? first.price.now, fixed);
    /** Two official pay counts on Pay: one range where both leave money, or both are short; else both answers. */
    const both = () => {
      const [a, b] = [first.off, second!.off];
      return a * b > 0 ? (a > 0 ? L.t.paid.left : L.t.paid.short_)(range(Math.abs(a), Math.abs(b), L.f.int)) : L.t.passport.either(first.result, second!.result);
    };
    const short = only ? L.t.paid.yearsOfPay(price!)
      : same ? first.result
      : id === "pay" ? both()
      : L.f.percentOf(range(first.off, second.off, id === "rent" ? percent : (v) => L.f.int(PERSON.payShare + v)));
    const { year, through } = first;
    /** "-Q1" where the years before run to March, not December: the costs beside a survey of April. */
    const before = periodFor(paid, iso, id, year - 1)?.period;
    const ends = before && new RegExp(`^${year - 1}(-Q[1-3])$`).exec(before)?.[1];
    const ratio = seriesFor(paid, only ? MEASURE.homes : CHARTS[id].measure, iso);
    const needPayOff = id === "pay" && !seriesFor(paid, MEASURE.rentIndex, iso);
    let provMask = 0;
    const payOff: (number | null)[] = [];
    const bars = span(year).map((y, i): [number | null, Tone] => {
      // Each year's bar takes both figures over one period, the row's own for the newest.
      const period = y === year ? through : periodFor(paid, iso, id, y)?.period;
      if (!period || !period.startsWith(String(y))) {
        if (needPayOff) payOff.push(null);
        return [null, "same"];
      }
      const prov = ratio
        ? !!pointAt(ratio, period)?.provisional
        : [MEASURE.pay, MEASURE.rentIndex].some((m) => !!pointAt(seriesFor(paid, m, iso), period)?.provisional);
      if (prov) provMask |= 1 << i;
      const beside = sides(paid, id === "rent" ? MEASURE.rentIndex : id === "pay" ? MEASURE.cpi : only ? MEASURE.house : MEASURE.payment, iso, period);
      if (!beside) {
        if (needPayOff) payOff.push(null);
        return [null, "same"];
      }
      const { pay, cost: thing } = beside;
      if (needPayOff) payOff.push(round((PERSON.pay * pay) / 100) - round((PERSON.pay * thing) / 100));
      const value = only ? priceYearsOfPay(thing, pay) : tidy(id === "pay" ? (PERSON.pay * pay) / thing : ((id === "rent" ? PERSON.rentShare : PERSON.payShare) * thing) / pay);
      return [value, y === year ? verdict.tone : pairTone(verdict.basis, thing, pay)];
    });
    // The price in years of pay, then and now: the one figure where there is no loan rate.
    const moved = only ? Number((first.price!.now - PERSON.homeYears).toFixed(1)) : 0;
    const urban = !!first.urban;
    /** A price-only title already says "only": the urban one is a clause of its own, not a second "only" after it. */
    const inTowns = (title: string) => {
      const { group } = L.t.paid;
      return title === group.yourCountryPriceOnly ? group.yourCountryPriceOnlyUrban
        : title === group.yourCountryNoRate ? group.yourCountryNoRateUrban : `${title} · ${L.t.paid.urbanOnly}`;
    };
    const stopped = !!first.stopped;
    const ticket = urban ? id : mine.title === L.t.paid.group.yourCountrySplit ? "split" as const : stopped ? year : undefined;
    return {
      year,
      through,
      ...(stopped ? { stopped } : {}),
      ...(!same && second && second.pay !== null && second.through !== through ? { secondThrough: second.through } : {}),
      metric: packMetric(!same && second ? together(L, first.metric, second.metric) : first.metric, `${iso} card`),
      ...(ends ? { ends } : {}),
      who: first.who!.split(" · ")[0],
      value: only ? short : same ? first.result : L.t.passport.either(first.result, second.result),
      // The tile is narrow: years take the short unit there.
      short: only ? L.t.paid.shortYears(price!, price === fixed(1)) : short,
      delta: only ? (!same ? null : !moved ? L.t.common.noChange : verdict.tone === "same" ? L.t.common.aboutSame : `${moved > 0 ? "↑" : "↓"}\u00a0${L.t.paid.shortYears(fixed(Math.abs(moved)), Math.abs(Math.abs(moved) - 1) < 0.05)}`) : same ? first.changeLong ?? first.change : null,
      ...(ticket ? { ticket } : {}),
      was: only ? L.t.paid.yearsOfPay(L.f.num(PERSON.homeYears)) : id === "pay" ? L.t.paid.nothingLeft : L.f.percentOf(L.f.num(id === "rent" ? PERSON.rentShare : PERSON.payShare)),
      ...(id === "pay" && same ? { sums: [plain(L, first.pay!), plain(L, first.cost!)] as [string, string] } : {}),
      tone: verdict.tone,
      way: verdict.tone === "same" ? "same" : way(only ? (same ? moved : 0) : first.off),
      ...(plainTitle ? {} : { note: urban ? inTowns(mine.title) : mine.title }),
      ...(!same ? { differ: true } : {}),
      ...(other ? { other } : {}),
      ...(only ? { priceOnly: true } : id === "buy" ? { price: price! } : {}),
      years: bars.map(([v]) => v),
      ...(provMask ? { prov: provMask } : {}),
      ...(needPayOff ? { payOff } : {}),
      tones: packTones(bars.map(([, tone]) => tone)),
    };
  };

  const made: Record<ChartId, string[]> = { pay: [MEASURE.pay, MEASURE.cpi], rent: [MEASURE.pay, MEASURE.rentIndex], buy: [MEASURE.pay, MEASURE.house, MEASURE.payment, MEASURE.mortgageRate] };
  const countries: Passport["countries"] = paid.countries.map(({ iso3: iso }) => {
    const [j, p, r, b] = [jobFigure(iso), paidFigure("pay", iso), paidFigure("rent", iso), paidFigure("buy", iso)];
    return { iso, ...(j ? { job: j } : {}), ...(p ? { pay: p } : {}), ...(r ? { rent: r } : {}), ...(b ? { buy: b } : {}) };
  });
  const all = (id: FigureId) => countries.flatMap((c) => (c[id] ? [c[id]] : [])).every((x) => readMetric(x.metric, id).is_estimate);
  const of = (id: FigureId, sources: string) => [id, { sources, ...(all(id) ? { estimates: true } : {}) }];
  return {
    of: Object.fromEntries([
      of("job", publishers(L, job, ["jobless_per_1000"])),
      ...(["pay", "rent", "buy"] as const).map((id) => of(id, publishers(L, paid, made[id], undefined, [L.t.officialStatistics]))),
    ]) as Passport["of"],
    countries,
  };
}

