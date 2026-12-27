/**
 * The only place a Pay, Renting, Buying or My pay verdict is decided. Every chart, card, tile, ticket and year bar reads it
 * from here, so one country can never have two colours (docs/page-template.md).
 */
import { PERSON } from "./example";
import type { PriceChecks, StepFile } from "./data";
import { CHARTS, MEASURE, cityHomes, countedCountries, payCut, periodFor, priceYearsOfPay, sides, valueFor, type VerdictKind } from "./figures";
import { periodOf, round, seriesFor, type Tone } from "./story";

/* The pair rules: one thing against pay, each as an index of the same start (100). One function per rule. */

/**
 * The one tolerance on the site: two figures within 1% of each other are even, exactly 1% apart too, whatever the last
 * binary digit says. Every verdict below that reads "about the same" asks this.
 */
export const even = (payIndex: number, cpiIndex: number) => Number(Math.abs((100 * payIndex) / cpiIndex - 100).toFixed(9)) <= 1;

/** An index against its start of 100. */
export const direction = (index: number): "up" | "down" | "same" => (even(index, 100) ? "same" : index > 100 ? "up" : "down");

/** Pay against living costs. */
export const payTone = (payIndex: number, cpiIndex: number): Tone => (even(payIndex, cpiIndex) ? "same" : payIndex > cpiIndex ? "better" : "worse");

/** What rent, or the payment on a new home loan, took of pay (%), once both had moved from 2019 = 100. */
export const shareNow = (id: "rent" | "buy", thing: number, payIndex: number) => (CHARTS[id].was * thing) / payIndex;

/** The rule of rent and the loan payment: within 1% of pay, or the same printed share, is no change. A colour never stands on a figure that reads the same. */
export function shareTone(id: "rent" | "buy", thing: number, payIndex: number): Tone {
  if (even(thing, payIndex) || round(shareNow(id, thing, payIndex)) === CHARTS[id].was) return "same";
  return shareNow(id, thing, payIndex) > CHARTS[id].was ? "worse" : "better";
}

/** The same rule for the price of a home itself, in years of pay. */
export function priceTone(house: number, payIndex: number): Tone {
  if (even(house, payIndex) || priceYearsOfPay(house, payIndex) === PERSON.homeYears) return "same";
  return priceYearsOfPay(house, payIndex) > PERSON.homeYears ? "worse" : "better";
}

/** What is set against pay: living costs, rent, the payment on a new home loan, or a home's price. */
export type Basis = "costs" | "rent" | "payment" | "price";

export function pairTone(basis: Basis, thing: number, payIndex: number): Tone {
  if (basis === "costs") return payTone(payIndex, thing);
  if (basis === "price") return priceTone(thing, payIndex);
  return shareTone(basis === "rent" ? "rent" : "buy", thing, payIndex);
}

/** Living costs alone, on Inflation: dearer than in the first year is worse, by the same tolerance. */
export const costTone = (now: number, was: number): Tone => (even(now, was) ? "same" : now > was ? "worse" : "better");

/** A head count or a jobless rate: printed the same, or within 1%, is grey. Otherwise more is worse, except for open jobs. */
export function countTone(now: number, was: number, moreIsWorse = true, printedSame = now === was): Tone {
  if (printedSame || even(now, was)) return "same";
  return now > was === moreIsWorse ? "worse" : "better";
}

/** The jobs card's year bars, against the first year. */
export const jobTone = (first: number | null, v: number): Tone => (first === null ? "same" : countTone(v, first));

/** One letter a year, so the card adds little to what a page is sent. */
export const packTones = (tones: Tone[]) => tones.map((t) => t[0]).join("");
export const toneAt = (packed: string, i: number): Tone => ({ b: "better", w: "worse", s: "same" } as const)[packed[i] as "b" | "w" | "s"];

/** Buying judges the loan payment; only where there is none since 2019, the price. */
export function buyBasis(data: StepFile, iso: string): "payment" | "price" {
  const period = periodFor(data, iso, "buy")?.period ?? "";
  return !sides(data, MEASURE.payment, iso, period) && sides(data, MEASURE.house, iso, period) ? "price" : "payment";
}

/** Two official pay counts point different ways, by more than a rounding step. */
const disagree = (ours: number, other: number) => direction(ours) !== direction(other) && Math.abs(ours - other) > 2;

/** The example person by one official count of pay. */
export interface Answer {
  second: boolean;
  /** Null for a count of other years, or of a period without this figure: it says only what pay bought. */
  payIndex: number | null;
  /** Living costs, rent or the loan payment; null where only a price is known. */
  against: number | null;
  /** Buying: the home price index and the pay index it is set against. */
  house: number | null;
  housePay: number | null;
  period: string;
  year: number;
  /** A count of other years than ours. */
  older: boolean;
  /** The colour it is shown in: the country's one answer, on every count. */
  tone: Tone;
  /** This count by itself is even, or says nothing to set against: for its words, never for a colour. */
  level: boolean;
}

/** Where a country stands on a chart. */
export type Group = "up" | "down" | "same" | "split" | "urban" | "broke" | "price" | "noRate";
/** One colour; grey because about the same; or grey because the two official counts give different answers. */
export type Status = "clear" | "level" | "split";

export interface Verdict {
  group: Group;
  basis: Basis;
  /** The country's one answer for the example person. Split is always grey. */
  tone: Tone;
  status: Status;
  period: string;
  year: number;
  /** Ours first; the second only where the chart shows it. */
  answers: Answer[];
}

/**
 * The verdict of one country on one chart, from 2019 to its newest figure. Null without a figure. `rated` are the countries
 * with a loan rate today: it only tells which of two price-only groups a country is in.
 */
export function verdictFor(data: StepFile, checks: PriceChecks, iso: string, kind: VerdictKind, rated: string[] = []): Verdict | null {
  // Each country to its own newest figure; a series a change of survey ends is never carried across it.
  const { period, year } = periodFor(data, iso, kind) ?? { period: "", year: 0 };
  const at = (m: string, when = period) => valueFor(data, m, iso, when);
  const isPriceSlice = kind === "buyPrice";
  const c = isPriceSlice ? CHARTS.buy : CHARTS[kind];
  const against = isPriceSlice ? null : sides(data, c.thing, iso, period);
  // Buying: the price of the home has its own ratio to pay.
  const home = kind === "buy" || isPriceSlice ? sides(data, MEASURE.house, iso, period) : null;
  const priceOnly = isPriceSlice ? !!home : !against && !!home;
  const [pay, thing, house] = [against?.pay ?? home?.pay, against?.cost, home?.cost ?? null];
  if (pay == null || (thing == null && !priceOnly)) return null;
  const basis: Basis = kind === "pay" ? "costs" : kind === "rent" ? "rent" : priceOnly ? "price" : "payment";
  const cpi = sides(data, MEASURE.cpi, iso, period)?.cost ?? at(MEASURE.cpi) ?? valueFor(data, MEASURE.cpi, iso, period);
  const check = checks.countries.find((x) => x.iso3 === iso)!.pay_check;
  // A count of other years says what pay bought in those years; it is never set against this year's costs.
  const older = check.from_year !== String(PERSON.year);
  /** The second count covers its own period, so costs, rent and homes are taken over that one too. */
  const otherPeriod = periodOf({ year: 0, ...check });
  const costsThen = older ? null : at(MEASURE.cpi, otherPeriod) ?? (priceOnly ? (sides(data, MEASURE.cpi, iso, otherPeriod)?.cost ?? null) : null);
  const thingThen = older ? null : kind === "pay" ? costsThen : isPriceSlice ? null : at(c.thing, otherPeriod);
  const second = costsThen === null ? null : (costsThen * check.real_pay_index) / 100;
  // A price alone takes the home figure the ratio holds for that period, as our own count does.
  const houseThen = kind !== "buy" && !isPriceSlice ? null : at(MEASURE.house, otherPeriod) ?? (priceOnly ? (sides(data, MEASURE.house, iso, otherPeriod)?.cost ?? null) : null);

  const answer = (payIndex: number, isSecond: boolean): Answer => {
    const [beside, when, homes] = isSecond ? [thingThen, otherPeriod, houseThen] : [thing ?? null, period, house];
    const housePay = homes == null ? null : isSecond ? payIndex : (home?.pay ?? payIndex);
    return {
      second: isSecond, payIndex, against: beside, house: homes, housePay, period: when, older: isSecond && older,
      year: isSecond ? Number(when.slice(0, 4)) : year,
      tone: beside == null ? pairTone("price", homes!, housePay!) : pairTone(basis, beside, payIndex),
      level: (beside == null ? pairTone("price", homes!, housePay!) : pairTone(basis, beside, payIndex)) === "same",
    };
  };
  /** A count of other years, or of a period the file has no costs for, says only what pay bought. */
  const otherAnswer = (): Answer =>
    second !== null && (priceOnly ? houseThen : thingThen) !== null ? answer(second, true)
      : { second: true, payIndex: null, against: null, house: null, housePay: null, older, period: older ? period : otherPeriod, year: older ? year : Number(otherPeriod.slice(0, 4)), tone: "same", level: true };
  const out = (group: Group, answers: Answer[], differ = false): Verdict => {
    // A colour only where every count shown gives it.
    const tones = new Set(answers.filter((a) => a.payIndex !== null).map((a) => a.tone));
    const tone: Tone = !differ && tones.size === 1 ? answers[0].tone : "same";
    // One country, one colour: a count shown beside the answer wears the answer's colour, and keeps its own words and numbers.
    return { group, basis, tone, status: differ ? "split" : tone === "same" ? "level" : "clear", period, year, answers: answers.map((a) => ({ ...a, tone })) };
  };

  if (isPriceSlice) {
    const counted = countedCountries(data).includes(iso);
    const whole = !cityHomes(data, iso);
    const comparable = counted && whole;
    const index = (100 * house!) / pay;
    const theirs =
      second !== null && houseThen !== null
        ? (100 * houseThen) / second
        : cpi !== null
          ? (100 * house!) / ((cpi * check.real_pay_index) / 100)
          : null;
    const differ = !older && theirs !== null && disagree(index, theirs);
    if (!comparable || differ) {
      const showSecond = differ || (!counted && !older);
      const group: Group = payCut(data, iso) !== null ? "broke" : comparable ? "split" : "urban";
      return out(group, [answer(pay, false), ...(showSecond ? [otherAnswer()] : [])], differ);
    }
    const own = answer(pay, false);
    const side: Group = own.tone === "same" ? "same" : priceYearsOfPay(house!, pay) > PERSON.homeYears ? "up" : "down";
    return out(side, [side === "same" ? { ...own, tone: "same" } : own]);
  }

  if (thing == null) {
    // Only a price. The second count is weighed as it is for a payment; it is shown where the two point different ways.
    const group = rated.includes(iso) || seriesFor(data, MEASURE.mortgageRate, iso)?.points.length ? "price" : "noRate";
    const theirs = second !== null && houseThen !== null ? (100 * houseThen) / second : (100 * house!) / ((cpi! * check.real_pay_index) / 100);
    const differ = !older && disagree((100 * house!) / pay, theirs);
    return out(group, [answer(pay, false), ...(differ ? [otherAnswer()] : [])], differ);
  }
  const counted = countedCountries(data).includes(iso);
  const whole = kind !== "buy" || !cityHomes(data, iso);
  const comparable = counted && at(c.measure) != null && whole;
  // Both as an index of 2019, the way the heading counts them.
  const [index, other] = kind === "pay" ? [at(c.measure)!, check.real_pay_index] : [(100 * thing) / pay, second !== null && thingThen !== null ? (100 * thingThen) / second : (100 * thing) / ((cpi! * check.real_pay_index) / 100)];
  const agreed = comparable && direction(index) === direction(other);
  // A second count of other years says something about pay and living costs only, so it stands on Pay alone.
  // A country gets one answer only when two official counts of pay agree on it and everyone in the country is covered.
  if (!comparable || (!agreed && disagree(index, other))) {
    const one = (!whole && counted && !disagree(index, other)) || (older && kind !== "pay");
    const differ = !one && disagree(index, other);
    return out(payCut(data, iso) !== null ? "broke" : comparable ? "split" : "urban", [answer(pay, false), ...(one ? [] : [otherAnswer()])], differ);
  }
  const own = answer(pay, false);
  // A figure that still prints as in 2019 has not moved for a reader, so it is grouped with those.
  const side = agreed && own.tone !== "same" ? direction(index) : "same";
  // A row under "about the same" stays grey: colour is for a change worth seeing.
  return out(side, [side === "same" ? { ...own, tone: "same" } : own]);
}
