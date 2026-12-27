/**
 * Reading "Getting paid" figures: which period a country's figure covers, and pay beside the thing it is set against.
 * No verdict is decided here (verdict.ts) and no sentence is written here (step3.ts).
 */
import { PERSON, RENT } from "./example";
import type { StepFile } from "./data";
import { cutAt, latest, periodOf, pointAt, round, seriesFor } from "./story";

export const MEASURE = {
  real: "real_pay_index_2019",
  homes: "housing_squeeze_index_2019",
  rent: "rent_squeeze_index_2019",
  pay: "nominal_pay_index_2019",
  cpi: "cpi_index_2019",
  house: "house_price_index_2019",
  rentIndex: "rent_index_2019",
  mortgageRate: "mortgage_rate",
  payment: "payment_index_2019",
  paymentSqueeze: "payment_squeeze_index_2019",
} as const;

export type ChartId = "pay" | "rent" | "buy";
export type VerdictKind = ChartId | "buyPrice";

export const CHARTS = {
  pay: { measure: MEASURE.real, thing: MEASURE.cpi, base: PERSON.pay, was: 0, upIsGood: true },
  rent: { measure: MEASURE.rent, thing: MEASURE.rentIndex, base: RENT, was: PERSON.rentShare, upIsGood: false },
  buy: { measure: MEASURE.paymentSqueeze, thing: MEASURE.payment, base: (PERSON.pay * PERSON.payShare) / 100, was: PERSON.payShare, upIsGood: false },
} as const;

/** A home's price in years of pay, to one decimal: five years in 2019, then the rises of home prices and pay. */
export const priceYearsOfPay = (house: number, payIndex: number) => round((10 * PERSON.homeYears * house) / payIndex) / 10;

/** First year of the survey change that ends a country's pay series, where the data declares one. */
export const payCut = (data: StepFile, iso: string) => cutAt(seriesFor(data, MEASURE.pay, iso));

/**
 * China's pay covers non-private units in urban areas only, so it is shown but not counted. Neither is a country whose pay
 * series ends before a change of survey. A yearly series that ends earlier than a monthly one is counted like the others.
 */
export const urbanPay = (data: StepFile, iso: string) => seriesFor(data, MEASURE.pay, iso)?.geo_scope === "urban";

export function countedCountries(data: StepFile): string[] {
  return data.countries.map((c) => c.iso3).filter((iso) => payCut(data, iso) === null && !urbanPay(data, iso));
}

/** Home prices of Brazil, China and India come from cities, not the whole country. */
export const cityHomes = (data: StepFile, iso: string) => seriesFor(data, MEASURE.house, iso)?.geo_scope === "urban";

/** Rent series restricted to urban areas (India). */
export const urbanRent = (data: StepFile, iso: string) => seriesFor(data, MEASURE.rentIndex, iso)?.geo_scope === "urban";

/** The ratio the file holds for each thing pay is set beside. */
export const RATIO_OF: Record<string, string> = { [MEASURE.cpi]: MEASURE.real, [MEASURE.rentIndex]: MEASURE.rent, [MEASURE.house]: MEASURE.homes, [MEASURE.payment]: MEASURE.paymentSqueeze };

/**
 * One index over one period: its own point. A run of quarters the series has no point for ("Jan–Sep") is read from the
 * ratio of that same run, which divides it against the same months of 2019. Null where the file has neither.
 */
export function valueFor(data: StepFile, measure: string, iso: string, period: string): number | null {
  const own = pointAt(seriesFor(data, measure, iso), period)?.value;
  const run = period.includes("/") ? pointAt(seriesFor(data, RATIO_OF[measure], iso), period)?.cost_index : undefined;
  return own ?? run ?? null;
}

/**
 * Pay and the thing set beside it over one period, each 2019 = 100: the two figures the ratio's own point divides, so a row
 * adds up to what the chart counts. Where a country has no such ratio, the two series, both of that very period.
 */
export function sides(data: StepFile, thing: string, iso: string, period: string): { pay: number; cost: number } | null {
  const ratio = seriesFor(data, RATIO_OF[thing], iso);
  if (ratio) {
    const p = pointAt(ratio, period);
    return p?.pay_index == null || p.cost_index == null ? null : { pay: p.pay_index, cost: p.cost_index };
  }
  const [pay, cost] = [valueFor(data, MEASURE.pay, iso, period), valueFor(data, thing, iso, period)];
  return pay == null || cost == null ? null : { pay, cost };
}

/** What pay and the thing each rose from the year `from` to `period`, unrounded, in percent, both over the ratio's windows. */
export function pairRise(data: StepFile, thing: string, iso: string, from: number, period: string): { pay: number; cost: number } | null {
  const first = (seriesFor(data, RATIO_OF[thing], iso) ?? seriesFor(data, MEASURE.pay, iso))?.points.find((p) => p.year === from);
  const [then, now] = [first && sides(data, thing, iso, periodOf(first)), sides(data, thing, iso, period)];
  return then && now ? { pay: 100 * (now.pay / then.pay - 1), cost: 100 * (now.cost / then.cost - 1) } : null;
}

/** What each chart's period is taken from: its own ratio where the file has it, else the pay series. */
const PERIOD_OF = {
  pay: [MEASURE.real],
  rent: [MEASURE.rent],
  buy: [MEASURE.paymentSqueeze, MEASURE.homes],
  buyPrice: [MEASURE.homes],
} as const;

/** The newest period of one country's figure on one chart, and its year. Null without a pay figure. */
export function periodFor(data: StepFile, iso: string, id: VerdictKind, year = Infinity): { period: string; year: number } | null {
  const at = (m: string) => seriesFor(data, m, iso)?.points.findLast((p) => p.year <= year);
  const p = [...PERIOD_OF[id], MEASURE.pay].map(at).find((x) => x);
  return p ? { period: periodOf(p), year: p.year } : null;
}

/** The newest period of a country's living costs: what "now" means for pay the reader types. */
export const costPeriod = (data: StepFile, iso: string) => periodOf(latest(seriesFor(data, MEASURE.cpi, iso))!);
/** The newest period the average pay figure can be set against living costs. */
export const payPeriod = (data: StepFile, iso: string) => periodFor(data, iso, "pay")!.period;
