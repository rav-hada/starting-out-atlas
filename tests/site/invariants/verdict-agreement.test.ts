// One country, one colour: the Pay, Renting and Buying rows, the country card and the My pay rows, for the same pair.
// What the colour should be is worked out again here from the raw files, with the thresholds written out.
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { LANGUAGES } from "../../../src/i18n/languages";
import { pageLang } from "../../../src/i18n/server";
import { loadHome, loadPriceChecks, loadStep, type PriceChecks } from "../../../src/lib/data";
import { buildBuyFlipModel, buildPayFlipModel, buildRentFlipModel } from "../../../src/lib/flipCard";
import { passport } from "../../../src/lib/passport";
import { changeChart, costPeriod, payPeriod, rises } from "../../../src/lib/step3";
import { countTone, direction, priceTone, shareTone, verdictFor } from "../../../src/lib/verdict";

import { CITY_HOMES, ISOS, M, RATIO_OF, RAW, at, counted, half, nameOfPoint, newest, pairRise, periodOf, rose, sides, value, type Tab } from "./oracle";
import { drawer, inside } from "./render";

type Tone = "better" | "worse" | "same";
const L = pageLang("en");
const paid = loadStep("getting-paid");
const checks = loadPriceChecks();
const about = { built: "2026-12-01", notes: [], credits: [] };
const TABS: Tab[] = ["pay", "rent", "buy"];
const ROW = { pay: "costs", rent: "rent", buy: "homes" } as const;

let page: Awaited<ReturnType<typeof drawer>>;
beforeAll(async () => { page = await drawer(["MyPay", "FlipCard"]); }, 30_000);
afterAll(() => page.close());

/* The rules, written again. Every index starts from 100 (or the same start for both). */
/** Pay within 1% of living costs, exactly 1% included, is even. */
const costsRule = (pay: number, cost: number): Tone => {
  const gap = Number(((100 * pay) / cost - 100).toFixed(9));
  return gap > 1 ? "better" : gap < -1 ? "worse" : "same";
};
/** Within 1% of each other, exactly 1% included: the one tolerance, written out here. */
const within = (thing: number, pay: number) => Number(Math.abs((100 * thing) / pay - 100).toFixed(9)) <= 1;
/** Rent and the loan payment took 30% of pay: grey within 1% of pay, or where it still prints 30%. */
const shareRule = (thing: number, pay: number): Tone => (within(thing, pay) || half((30 * thing) / pay) === 30 ? "same" : thing > pay ? "worse" : "better");
/** A home cost 5 years of pay, printed to one decimal. */
const priceRule = (house: number, pay: number): Tone => (within(house, pay) || half((50 * house) / pay) === 50 ? "same" : house > pay ? "worse" : "better");
type Basis = "costs" | "rent" | "payment" | "price";
const RULE: Record<Basis, (thing: number, pay: number) => Tone> = { costs: (c, p) => costsRule(p, c), rent: shareRule, payment: shareRule, price: priceRule };
const MEASURE_OF: Record<Basis, string> = { costs: M.cpi, rent: M.rent, payment: M.payment, price: M.house };

const basisOf = (iso: string, tab: Tab): Basis => (tab === "pay" ? "costs" : tab === "rent" ? "rent" : sides(RAW.paid, M.payment, iso, periodOf(iso, tab)) ? "payment" : "price");

/** The one colour a country should have on a chart, from the raw files. Null without a figure. */
function expected(iso: string, tab: Tab, check = RAW.checks.countries.find((c: any) => c.iso3 === iso).pay_check): Tone | null {
  if (!newest(RAW.paid, iso, tab)) return null;
  const [period, basis] = [periodOf(iso, tab), basisOf(iso, tab)];
  const beside = sides(RAW.paid, MEASURE_OF[basis], iso, period);
  if (!beside) return null;
  const ours = RULE[basis](beside.cost, beside.pay);
  // A price with no loan payment has one count.
  if (basis === "price") return ours;
  const older = check.from_year !== "2019";
  const other = nameOfPoint({ year: 0, ...check });
  const [costs, thing] = older ? [null, null] : [value(RAW.paid, M.cpi, iso, other), value(RAW.paid, MEASURE_OF[basis], iso, other)];
  const second = costs !== null && thing !== null ? { pay: (costs * check.real_pay_index) / 100, thing } : null;
  const everyone = counted(iso) && !(tab === "buy" && CITY_HOMES.includes(iso));
  /** The second count as an index of 2019; without its own period's figure, its pay after prices against ours. */
  const costsNow = sides(RAW.paid, M.cpi, iso, period)?.cost ?? value(RAW.paid, M.cpi, iso, period)!;
  const theirs = tab === "pay" ? check.real_pay_index : second ? (100 * second.thing) / second.pay : (100 * beside.cost) / ((costsNow * check.real_pay_index) / 100);
  const index = tab === "pay" ? at(RAW.paid, M.real, iso, newest(RAW.paid, iso, tab)!.year)! : (100 * beside.cost) / beside.pay;
  const way = (v: number) => (within(v, 100) ? 0 : Math.sign(v - 100));
  const apart = way(index) !== way(theirs) && Math.abs(index - theirs) > 2;
  if (everyone) {
    if (tab === "pay") {
      const side = (v: number) => (v > 101 ? "better" : v < 99 ? "worse" : "same");
      return side(index) === side(theirs) ? side(index) : "same";
    }
    if (way(index) !== way(theirs)) return "same";
    return ours;
  }
  if (older) return tab === "pay" && apart ? "same" : ours;
  if (tab === "buy" && counted(iso)) return apart ? "same" : ours;
  if (!second) return ours;
  return RULE[basis](second.thing, second.pay) === ours ? ours : "same";
}

const RATED_HERE = loadHome().countries.map((c) => c.iso3);
const job = loadStep("getting-a-job");
const card = (tones: PriceChecks) => passport(L, job, paid, tones, RATED_HERE);
const chart = (tab: Tab, tones: PriceChecks) => changeChart(L, paid, tab, tones).groups.flatMap((g) => g.rows);
const toneIn = (html: string, mark: string) => {
  const at_ = html.indexOf(mark);
  if (at_ < 0) return null;
  return /data-(?:card-)?tone="(\w+)"/.exec(html.slice(html.lastIndexOf("<", at_), html.indexOf(">", at_) + 1))![1] as Tone;
};
const myPay = (iso: string, tones: PriceChecks, typed?: { then: string; now?: string }) =>
  page.draw(L, "MyPay", { data: paid, checks: tones, about }, iso, typed ? { "pay-typed": { [iso]: typed } } : {});
const CARD = (iso: string, tab: Tab | "buyPrice", tones: PriceChecks) =>
  page.drawFlip(L, tab, { job, paid, checks: tones, about, rated: RATED_HERE }, iso);

/** The three places, each as it is drawn, for one country and chart. */
function places(iso: string, tab: Tab, tones: PriceChecks) {
  const rows = chart(tab, tones).filter((r) => r.iso === iso);
  if (!rows.length) return null;
  const status = verdictFor(paid, tones, iso, tab)!.status;
  return {
    status,
    rows,
    // One country, one colour: every row wears it, a second count included.
    row: new Set(rows.map((r) => r.tone)).size === 1 ? rows[0].tone : ("two colours" as const),
    card: toneIn(CARD(iso, tab, tones), "data-card-tone"),
    mine: toneIn(myPay(iso, tones), `data-increase="${ROW[tab]}"`),
  };
}

describe("one country, one colour", () => {
  it.each(TABS)("%s: row, card and My pay agree with the raw figures, for the example pay", (tab) => {
    const faults: string[] = [];
    let seen = 0;
    for (const iso of ISOS) {
      const want = expected(iso, tab);
      const got = places(iso, tab, checks);
      if (!got) {
        if (want !== null) faults.push(`${iso}: no row, expected ${want}`);
        continue;
      }
      seen++;
      if (got.row !== want || got.card !== want || got.mine !== want) faults.push(`${iso}: expected ${want}; row ${got.row}, card ${got.card}, My pay ${got.mine}`);
    }
    expect(faults).toEqual([]);
    expect(seen).toBeGreaterThanOrEqual(tab === "rent" ? 17 : 18);
  });

  it("My pay's home row is the loan payment, and the home price only where there is no payment", () => {
    const faults: string[] = [];
    for (const iso of ISOS) {
      const basis = basisOf(iso, "buy");
      const rise = half(sides(RAW.paid, MEASURE_OF[basis], iso, periodOf(iso, "buy"))!.cost - 100);
      const html = myPay(iso, checks);
      const row = inside(html, 'data-increase="homes"')!;
      const label = basis === "price" ? L.t.myPay.bars.homes : L.t.myPay.bars.payment;
      const urban = basis === "price" ? L.t.myPay.bars.homesUrban : L.t.myPay.bars.paymentUrban;
      if (!(row.includes(label) || row.includes(urban)) || !row.includes(`${Math.abs(rise)}%`)) faults.push(`${iso}: expected ${basis} ${rise}%, shows ${row.replace(/\s+/g, " ").slice(0, 90)}`);
    }
    expect(faults).toEqual([]);
  });

  it.each(TABS)("%s: every row wears the country's colour, and each official pay count keeps its own words", (tab) => {
    const faults: string[] = [];
    let second = 0;
    for (const iso of ISOS) {
      const rows = chart(tab, checks).filter((r) => r.iso === iso && r.pay !== null);
      // A single row may be grey only because the other count says otherwise: that is the test above.
      if (rows.length === 0) continue;
      const basis = basisOf(iso, tab);
      const level = expected(iso, tab) === "same";
      for (const r of rows) {
        const beside = r.second ? { pay: value(RAW.paid, M.cpi, iso, r.through)! * RAW.checks.countries.find((c: any) => c.iso3 === iso).pay_check.real_pay_index / 100, cost: value(RAW.paid, MEASURE_OF[basis], iso, r.through)! } : sides(RAW.paid, MEASURE_OF[basis], iso, r.through)!;
        const want = level ? "same" : RULE[basis](beside.cost, beside.pay);
        if (r.tone !== want) faults.push(`${iso} second=${r.second}: ${r.tone}, expected ${want}`);
        if (r.second) second++;
      }
      // My pay's two answers are the Pay tab's two rows.
      if (tab === "pay") {
        const html = myPay(iso, checks);
        const answers = [...html.matchAll(/data-result-of="\w+" data-tone="(\w+)"/g)].map((m) => m[1]);
        const all = chart(tab, checks).filter((r) => r.iso === iso);
        if (answers.length && String(answers) !== String(all.map((r) => r.tone))) faults.push(`${iso}: My pay answers ${answers}, Pay rows ${all.map((r) => r.tone)}`);
      }
    }
    expect(faults).toEqual([]);
    if (tab === "pay") expect(second).toBeGreaterThan(0);
  });

  /** Every status, made from one country's real figures and a second count chosen to give it. */
  const withSecond = (iso: string, real: number): PriceChecks => ({ ...checks, countries: checks.countries.map((c) => (c.iso3 === iso ? { ...c, pay_check: { ...c.pay_check, from_year: "2019", real_pay_index: real } } : c)) });

  it("every status occurs in a case made for it, and the three places still agree", () => {
    const iso = "DEU";
    const real = at(RAW.paid, M.real, iso, newest(RAW.paid, iso, "pay")!.year)!;
    const check = (value_: number) => ({ ...RAW.checks.countries.find((c: any) => c.iso3 === iso).pay_check, from_year: "2019", real_pay_index: value_ });
    const seen = new Set<string>();
    // The same as ours; far the other way; and pay exactly as dear as living.
    for (const second of [real, real > 100 ? 80 : 130, 100]) {
      const made = withSecond(iso, second);
      for (const tab of TABS) {
        const got = places(iso, tab, made)!;
        seen.add(got.status);
        const want = expected(iso, tab, check(second));
        expect([got.row, got.card, got.mine], `${tab} with a second count of ${second}`).toEqual([want, want, want]);
      }
    }
    expect([...seen].sort()).toEqual(["clear", "level", "split"]);
  });

  it("grey means no direction: no arrow beside a neutral row or Flip Card, in every language", () => {
    const faults: string[] = [];
    let grey = 0;
    for (const lang of LANGUAGES) {
      const l = pageLang(lang.code);
      const flat: (string | null)[] = [null, l.t.common.noChange, l.t.common.aboutSame];
      for (const tab of TABS) for (const r of changeChart(l, paid, tab, checks, undefined, RATED_HERE).groups.flatMap((g) => g.rows)) {
        if (r.tone === "same" && !flat.includes(r.change)) faults.push(`${lang.code} ${tab} ${r.iso} row: ${r.change}`);
      }
      for (const iso of ISOS) {
        const models = [
          buildPayFlipModel(l, paid, checks, about, iso, "pay").model,
          buildRentFlipModel(l, paid, checks, about, iso).model,
          buildBuyFlipModel(l, paid, checks, about, iso, RATED_HERE, "loan", "buying").model,
        ];
        for (const m of models) {
          if (m.tone !== "same" || m.heroValue === null) continue;
          grey++;
          if (m.deltaPill && /[↑↓]/.test(m.deltaPill)) faults.push(`${lang.code} ${m.id} flip: ${m.deltaPill}`);
        }
      }
    }
    expect(faults).toEqual([]);
    expect(grey).toBeGreaterThan(20);
  });

  it("has one tolerance: within 1% is the same for every rule, and a share or price printing as 2019 stays grey", () => {
    const rules = (thing: number) => [direction(thing), shareTone("rent", thing, 100), shareTone("buy", thing, 100), priceTone(thing, 100), countTone(thing, 100)];
    for (const thing of [101, 99, 100]) expect(rules(thing), String(thing)).toEqual(["same", "same", "same", "same", "same"]);
    expect(rules(101.8)).toEqual(["up", "worse", "worse", "worse", "worse"]);
    expect(rules(98.2)).toEqual(["down", "better", "better", "better", "better"]);
    // 1.4% more is 30.4% of pay, printed 30%; a price prints a decimal, so 1.4% shows as 5.1.
    expect([shareTone("rent", 101.4, 100), shareTone("buy", 98.6, 100), priceTone(101.4, 100)]).toEqual(["same", "same", "worse"]);
  });

  it.each(["JPN", "IND"])("%s: a second count that disagrees about the price makes Buying split and grey everywhere", (iso) => {
    expect(basisOf(iso, "buy")).toBe("price");
    const period = periodOf(iso, "buy");
    const house = sides(RAW.paid, M.house, iso, period)!;
    const ours = priceRule(house.cost, house.pay);
    // A second count that puts the price far the other side of pay.
    const target = house.cost > house.pay ? 70 : 140;
    const base = withSecond(iso, (100 * house.cost) / value(RAW.paid, M.cpi, iso, period)! / (target / 100));
    const filedFor = (through: string) => ({ ...base, countries: base.countries.map((c) => (c.iso3 === iso ? { ...c, pay_check: { ...c.pay_check, through, since: undefined } } : c)) });
    // Filed for our own period, so it has a price of its own; and for a period without a home figure.
    for (const made of [filedFor(period), filedFor("1990")]) {
      const passport_ = card(made);
      const got = places(iso, "buy", made)!;
      expect([got.status, got.row, got.card, got.mine]).toEqual(["split", "same", "same", "same"]);
      // Two rows, both grey; by itself ours still says what it said, and the second count the other thing.
      expect(got.rows).toHaveLength(2);
      expect(got.rows.map((r) => r.tone)).toEqual(["same", "same"]);
      expect(got.rows[0].level).toBe(ours === "same");
      const figure = passport_.countries.find((c) => c.iso === iso)!.buy!;
      expect([figure.tone, figure.differ]).toEqual(["same", true]);
      expect(toneIn(CARD(iso, "buyPrice", made), "data-card-tone")).toBe("same");
    }
    // As it stands today the second count does not disagree: one row, its own colour.
    expect(places(iso, "buy", checks)!.rows).toHaveLength(1);
  });

  it("typed pay equal to the example's amounts gives the example's colours, over the same period and with one count", () => {
    let compared = 0;
    const faults: string[] = [];
    for (const iso of ISOS) {
      // The same period: pay and living costs both end there. With two official counts the typed pay is one more count.
      if (payPeriod(paid, iso) !== costPeriod(paid, iso) || chart("pay", checks).filter((r) => r.iso === iso).length > 1) continue;
      const now = half((1000 * sides(RAW.paid, M.cpi, iso, payPeriod(paid, iso))!.pay) / 100);
      const [example, typed] = [myPay(iso, checks), myPay(iso, checks, { then: "1,000", now: L.f.num(now) })];
      for (const tab of TABS) {
        const [a, b] = [example, typed].map((html) => toneIn(html, `data-increase="${ROW[tab]}"`));
        // Homes and rent may end at another period than the typed pay, and a level country has a second count weighed in.
        if (verdictFor(paid, checks, iso, tab)?.status !== "clear" || periodOf(iso, tab) !== payPeriod(paid, iso)) continue;
        compared++;
        if (a !== b) faults.push(`${iso} ${tab}: example ${a}, typed ${b}`);
      }
      if (toneIn(typed, "data-verdict") !== toneIn(typed, 'data-increase="costs"')) faults.push(`${iso}: the card and its costs bar differ`);
    }
    expect(faults).toEqual([]);
    expect(compared).toBeGreaterThan(5);
  });

  /** A first pay of 1,000,000 so that a raise can be typed to the hundredth of a percent. */
  const BIG = 1_000_000;
  it("typed raises: none, each side of the 1% edge, -20%, +20% and +100%", () => {
    const faults: string[] = [];
    const seen = new Set<Tone>();
    for (const iso of ISOS) {
      // Typed pay is judged over the pay period: each thing's rise since 2019 beside pay, as for the example.
      const now = periodOf(iso);
      const cost = 100 + pairRise(M.cpi, iso, 2019, now)!.cost;
      const edges = [cost * 1.01, cost * 1.01 + 0.02, cost * 0.99, cost * 0.99 - 0.02];
      const raises = [0, -20, 20, 100, ...edges.map((pay) => pay - 100)];
      for (const raise of raises) {
        const pay = Math.round(BIG * (1 + raise / 100));
        const html = myPay(iso, checks, { then: String(BIG), now: String(pay) });
        const index = (100 * pay) / BIG;
        for (const tab of TABS) {
          const basis = basisOf(iso, tab);
          const mark = `data-increase="${ROW[tab]}"`;
          const series = RAW.paid.comparison.find((s: any) => s.measure === MEASURE_OF[basis] && s.country === iso);
          if (!series) continue;
          const ratios = RAW.paid.comparison.find((s: any) => s.measure === RATIO_OF[MEASURE_OF[basis]] && s.country === iso);
          const mine = !ratios || ratios.points.some((p: any) => nameOfPoint(p) === now) ? now : nameOfPoint(ratios.points.at(-1));
          const thing = 100 + (pairRise(MEASURE_OF[basis], iso, 2019, mine)?.cost ?? rose(MEASURE_OF[basis], iso, 2019)!.exact);
          const want = RULE[basis](thing, index);
          const got = toneIn(html, mark);
          seen.add(want);
          if (got !== want) faults.push(`${iso} ${tab} raise ${raise.toFixed(2)}: ${got}, expected ${want}`);
        }
        const [verdict, bar] = [toneIn(html, "data-verdict"), toneIn(html, 'data-increase="costs"')];
        const want = costsRule(index, cost);
        if (verdict !== want || bar !== want) faults.push(`${iso} raise ${raise.toFixed(2)}: card ${verdict}, bar ${bar}, expected ${want}`);
        const said = html.includes("just about") || html.includes("yes, exactly");
        if (said !== (want === "same")) faults.push(`${iso} raise ${raise.toFixed(2)}: words and the ${want} rule differ`);
      }
    }
    expect(faults).toEqual([]);
    expect([...seen].sort()).toEqual(["better", "same", "worse"]);
  });

  it("another year than 2019: one count, the same rules, and the card follows its costs bar", () => {
    const faults: string[] = [];
    let seen = 0;
    for (const iso of ISOS) {
      const period = payPeriod(paid, iso);
      for (let from = 2020; from < Number(period.slice(0, 4)); from++) {
        const rows = rises(L, paid, checks, iso, from, 8);
        for (const r of rows.filter((x) => x.exact !== null)) {
          const basis: Basis = r.id === "costs" ? "costs" : r.id === "rent" ? "rent" : basisOf(iso, "buy");
          // Where the thing stops earlier, the average raise is taken to its date; that raise is not repeated here.
          if (r.through !== period || r.split) continue;
          seen++;
          const want = RULE[basis](100 + r.exact!, 108);
          if (r.tone !== want) faults.push(`${iso} ${r.id} from ${from}: ${r.tone}, expected ${want}`);
        }
      }
    }
    expect(faults).toEqual([]);
    expect(seen).toBeGreaterThan(100);
  });
});
