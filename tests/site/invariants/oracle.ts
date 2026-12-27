/** The sums done again, from the raw files, in short formulas of our own. Nothing here imports the site. */
import { readFileSync } from "node:fs";

const file = (path: string) => JSON.parse(readFileSync(new URL(`../../../${path}`, import.meta.url), "utf8"));
export const RAW = {
  paid: file("public/data/getting-paid.json"),
  job: file("public/data/getting-a-job.json"),
  home: file("public/data/home-affordability.json"),
  checks: file("public/data/price-checks.json"),
  manifest: file("data/clean/manifest.json"),
};

/** Half up, safe against 28.499999999. */
export const half = (v: number) => Math.floor(Number(v.toFixed(6)) + 0.5);
export const ISOS: string[] = RAW.paid.countries.map((c: { iso3: string }) => c.iso3);

/** First year of an unlinked survey break after 2019, per country, for the given sources. */
export function unlinked(...inputs: string[]): Record<string, number> {
  const out: Record<string, number> = {};
  const walk = (o: any) => {
    for (const b of o.breaks ?? []) if (!b.spliced && +b.period.slice(0, 4) > 2019) out[b.iso3] = Math.min(out[b.iso3] ?? 9999, +b.period.slice(0, 4));
  };
  for (const entry of Object.values<any>(RAW.manifest.inputs)) if (inputs.includes(entry.id ?? entry.name)) walk(entry);
  return out;
}
/** The first year of a pay survey that is not linked to the one before it, per country, as the manifest declares it. */
export const PAY_BREAKS: Record<string, number> = unlinked("monthly_pay_age", "gb_youth_pay", "jp_youth_pay");

const series = (data: any, measure: string, iso: string) => data.comparison.find((s: any) => s.measure === measure && s.country === iso);
export const at = (data: any, measure: string, iso: string, year: number): number | null => series(data, measure, iso)?.points.find((p: any) => p.year === year)?.value ?? null;
/** The countries with a loan rate today, from the "Can I buy?" file. */
export const RATED: string[] = (file("public/data/home-affordability.json") as { countries: { iso3: string }[] }).countries.map((c) => c.iso3);
export const M = { real: "real_pay_index_2019", pay: "nominal_pay_index_2019", cpi: "cpi_index_2019", rent: "rent_index_2019", house: "house_price_index_2019", rate: "mortgage_rate", payment: "payment_index_2019", paymentSqueeze: "payment_squeeze_index_2019", rentSqueeze: "rent_squeeze_index_2019", homeSqueeze: "housing_squeeze_index_2019" };

/** Figures from cities or towns only: the series the file itself marks as covering less than the nation. */
const townsOnly = (measure: string) => RAW.paid.comparison.filter((s: any) => s.measure === measure && s.geo_scope && s.geo_scope !== "national").map((s: any) => s.country as string);
export const CITY_HOMES = townsOnly("house_price_index_2019");
export const CITY_RENT = townsOnly("rent_index_2019");
export const CITY_PAY = townsOnly("nominal_pay_index_2019");
export const counted = (iso: string) => !CITY_PAY.includes(iso) && !PAY_BREAKS[iso];
/** The period a point covers, in one spelling: four quarters that end in a fourth quarter are the calendar year. */
export const nameOfPoint = (p: { year: number; through?: string; since?: string }) => (p.since ? `${p.since}/${p.through}` : String(p.through ?? p.year).replace(/-Q4$/, ""));
/** The last whole quarter before a survey month. */
const before = (month: string) => {
  const [y, m] = month.split("-").map(Number);
  const q = Math.floor((m - 1) / 3);
  return q ? `${y}-Q${q}` : String(y - 1);
};
const pointOf = (data: any, measure: string, iso: string, period: string): number | null => {
  const points: any[] = series(data, measure, iso)?.points ?? [];
  const own = points.find((p) => nameOfPoint(p) === period) ?? points.find((p) => /^\d{4}-\d\d$/.test(nameOfPoint(p)) && before(nameOfPoint(p)) === period);
  return own?.value ?? null;
};
/** Which ratio sets each thing against pay. */
export const RATIO_OF: Record<string, string> = { [M.cpi]: M.real, [M.rent]: M.rentSqueeze, [M.house]: M.homeSqueeze, [M.payment]: M.paymentSqueeze };
/** One index over one period: its own point; a run of quarters it has no point for comes from the ratio of that run. */
export function value(data: any, measure: string, iso: string, period: string): number | null {
  const own = pointOf(data, measure, iso, period);
  if (own !== null || !period.includes("/")) return own;
  return series(data, RATIO_OF[measure], iso)?.points.find((p: any) => nameOfPoint(p) === period)?.cost_index ?? null;
}
/** Pay and a thing over one period: the parts on the ratio's point; where a country has no such ratio, the two series. */
export function sides(data: any, thing: string, iso: string, period: string): { pay: number; cost: number } | null {
  const points: any[] | undefined = series(data, RATIO_OF[thing], iso)?.points;
  if (points) {
    const p = points.find((x) => nameOfPoint(x) === period);
    return p ? { pay: p.pay_index, cost: p.cost_index } : null;
  }
  const [pay, cost] = [pointOf(data, M.pay, iso, period), pointOf(data, thing, iso, period)];
  return pay == null || cost == null ? null : { pay, cost };
}
/** What pay and a thing each rose from `from` to `period`, in percent, over the ratio's own windows. */
export function pairRise(thing: string, iso: string, from: number, period: string): { pay: number; cost: number } | null {
  const first = (series(RAW.paid, RATIO_OF[thing], iso) ?? series(RAW.paid, M.pay, iso))?.points.find((p: any) => p.year === from);
  const [then, now] = [first && sides(RAW.paid, thing, iso, nameOfPoint(first)), sides(RAW.paid, thing, iso, period)];
  return then && now ? { pay: 100 * (now.pay / then.pay - 1), cost: 100 * (now.cost / then.cost - 1) } : null;
}
/** The newest point a tab's row is taken from: its own ratio where the file has one, else pay. */
export function newest(data: any, iso: string, tab: Tab, year = 9999): { year: number; through?: string } | undefined {
  const own = { pay: [M.real], rent: [M.rentSqueeze], buy: [M.paymentSqueeze, M.homeSqueeze] }[tab];
  return [...own, M.pay].map((m) => series(data, m, iso)?.points.findLast((p: any) => p.year <= year)).find((p) => p);
}
export const yearOf = (iso: string, tab: Tab = "pay") => newest(RAW.paid, iso, tab)!.year;
export const periodOf = (iso: string, tab: Tab = "pay") => nameOfPoint(newest(RAW.paid, iso, tab)!);
/** The latest year any series of a file reaches. */
export const lastYearIn = (data: any): number => Math.max(...data.comparison.flatMap((s: any) => s.points.map((p: any) => p.year)));
export const ageOf = (iso: string): string => series(RAW.paid, M.pay, iso).age;

export const annuity = (loan: number, percent: number, years: number) => (loan * percent) / 1200 / (1 - (1 + percent / 1200) ** (-12 * years));
export const priceYears = (house: number, pay: number) => half((50 * house) / pay) / 10;

export interface Row {
  iso: string;
  second: boolean;
  year: number;
  through: string;
  pay: number | null;
  cost: number | null;
  /** The number printed as the result. */
  result: number | null;
  tone: "worse" | "better" | "same";
  price: number | null;
}
export type Tab = "pay" | "rent" | "buy";

const dir = (index: number) => (Number(Math.abs(index - 100).toFixed(9)) <= 1 ? "same" : index > 100 ? "up" : "down");

/** One country, one colour: every count shown wears the colour they all give, and grey where they differ. */
const oneColour = (rows: Row[], differ: boolean): Row[] => {
  const tones = new Set(rows.filter((r) => r.pay !== null).map((r) => r.tone));
  const tone = !differ && tones.size === 1 ? rows[0].tone : "same";
  return rows.map((r) => ({ ...r, tone }));
};

/** Pay, Renting and Buying: which group each country is in, and the figures on its rows. */
export function tab(id: Tab) {
  const groups: Record<string, Row[]> = {};
  const missing: string[] = [];
  for (const iso of ISOS) {
    if (!newest(RAW.paid, iso, id)) {
      missing.push(iso);
      continue;
    }
    const [y, period] = [yearOf(iso, id), periodOf(iso, id)];
    const get = (m: string, when = period) => value(RAW.paid, m, iso, when);
    const thingMeasure = id === "pay" ? M.cpi : id === "rent" ? M.rent : M.payment;
    const [beside, home] = [sides(RAW.paid, thingMeasure, iso, period), id === "buy" ? sides(RAW.paid, M.house, iso, period) : null];
    const [pay, cpi, house] = [beside?.pay ?? home?.pay ?? null, sides(RAW.paid, M.cpi, iso, period)?.cost ?? get(M.cpi)!, home?.cost ?? null];
    const thingOf = (when: string) => get(thingMeasure, when);
    const thing = beside?.cost ?? null;
    const priceOnly = id === "buy" && thing == null && house != null;
    /** A price alone takes the home figure the ratio holds for a period, where the series has no point of its own. */
    const homeThen = (when: string) => get(M.house, when) ?? (priceOnly ? sides(RAW.paid, M.house, iso, when)?.cost ?? null : null);
    if (pay == null || (thing == null && !priceOnly)) {
      missing.push(iso);
      continue;
    }
    const check = RAW.checks.countries.find((c: any) => c.iso3 === iso).pay_check;
    const older = check.from_year !== "2019";
    // The second count is over its own period: costs, rent and homes are taken over that one too.
    const other = nameOfPoint({ year: 0, ...check });
    const costsThen = older ? null : get(M.cpi, other) ?? (priceOnly ? sides(RAW.paid, M.cpi, iso, other)?.cost ?? null : null);
    const thingThen = older ? null : thingOf(other);
    const secondPay = costsThen === null ? null : (costsThen * check.real_pay_index) / 100;
    const answer = (payIndex: number, second: boolean): Row => {
      if (second && (secondPay === null || (priceOnly ? homeThen(other) : thingThen) === null)) {
        const when = older ? period : other;
        return { iso, second, year: older ? y : +other.slice(0, 4), through: when, pay: null, cost: null, result: half(Math.abs(check.real_pay_index - 100)), tone: "same", price: null };
      }
      const [against, when] = second ? [thingThen, other] : [thing, period];
      const costs = second ? costsThen! : cpi;
      const homes = id !== "buy" ? null : second ? homeThen(other) : house;
      const price = homes == null ? null : priceYears(homes, second ? payIndex : (home?.pay ?? payIndex));
      const base = { iso, second, year: second ? +when.slice(0, 4) : y, through: when, pay: half(10 * payIndex), price };
      // A price with no loan payment: grey within 1% of pay, else dearer or cheaper.
      if (against == null) {
        const moved = dir((100 * homes!) / (home?.pay ?? payIndex));
        return { ...base, cost: null, result: null, tone: moved === "same" ? "same" : price! > 5 ? "worse" : "better" };
      }
      if (id === "pay") {
        const [cost, off] = [half(10 * against), half(10 * payIndex) - half(10 * against)];
        const even = Math.abs((100 * payIndex) / costs - 100) <= 1;
        return { ...base, cost, result: Math.abs(off), tone: even || !off ? "same" : off > 0 ? "better" : "worse" };
      }
      const now = (30 * against) / payIndex;
      const same = dir((100 * against) / payIndex) === "same";
      return { ...base, cost: half(3 * against), result: half(now), tone: same ? "same" : now > 30 ? "worse" : "better" };
    };
    if (thing == null) {
      // Today's loan rate but none for 2019 is one thing to say; no open rate at all is another. The second count is
      // weighed as for a payment: shown where the price against its pay points the other way, by more than 2 points.
      const theirPay = secondPay !== null && homeThen(other) !== null ? (100 * homeThen(other)!) / secondPay : (100 * house!) / ((cpi * check.real_pay_index) / 100);
      const ourPrice = (100 * house!) / pay;
      const apart = !older && dir(ourPrice) !== dir(theirPay) && Math.abs(ourPrice - theirPay) > 2;
      (groups[RATED.includes(iso) ? "price" : "noRate"] ??= []).push(...oneColour([answer(pay, false), ...(apart ? [answer(secondPay ?? pay, true)] : [])], apart));
      continue;
    }
    const second = secondPay !== null && thingThen !== null ? secondPay : (cpi * check.real_pay_index) / 100;
    const secondThing = secondPay !== null && thingThen !== null ? thingThen : thing;
    const whole = !(id === "buy" && CITY_HOMES.includes(iso));
    const measure = { pay: M.real, rent: M.rentSqueeze, buy: M.paymentSqueeze }[id];
    const comparable = counted(iso) && get(measure) != null && whole;
    const [index, their] = id === "pay" ? [get(M.real)!, check.real_pay_index] : [(100 * thing) / pay, (100 * secondThing!) / second];
    const agreed = comparable && dir(index) === dir(their) && (id !== "pay" || dir(index) !== "same");
    const differ = dir(index) !== dir(their) && Math.abs(index - their) > 2;
    if (!comparable || (!agreed && differ)) {
      const one = (!whole && counted(iso) && !differ) || (older && id !== "pay");
      (groups[PAY_BREAKS[iso] ? "broke" : comparable ? "split" : "urban"] ??= []).push(...oneColour([answer(pay, false), ...(one ? [] : [answer(second, true)])], differ && !one));
      continue;
    }
    const side = !agreed ? "same" : id === "pay" ? (index > 100 ? "up" : "down") : dir(index);
    (groups[side] ??= []).push({ ...answer(pay, false), ...(side === "same" ? { tone: "same" as const } : {}) });
  }
  return { groups, missing };
}

/** A thing's rise since `from` from its own series: to `period` where it has a figure for it, else to its newest; and that period. */
export function rose(measure: string, iso: string, from: number, period = periodOf(iso)): { exact: number; period: string } | null {
  const then = at(RAW.paid, measure, iso, from);
  const same = value(RAW.paid, measure, iso, period);
  const last = series(RAW.paid, measure, iso)?.points.at(-1);
  if (then == null || (same === null && !last)) return null;
  return { exact: 100 * ((same ?? last.value) / then - 1), period: same === null ? nameOfPoint(last) : period };
}
