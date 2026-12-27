/**
 * Getting paid: rows, counts and headings, all computed from public/data/getting-paid.json.
 * The data holds changes since 2019, not price levels. To show what a change means, every chart applies it to the
 * same example person, defined in example.ts.
 */
import type { Lang } from "../i18n/lang";
import { COUNTRY_CURRENCY, currencyCode, currencyName } from "./currency";
import { PERSON, setup } from "./example";
import type { PriceChecks, StepFile } from "./data";
import { metricAt, readMetric, shown, together, type Shown } from "./metric";
import { roundEnd } from "./scale";
import { CHARTS, MEASURE, RATIO_OF, cityHomes, countedCountries, pairRise, payCut, payPeriod, priceYearsOfPay, urbanPay, urbanRent, valueFor, type ChartId } from "./figures";
import { breaksSince2019, byName, latest, nameOf, periodOf, pointAt, round, seriesFor, valueAt, type Tone } from "./story";
import { buyBasis, costTone, direction, pairTone, shareNow, verdictFor, type Answer, type Basis, type Group } from "./verdict";

export { CHARTS, MEASURE, countedCountries, costPeriod, payCut, payPeriod, periodFor, priceYearsOfPay, sides, urbanPay, urbanRent, valueFor, type ChartId } from "./figures";
export { direction, even, priceTone, shareTone } from "./verdict";

export const code = currencyCode;
export const moneyName = (L: Lang, iso: string) => currencyName(L, iso);

/** 1 billion and up reads in words, so a huge amount stays readable. */
const amount = (L: Lang, v: number) => (Math.abs(v) >= 1e9 ? L.f.words(v) : plain(L, v));

/** A percentage without its sign: "12%", "1,900%", and from 100,000 on "1.2 million%". */
export const percent = (L: Lang, v: number) => (Math.abs(v) >= 1e5 ? L.t.paid.percentWords(L.f.words(Math.abs(v))) : L.f.percentOf(plain(L, Math.abs(v))));

/** The size of a rise or fall. A fall that only rounds to 100% has not taken everything, and says so. */
export const changeSize = (L: Lang, rise: number, exact = rise) => (rise === -100 && exact > -100 ? L.t.common.moreThan(percent(L, 99)) : percent(L, rise));

/** A plain number for the 1,000 example: its currency is named beside the country, never as a sign. */
export const plain = (L: Lang, v: number) => L.f.int(v);

/** An amount with its country's money sign where this language puts it: "€12", "12 €", "CHF 41", "₹1,349". A figure never stands bare. */
export const sum = (L: Lang, iso: string, v: number) => L.f.withSign(COUNTRY_CURRENCY[iso].prefix, iso === "IND" ? plain(L, v) : L.f.west(round(v)));

/** "1,221 euros": an example amount in a sentence about one country. */
export const inWords = (L: Lang, iso: string, v: number) => L.t.money[COUNTRY_CURRENCY[iso].code](round(v), plain(L, v));

/** An amount the reader typed, in the country's own money: "€1,029", "1,039 francs". */
export function money(L: Lang, iso: string, v: number): string {
  const { code, sign } = COUNTRY_CURRENCY[iso];
  if (sign) return L.f.withSign(sign, amount(L, v));
  return Math.abs(v) >= 1e9 ? L.t.money[code](v, amount(L, v)) : inWords(L, iso, v);
}

/** 57 months: "4 years 9 months" */
export function yearsMonths(L: Lang, months: number): string {
  const m = round(months);
  const [y, rest] = [Math.floor(m / 12), m % 12];
  const { units } = L.t;
  const [years, left] = [units.years(y, L.f.num(y)), units.months(rest, L.f.num(rest))];
  if (y && rest) return units.yearsAndMonths(years, left);
  return y ? years : left;
}

/** "↓ 3 pts": the directional difference between the two printed figures. */
function shareChange(L: Lang, id: "rent" | "buy", now: number, say = L.t.paid.points): string {
  const d = round(now) - CHARTS[id].was;
  if (!d) return L.t.common.noChange;
  return `${d > 0 ? "↑" : "↓"}\u00a0${say(L.f.int(Math.abs(d)), Math.abs(d) === 1)}`;
}

export interface ChangeRow {
  iso: string;
  name: string;
  /** The currency of this row's amounts, "EUR". */
  code: string;
  /** Whose pay it is, where that needs saying. */
  who?: string;
  /** A second official answer for the country above it. */
  second: boolean;
  /** What 1,000 of pay, and the thing it is set against, had become. Null for a count of other years: no amount, no bar. */
  pay: number | null;
  cost: number | null;
  /** Away from 2019: money left over (or short, below 0), points of pay, or months of pay. */
  off: number;
  /** The change since 2019 with its sign, "−3 pts"; null where the result itself is the change (Pay) or there is none. */
  change: string | null;
  /** The same with "points" written in full, for the chart's row and the card. */
  changeLong?: string;
  result: string;
  tone: Tone;
  /** This count by itself is even (`Answer.level`): My pay words its answer by it. */
  level: boolean;
  /** This row's own newest year, and the period both its figures cover. */
  year: number;
  through: string;
  /** The figure's period and marks, straight from the data. */
  metric: Shown;
  /** A count of other years: it has no period of ours to name. */
  otherYears?: boolean;
  /** Buying: the price of the home in years of pay, the hurdle of the deposit. */
  price?: { now: number; text: string; was: string };
  /** Buying: no open loan rate since 2019, so there is a price and no payment. */
  priceOnly?: boolean;
  /** The two official counts of pay give different answers here, so both are shown. */
  differ?: boolean;
  /** Explicit scope flag: restricted to urban areas or cities. */
  urban?: boolean;
  /** Explicit scope flag: series stops early before an unlinked survey change. */
  stopped?: boolean;
  /** Why a second pay count alone puts this row in its group. */
  note?: string;
}

/** Whose pay our own figure counts. */
const oursKind = (data: StepFile, iso: string): keyof Lang["t"]["paid"]["ours"] => {
  if (urbanPay(data, iso)) return "china";
  const age = seriesFor(data, MEASURE.pay, iso)?.age;
  return age === "25-34" ? "young" : age === "22-29" ? "younger" : "all";
};
export const whoseOurs = (L: Lang, data: StepFile, iso: string): string => L.t.paid.ours[oursKind(data, iso)];
/** The same in as few words as fit a row: "Ages 25–34". */
export const whoseShort = (L: Lang, data: StepFile, iso: string): string => L.t.paid.short[oursKind(data, iso)];

/** "pay fell 6% after prices": pay after inflation, against the first year of its own count. */
const bought = (L: Lang, real: number) => (direction(real) === "same" ? L.t.paid.keptUpWithPrices : L.t.paid.payAfterPrices(real > 100, L.f.percentOf(L.f.int(Math.abs(real - 100)))));

/**
 * `mine` is the reader's country: its rows move to a first group of their own, so nothing shows twice. `rated` are the
 * countries with a loan rate today: where one of them has no 2019 rate, the row says that and not that there is none.
 */
export function changeChart(L: Lang, data: StepFile, id: ChartId, checks: PriceChecks, mine?: string, rated: string[] = []) {
  const c = CHARTS[id];
  const words = L.t.paid[id];
  const { group } = L.t.paid;
  const rows: Record<Group, ChangeRow[][]> = { up: [], down: [], same: [], split: [], urban: [], broke: [], price: [], noRate: [] };
  const missing: string[] = [];
  const brokeAt = new Map<string, [number, number]>();
  for (const { iso3: iso } of data.countries) {
    const name = nameOf(L, iso);
    const v = verdictFor(data, checks, iso, id, rated);
    if (!v) {
      missing.push(name);
      continue;
    }
    const y = v.year;
    const cut = payCut(data, iso);
    const broke = cut !== null;
    const priceOnly = v.basis === "price";
    /** Whose pay, and what a reader must know about this country's figures. */
    const urban = (id === "rent" && urbanRent(data, iso)) || (priceOnly && cityHomes(data, iso));
    const isUrbanRow = urban || v.group === "urban";
    const who = [whoseShort(L, data, iso), ...(urban ? [L.t.paid.urbanOnly] : []), ...(broke ? [L.t.paid.shownTo(y)] : [])].join(" · ");
    if (broke) brokeAt.set(iso, [cut!, y]);
    const check = checks.countries.find((x) => x.iso3 === iso)!.pay_check;
    /** The price of the example home in years of one pay count. */
    const price = (a: Answer) => {
      if (a.house == null) return {};
      const now = priceYearsOfPay(a.house, a.housePay!);
      return { price: { now, text: L.f.fixed(now, 1), was: L.f.num(PERSON.homeYears) } };
    };
    const ratio = seriesFor(data, priceOnly ? MEASURE.homes : c.measure, iso);
    /** Without a ratio in the file (India's rents), the share is worked out here from two series: an estimate like the others. */
    const made = () => ({ ...together(L, ...[MEASURE.pay, MEASURE.rentIndex].map((m) => metricAt(L, seriesFor(data, m, iso)!, v.period))), is_estimate: true });
    /** Our own count has the ratio's marks. The second has its own, and is worked out from the same costs. */
    const metric = (a: Answer) => {
      const own = ratio ? metricAt(L, ratio, v.period) : made();
      return a.second ? shown(L, a.period, { ...own, is_provisional: readMetric(check.metric, `${iso} second pay count`).is_provisional }) : own;
    };
    /** The example with one pay count. The printed amounts are rounded first, so the row adds up for a reader who checks it. */
    const answer = (a: Answer): ChangeRow => {
      // A second count of other years is another survey, and says so first.
      const label = !a.second ? who : a.older ? L.t.paid.otherSurvey(check.who) : check.who;
      const own = { iso, name, code: code(iso), who: label, second: a.second, year: a.year, through: a.period, metric: metric(a), tone: a.tone, level: a.level };
      // A count of other years, or of a period the file has no costs for, says only what pay bought.
      if (a.payIndex === null) return { ...own, pay: null, cost: null, off: 0, change: null, result: bought(L, check.real_pay_index), ...(a.older ? { otherYears: true } : {}) };
      const earned = round((PERSON.pay * a.payIndex) / 100);
      const start = { ...own, pay: earned, ...price(a) };
      if (a.against == null) return { ...start, cost: null, off: 0, change: null, result: "", priceOnly: true };
      const cost = round((c.base * a.against) / 100);
      if (id === "pay") {
        const off = earned - cost;
        return { ...start, cost, off, change: null, result: off === 0 ? L.t.paid.nothingLeft : (off > 0 ? L.t.paid.left : L.t.paid.short_)(sum(L, iso, Math.abs(off))) };
      }
      const share = shareNow(id, a.against, a.payIndex);
      // Grey means no direction. Two counts that disagree: no change label at all. About the same: it says so, with no
      // arrow and no points.
      const change = v.status === "split" ? null : a.tone !== "same" || round(share) === c.was ? shareChange(L, id, share) : L.t.common.aboutSame;
      return { ...start, cost, off: share - c.was, change, ...(change ? { changeLong: change === L.t.common.aboutSame ? change : shareChange(L, id, share, L.t.paid.pointsLong) } : {}), result: L.f.percentOf(L.f.int(share)) };
    };
    const [first, ...more] = v.answers.map(answer);
    // Where only the second count puts a country under "about the same", the row says so.
    const [own] = v.answers;
    const moved = v.group === "same" && direction(id === "pay" ? valueFor(data, c.measure, iso, v.period)! : (100 * own.against!) / own.payIndex!) !== "same";
    rows[v.group].push([
      {
        ...first,
        ...(isUrbanRow ? { urban: true } : {}),
        ...(broke ? { stopped: true } : {}),
        ...(v.status === "split" ? { differ: true } : {}),
        ...(moved ? { note: L.t.paid.group.secondSays } : {}),
      },
      ...more,
    ]);
  }
  for (const side of [rows.up, rows.same, rows.down]) side.sort(([a], [b]) => Math.abs(b.off) - Math.abs(a.off));
  const total = rows.up.length + rows.same.length + rows.down.length + rows.split.length;
  const [up, down] = [rows.up.length, rows.down.length];
  // The reader's country is not among those counted, so the heading says it counts only those it can compare.
  const apartFromCount = !!mine && ![...rows.up, ...rows.same, ...rows.down, ...rows.split].some(([r]) => r.iso === mine);
  const heading = words.heading({ apart: apartFromCount, up: L.f.num(up), down: L.f.num(down), unclear: L.f.num(total - up - down), total: L.f.num(total), year: PERSON.year, upCount: up, downCount: down });
  const all = Object.values(rows).flat(2);
  /** The titles of the group a change of survey makes: the first change, and the last year shown. */
  const [brokeNext, brokeLast] = [...brokeAt].find(([iso]) => rows.broke.some((g) => g[0].iso === iso))?.[1] ?? [0, 0];
  /** A split country under another heading (a change of survey: India) is grey for that too, and the heading says so. */
  const counts = (g: ChangeRow[][]) => (g.length && g.every(([r]) => r.differ) ? ` · ${group.split}` : "");
  const [urbanSays, brokeSays] = [counts(rows.urban), counts(rows.broke)];
  const sorted = [
      { id: "up", title: words.up, other: words.otherUp, rows: rows.up },
      { id: "down", title: words.down, other: words.otherDown, rows: rows.down },
      { id: "same", title: id === "pay" ? group.even : group.same, other: words.otherSame, rows: rows.same },
      { id: "split", title: group.split, rows: rows.split },
      { id: "urban", title: words.urban + urbanSays, rows: rows.urban },
      { id: "broke", title: group.broke(brokeNext, brokeLast) + brokeSays, rows: rows.broke },
      { id: "price", title: group.priceOnly, rows: rows.price },
      { id: "noRate", title: group.noRate, rows: rows.noRate },
  ].map((g) => ({ ...g, rows: g.rows.flat() }));
  const pinned = sorted.flatMap((g) => g.rows.filter((r) => r.iso === mine));
  const from = sorted.find((g) => g.rows.some((r) => r.iso === mine));
  const rest = sorted.map(({ other, ...g }) => ({
    ...g,
    // The heading still counts the reader's country, so a group that lost it says these are the others.
    title: g.id === from?.id && other ? other : g.title,
    rows: g.rows.filter((r) => r.iso !== mine),
  }));
  // A country without a figure still gets its own group, to say so.
  const apart: Record<string, string> = { split: group.yourCountrySplit, urban: words.yourCountryUrban + urbanSays, broke: group.yourCountryBroke(brokeNext, brokeLast) + brokeSays, price: group.yourCountryPriceOnly, noRate: group.yourCountryNoRate };
  const own = from ? { id: "mine", title: apart[from.id] ?? L.t.common.yourCountry, rows: pinned }
    : mine && missing.includes(nameOf(L, mine)) ? { id: "mine", title: L.t.common.yourCountry, rows: pinned } : null;
  const groups = [...(own ? [own] : []), ...rest.filter((g) => g.rows.length)];
  /** Scope a reader must know, for the footer: whose pay it is, and where the figures leave out villages. */
  const aged = (kind: "young" | "younger") => data.countries.filter((x) => oursKind(data, x.iso3) === kind).map((x) => nameOf(L, x.iso3));
  const whoseText = L.t.paid.whoseNote(L.f.list(aged("young")), L.f.list(aged("younger")));
  const note = [
    ...(id === "rent" ? [L.t.paid.rentNote] : []),
    ...(missing.length ? [(id === "rent" ? L.t.paid.noRentFigure : L.t.common.noFigureList)(L.f.list(missing))] : []),
  ].join(" · ");
  return {
    heading, setup: setup(L)[id](), missing, note, whose: whoseText, total,
    groups,
    /**
     * The bars, all from zero on the left: the share or the years of pay themselves, against the black line of 2019. On Pay
     * the example had nothing left in 2019, so the bar is the size of the gap, and its colour and words say which way.
     */
    bar: (r: ChangeRow) => (id === "pay" ? { now: Math.abs(r.off) } : { now: r.off + c.was, was: c.was }),
    line: id === "pay" ? undefined : c.was,
    max: roundEnd(Math.max(...all.map((r) => (id === "pay" ? Math.abs(r.off) : Math.max(r.off, 0) + c.was)))),
  };
}

const tenth = (v: number) => round(1000 * v) / 10;

/** True where a point is a calendar year, not four quarters that end inside it. */
const calendar = (p: { year: number; through?: string; since?: string } | undefined) => !!p && periodOf(p) === String(p.year);

/**
 * How much more the same shopping cost than in an earlier year, in percent. One year apart unless `from` says so. Null for
 * one year's rise where either figure is not a calendar year: four quarters that overlap the year before are not a year on.
 */
export function inflation(data: StepFile, iso: string, year: number, from?: number): number | null {
  const s = seriesFor(data, MEASURE.cpi, iso);
  const at = (y: number) => s!.points.find((p) => p.year === y);
  const [then, now] = [at(from ?? year - 1), at(year)];
  if (!then || !now || (from === undefined && !(calendar(then) && calendar(now)))) return null;
  return tenth(now.value / then.value - 1);
}

/** The years a country has a living-costs figure for; the last one may be its newest four quarters. */
export function priceYears(data: StepFile, iso: string): number[] {
  return seriesFor(data, MEASURE.cpi, iso)!.points.map((p) => p.year).filter((y) => y >= PERSON.year);
}

/** The period of one of those years. */
export const priceThrough = (data: StepFile, iso: string, year: number) => periodOf(seriesFor(data, MEASURE.cpi, iso)!.points.find((p) => p.year === year)!);

/** What the example person's living costs of `from` became, year by year, with the rise of each single year beside it. */
export function priceSteps(L: Lang, data: StepFile, iso: string, from: number, to: number) {
  const s = seriesFor(data, MEASURE.cpi, iso);
  const exact = (y: number) => (PERSON.pay * valueAt(s, y)!) / valueAt(s, from)!;
  const cost = (y: number) => round(exact(y));
  return priceYears(data, iso).filter((y) => y >= from && y <= to).map((year) => {
    const more = cost(year) - PERSON.pay;
    // `exact` is unrounded, so a rise in percent is rounded once, as the Pay card rounds it.
    return { year, through: priceThrough(data, iso, year), cost: cost(year), exact: exact(year), more, rise: year === from ? null : inflation(data, iso, year), metric: metricAt(L, s!, priceThrough(data, iso, year)), tone: costTone(cost(year), PERSON.pay) };
  });
}

/** "up 2.2%", "down 0.7%" */
export function signed(L: Lang, v: number): string {
  return v === 0 ? L.t.common.noChange : (v > 0 ? L.t.inflation.up : L.t.inflation.down)(L.f.percentOf(L.f.fixed(Math.abs(v), 1)));
}

export type Counted = "yes" | "part" | "no" | "unknown";

/** The same questions for every country, so a reader learns the list once. Their words are in the dictionary. */
const QUESTIONS = ["rent", "own", "health", "loan", "buy"] as const;

/** What a country's inflation figure counts, question by question, from its statistics office's own sentences. */
export function basket(L: Lang, c: PriceChecks["countries"][number]) {
  const about = <T extends { topics: string }>(facts: T[], id: string): T[] => facts.filter((f) => f.topics.split(" ").includes(id));
  const words = L.t.inflation;
  const rows = QUESTIONS.map((id) => {
    const q = words.questions[id];
    const [into, out] = [about(c.counts, id), about(c.leaves_out, id)];
    // Austria's national index counts some owners' costs, though not the rent the home would fetch (the series' own note).
    const austria = c.iso3 === "AUT" && id === "own";
    const counted: Counted = austria ? "part" : into.length ? (out.length || into.some(partial) ? "part" : "yes") : out.length ? "no" : "unknown";
    // Ireland counts loan interest only; Canada and Sweden count tax or upkeep with it.
    const own = id !== "own" ? null : austria ? words.ownAustria : c.iso3 === "IRL" ? words.ownIreland : c.own_home === "owner_costs" ? words.ownerCosts : c.iso3 === "CHN" ? words.ownChina : null;
    const means = own ?? [...into, ...out].find((f) => f.means)?.means ?? ((counted !== "unknown" && q[counted]) || words.notStated);
    return { id: id as string, label: q.label, counted, means };
  });
  return {
    rows: [{ id: "daily", label: words.daily.label, counted: "yes" as Counted, means: words.daily.means }, ...rows],
    /** People the figure does not cover at all. */
    people: about(c.leaves_out, "people").map((f) => words.people[f.label! as keyof Lang["t"]["inflation"]["people"]] ?? f.label!),
  };
}

/** An item the office says it prices only in part, flagged explicitly by the pipeline (`partial: true`). */
export const partial = (f: { partial?: boolean }) => !!f.partial;

/** The IMF's grade of a country's price figures, in words. Its scale: A is adequate, B has some shortcomings but is broadly adequate. */
export function graded<C extends { imf_mark: string }>(checks: { countries: C[] }) {
  const of = (mark: string) => checks.countries.filter((c) => c.imf_mark === mark);
  return { good: of("A"), gaps: of("B") };
}

/** Countries whose source changed after 2019, in the order of their names. */
export function sourceChanges(L: Lang, data: StepFile) {
  const changed = (m: string) => byName(L, countedCountries(data).filter((iso) => breaksSince2019(seriesFor(data, m, iso), latest(seriesFor(data, m, iso))?.year ?? 0).length));
  return { pay: changed(MEASURE.pay), homes: changed(MEASURE.house), rent: changed(MEASURE.rentIndex) };
}

/**
 * What a price or cost rose from the year `from`, unrounded, in percent, and the period it rose to: `period` where the
 * file has a figure for it, else its own newest. Null without both.
 */
function riseOf(data: StepFile, measure: string, iso: string, from: number, period?: string): { exact: number; period: string } | null {
  const s = seriesFor(data, measure, iso);
  const a = valueAt(s, from);
  const same = period === undefined ? null : valueFor(data, measure, iso, period);
  const last = latest(s);
  if (a == null || (same === null && !last)) return null;
  return { exact: 100 * ((same ?? last!.value) / a - 1), period: same === null ? periodOf(last!) : period! };
}

/** The average raise since `from`, unrounded, up to the newest pay set against living costs. */
export const payRaise = (data: StepFile, iso: string, from: number) => pairRise(data, MEASURE.cpi, iso, from, payPeriod(data, iso))!.pay;

/**
 * The raise since 2019 by the second official pay count, unrounded: living costs of its own period times what that count says
 * pay buys. It is set against costs, rent and homes of that period only.
 */
export function secondRaise(data: StepFile, checks: PriceChecks, iso: string): { raise: number; costs: number; period: string } | null {
  const { real_pay_index: real, from_year, through, since } = checks.countries.find((x) => x.iso3 === iso)!.pay_check;
  // A count of other years cannot be set against a rise since 2019.
  if (from_year !== String(PERSON.year)) return null;
  const period = periodOf({ year: 0, through, since });
  const costs = valueFor(data, MEASURE.cpi, iso, period);
  const then = valueAt(seriesFor(data, MEASURE.cpi, iso), PERSON.year);
  return costs === null || !then ? null : { raise: (costs / then) * real - 100, costs: 100 * (costs / then - 1), period };
}

/**
 * How much each thing rose from `from` to the pay period, in whole percent, with its colour beside the reader's own raise.
 * `raise` is unrounded. From 2019 with the official raise, the colour is the country's verdict, the same as on the tab that
 * shows the pair. From another year, or for a raise other than the official one (`own`), there is one count of pay and the
 * same pair rules. Homes are the payment on a new loan, as on Buying; the price only where Buying has no payment. A thing
 * whose figures stop at another date keeps its own and says it; the official raise is then taken to that date too.
 */
export function rises(L: Lang, data: StepFile, checks: PriceChecks, iso: string, from: number, raise: number | null, own = false) {
  const period = payPeriod(data, iso);
  const { bars } = L.t.myPay;
  const loan = buyBasis(data, iso) === "payment";
  const things: { id: "costs" | "rent" | "homes"; chart: ChartId; basis: Basis; measure: string; label: string }[] = [
    { id: "costs", chart: "pay", basis: "costs", measure: MEASURE.cpi, label: bars.costs },
    // India's series leaves out villages, so it is named that way here, as on the rent chart.
    { id: "rent", chart: "rent", basis: "rent", measure: MEASURE.rentIndex, label: urbanRent(data, iso) ? bars.rentUrban : bars.rent },
    loan
      ? { id: "homes", chart: "buy", basis: "payment", measure: MEASURE.payment, label: cityHomes(data, iso) ? bars.paymentUrban : bars.payment }
      : { id: "homes", chart: "buy", basis: "price", measure: MEASURE.house, label: cityHomes(data, iso) ? bars.homesUrban : bars.homes },
  ];
  return things.map(({ id, chart, basis, measure, label }) => {
    let through = period;
    let exact: number | null = null;
    let pay = raise;
    const ratio = seriesFor(data, RATIO_OF[measure], iso);
    const mine = !ratio || pointAt(ratio, period) ? period : periodOf(latest(ratio)!);
    const pair = pairRise(data, measure, iso, from, mine);
    if (pair) {
      [through, exact] = [mine, pair.cost];
      if (mine !== period && !own) pay = pair.pay;
    }
    // No figure beside pay: the thing's own series, to its newest where it has none of this period. The official raise is
    // never set against another date; the reader's own raise is.
    if (exact === null) {
      const is = riseOf(data, measure, iso, from, period);
      [through, exact] = [is?.period ?? period, is?.exact ?? null];
    }
    const comparable = !!pair || own || through === period;
    // Figures that end in the compare year or before it have nothing newer to set against that year.
    const stale = Number(through.slice(0, 4)) <= from ? Number(through.slice(0, 4)) : null;
    if (stale !== null) exact = null;
    const known = exact != null && pay != null && comparable;
    const verdict = known && !own && from === PERSON.year ? verdictFor(data, checks, iso, chart) : null;
    const tone: Tone = verdict ? verdict.tone : known ? pairTone(basis, 100 + exact!, 100 + pay!) : "same";
    const split = verdict?.status === "split";
    const s = seriesFor(data, measure, iso);
    return { id, label, through, metric: s ? metricAt(L, s, through) : null, stale, exact, rise: exact == null ? null : round(exact), tone, split, level: known && !split && tone === "same" };
  });
}

/** What living costs were from `from` to `period` on the living-costs series: the pay needed by that alone. */
const bySeries = (data: StepFile, iso: string, from: number, then: number, period: string) =>
  round((then * valueFor(data, MEASURE.cpi, iso, period)!) / valueAt(seriesFor(data, MEASURE.cpi, iso), from)!);

/** The pay needed in the pay period to live as on `then` in `from`, living costs taken from the ratio that sets them against pay. */
export function payNeeded(data: StepFile, iso: string, from: number, then: number): number {
  const pair = pairRise(data, MEASURE.cpi, iso, from, payPeriod(data, iso));
  return pair ? round(then * (1 + pair.cost / 100)) : bySeries(data, iso, from, then, payPeriod(data, iso));
}

/** The pay the second official count's answer is judged against: living costs of its own period, since 2019. */
export const secondNeeded = (data: StepFile, iso: string, then: number, period: string) => bySeries(data, iso, PERSON.year, then, period);

/** Where the Pay chart shows two official pay figures, what the second one leaves of the example since 2019, or `bought` for a count of other years. */
export function secondAnswer(L: Lang, data: StepFile, checks: PriceChecks, iso: string, then: number) {
  const [, row] = changeChart(L, data, "pay", checks).groups.flatMap((g) => g.rows).filter((r) => r.iso === iso);
  const check = checks.countries.find((x) => x.iso3 === iso)?.pay_check;
  return row ? { ours: whoseShort(L, data, iso), who: row.who!, namesPay: !!check?.names_pay, through: row.through, metric: row.metric, tone: row.tone, level: row.level, gap: round((row.off * then) / PERSON.pay), bought: row.pay === null ? row.result : null } : null;
}

/** Did a raise keep up: the pay needed, and the gap to the pay the reader has. */
export function keptUp(data: StepFile, iso: string, from: number, then: number, now: number) {
  const needed = payNeeded(data, iso, from, then);
  return { needed, gap: now - needed, raise: round(100 * (now / then - 1)) };
}

/** The average pay rise since `from`, for the example on "My pay". */
export function averagePay(data: StepFile, iso: string, from: number, then: number): number {
  return round(then * (1 + payRaise(data, iso, from) / 100));
}

/** The smallest and largest change any country saw since `from`, so every country's bars share one scale. */
export function riseScale(data: StepFile, from: number) {
  const all = data.countries.flatMap((c) => [MEASURE.cpi, MEASURE.rentIndex, buyBasis(data, c.iso3) === "payment" ? MEASURE.payment : MEASURE.house].flatMap((m) => {
    const ratio = latest(seriesFor(data, RATIO_OF[m], c.iso3));
    return [riseOf(data, m, c.iso3, from)?.exact, ratio && pairRise(data, m, c.iso3, from, periodOf(ratio))?.cost].map((v) => round(v ?? 0));
  }));
  return { low: Math.min(0, ...all), high: Math.max(1, ...all) };
}

/** The sign to print beside an amount box. */
export function currency(L: Lang, iso: string): string {
  return COUNTRY_CURRENCY[iso].sign ?? moneyName(L, iso);
}
