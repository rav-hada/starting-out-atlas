// "Can I buy?": the sums, worked by hand from the rates and rules in the data, for every country offered.
import { EN, readAmount } from "../en";
import { describe, expect, it } from "vitest";

import { loadHome } from "../../src/lib/data";
import {
  RISE, afterRise, assess, buyingCosts, cityStart, countryOf, exampleBuyer, grossFor, homePublishers, largestLoan, monthlyPayment, nearbyCities, ownership, rateFor, receipt, runningCosts, sizeFor, takeHome,
  typicalRent, usualRunning, verdict, waiting, withTerms, yearsToWin, hasPrice, savingsReturn, startPay, takeHomeRegion, type City, type Country, type HomeIso,
  profileOf,
} from "../../src/lib/home";
import { ASIDE_SHARE, SAVED_MONTHS } from "../../src/lib/example";
import keptHome from "../fixtures/home-december-2026.json" with { type: "json" };
import reviewed from "../../data/manual/reviewed_data_faults.json" with { type: "json" };

/** A drop in take-home between two yearly pays is fine where the law puts a reviewed cliff between them. */
const lawCliff = (iso: string, fromYear: number, toYear: number) =>
  reviewed.tax_cliffs.some((e) => e.iso3 === iso && e.lower_gross >= fromYear && e.lower_gross < toYear);

const today = loadHome();
/**
 * Sums worked by hand need figures that never move, so C() and at() read a kept copy of December 2026.
 * The loops over home.countries read today's file: a data refresh is tested without rewriting a number here.
 */
const kept = keptHome as unknown as ReturnType<typeof loadHome>;
const C = (iso: string) => countryOf(kept, iso);
/**
 * Today's file, with India's cities priced as they were kept: the calculator's path when the official prices are switched
 * on (ENABLE_NHB_RESIDEX). Today they have none, which "a city without an official price" below covers.
 */
const home = {
  ...today,
  countries: today.countries.map((c) => c.iso3 !== "IND" ? c : {
    ...c,
    cities: c.cities.flatMap((x) => {
      const then = C("IND").cities.find((y) => y.name === x.name);
      return then ? [{ ...x, value: then.value, period_label: then.period_label, source_id: then.source_id }] : [];
    }),
  }),
};
/** A country's average loan rate; a country without one (Japan) fails here by name, not as a crash further on. */
const rateOf = (iso: string) => {
  const r = C(iso).rate;
  if (!r) throw new Error(`${iso} has no average loan rate`);
  return r;
};
const rate = (iso: string) => rateOf(iso).value / 100;
const annuity = (loan: number, r: number, years: number) => (loan * r) / 12 / (1 - (1 + r / 12) ** (-12 * years));

/** Countries with an average loan rate and city prices: the ones the loops below can price without a reader typing. */
const priced = home.countries.filter((c) => c.rate && !c.cities.some((x) => x.whole_country));
const at = (iso: string, name: string) => C(iso).cities.find((c) => c.name === name)!;
const none = { savings: 0, monthly: null };
function sampleCities(c: Country): City[] {
  const byPrice = [...c.cities].sort((a, b) => cityStart(a).price - cityStart(b).price);
  const picked = new Map<string, City>();
  const add = (city?: City) => { if (city && !picked.has(city.name)) picked.set(city.name, city); };
  add(byPrice[0]);
  add(byPrice[Math.floor(byPrice.length / 2)]);
  add(byPrice.at(-1));
  const seenRegions = new Set([...picked.values()].map((x) => x.region || ""));
  for (const city of byPrice) {
    if (picked.size >= 5) break;
    const region = city.region || "";
    if (!seenRegions.has(region)) { seenRegions.add(region); add(city); }
  }
  return [...picked.values()];
}

describe("The example person", () => {
  it("follows one rule in every country of Can I buy?", () => {
    for (const c of home.countries) {
      const [pay, savings, monthly] = (["pay", "savings", "monthly"] as const).map((k) => readAmount(exampleBuyer(EN, c)[k])!);
      // A US or UK city's own pay where it is published, else the typical pay; the savings follow it and the city's taxes.
      const city = c.cities.find((x) => x.name === exampleBuyer(EN, c).city)!;
      const net = takeHome(c, pay, { city });
      expect(pay).toBe(startPay(c, city));
      expect(Math.abs(savings - net * SAVED_MONTHS)).toBeLessThanOrEqual(Math.max(500, profileOf(c.iso3).tidyStep / 2));
      expect(Math.abs(monthly - (net * ASIDE_SHARE) / 100)).toBeLessThanOrEqual(5);
    }
  });
});

describe("Take-home pay", () => {
  it("typed after tax, gives the lowest pay before tax that leaves it, cliffs included", () => {
    for (const c of home.countries) for (const city of sampleCities(c)) {
      for (const share of [0.5, 1, 2, 4]) {
        const net = Math.round(takeHome(c, startPay(c, city) * share, { city }));
        const gross = grossFor(c, net, { city })!;
        expect(takeHome(c, gross, { city })).toBeGreaterThanOrEqual(net);
        // Not a coin less reaches it, nor anything lower down, below a cliff.
        for (const below of [gross - 1, gross * 0.75, gross * 0.5]) expect(takeHome(c, below, { city })).toBeLessThan(net);
      }
    }
  });

  it("United Kingdom: 4,000 a month, by hand", () => {
    // 48,000 a year: 20% above 12,570 and 8% National Insurance above 12,584.
    expect(takeHome(C("GBR"), 4_000)).toBeCloseTo((48_000 - 0.2 * (48_000 - 12_570) - 0.08 * (48_000 - 12_584)) / 12, 1);
    // The 40% band starts at 50,270.
    expect(takeHome(C("GBR"), 5_000) * 12).toBeCloseTo(60_000 - 0.2 * 37_700 - 0.4 * 9_730 - 0.08 * 37_700 - 0.02 * 9_716, 0);
  });

  it("India: nothing to pay up to 12 lakh, and never more tax than the income above it", () => {
    expect(takeHome(C("IND"), 1_275_000 / 12) * 12).toBeCloseTo(1_275_000);
    expect(takeHome(C("IND"), 1_285_000 / 12) * 12).toBeCloseTo(1_285_000 - 10_000 * 1.04);
    // 18 lakh less 75,000: 5% of 4, 10% of 4, 15% of 4 and 20% of 1.25 lakh, plus 4%.
    expect(takeHome(C("IND"), 150_000) * 12).toBeCloseTo(1_800_000 - (20_000 + 40_000 + 60_000 + 25_000) * 1.04);
  });

  it("India: a surcharge on high incomes, never more than the income over the line", () => {
    const year = (taxable: number) => takeHome(countryOf(today, "IND"), (taxable + 75_000) / 12) * 12;
    const at = (taxable: number, tax: number) => expect(year(taxable)).toBeCloseTo(taxable + 75_000 - tax * 1.04, 4);
    at(5_000_000, 1_080_000);
    at(5_100_000, 1_180_000); // marginal relief: 10,80,000 plus the 1,00,000 over the line
    at(6_000_000, 1_380_000 * 1.1);
    at(15_000_000, 4_080_000 * 1.15);
    at(30_000_000, 8_580_000 * 1.25);
  });

  it("elsewhere it meets the published points of the tax rules, and more pay never means less in hand, bar India's cess", () => {
    for (const c of home.countries) {
      for (const l of c.take_home.filter((x) => !x.region)) expect(takeHome(c, l.gross / 12) * 12, c.name).toBeCloseTo(l.net);
      let before = 0;
      for (let pay = 100; pay < c.typical_pay.value * 5; pay += c.typical_pay.value / 50) {
        const net = takeHome(c, pay);
        // Just above India's 12 lakh line the law takes the whole extra rupee plus the 4% cess on it.
        const step = c.typical_pay.value / 50;
        if (!lawCliff(c.iso3, (pay - step) * 12, pay * 12)) expect(net, `${c.name} ${pay}`).toBeGreaterThan(before - (c.iso3 === "IND" ? 0.041 * step : 0));
        expect(net).toBeLessThanOrEqual(pay + 1e-6);
        before = net;
      }
      expect(takeHome(c, 0)).toBe(0);
    }
  });
});

describe("Can I buy?", () => {
  it("Germany: a 500,000 home in Berlin on 5,558 before tax and 40,000 saved", () => {
    const a = assess(C("DEU"), { city: at("DEU", "Berlin"), price: 500_000, pay: 5_558, savings: 40_000, monthly: 800 });
    const net = takeHome(C("DEU"), 5_558);
    expect(a.deposit).toBeCloseTo(100_000);
    expect(a.costs).toBeCloseTo(500_000 * (0.06 + 0.02 + 0.0357));
    expect(a.loan).toBeCloseTo(400_000);
    expect(a.counted).toBeCloseTo((400_000 * (rate("DEU") + 0.02)) / 12);
    expect(a.limit).toBeCloseTo(0.35 * net);
    expect([a.payOk, a.cashOk]).toEqual([false, false]);
    expect(a.short).toBeCloseTo(117_850);
    expect(a.months).toBe(148);
    expect(waiting(EN, 148)).toBe("12\u00a0years 4\u00a0months");
    expect(verdict(EN, "DEU", a).title).toContain("€117,850 short in cash");
    // 1% upkeep a year is 416.67 a month, taken as 420.
    expect(a.left).toBe(Math.round(net) - 2_100 - 420);
  });

  it("United Kingdom: 4.5 times pay, 10% down, and first-time buyers' stamp duty", () => {
    const buy = (city: string, price: number) => buyingCosts(C("GBR"), at("GBR", city).region, price) - 1_540;
    expect([buy("Manchester", 300_000), buy("Manchester", 400_000), buy("London", 500_000)]).toEqual([0, 5_000, 10_000]);
    // Above 500,000 the relief is lost: 2% to 250,000 and 5% above.
    expect(buy("London", 600_000)).toBeCloseTo(2_500 + 17_500);
    // Wales has no first-time relief; Scotland's starts at 175,000.
    expect(buy("Cardiff", 300_000)).toBeCloseTo(4_500);
    expect(buy("Edinburgh", 300_000)).toBeCloseTo(1_500 + 2_500);
    const input = { city: at("GBR", "Manchester"), price: 250_000, savings: 26_540, monthly: null };
    expect(assess(C("GBR"), { ...input, pay: 4_167 })).toMatchObject({ payOk: true, cashOk: true });
    expect(assess(C("GBR"), { ...input, pay: 4_166 }).payOk).toBe(false);
    expect(assess(C("GBR"), { ...input, pay: 4_167, debts: 50 }).payOk).toBe(false);
  });

  it("United Kingdom: a bigger deposit gets the bank's lower rate", () => {
    const by = (share: number) => rateFor(C("GBR"), share * 1000, 100_000);
    const step = (s: number) => rateOf("GBR").steps.find((x) => x.loan_share === s)!.value;
    expect([by(60), by(61), by(75), by(90), by(95)]).toEqual([60, 75, 75, 90, 95].map(step));
    const a = assess(C("GBR"), { city: at("GBR", "Leeds"), price: 200_000, pay: 4_000, savings: 90_000, monthly: null });
    expect(a.rate).toBe(step(60));
    expect(assess(C("GBR"), { city: at("GBR", "Leeds"), price: 200_000, pay: 4_000, savings: 90_000, monthly: null, rate: 7 }).rate).toBe(7);
  });

  it("the United States: loan, the city's own property tax and insurance against 28% of pay, and 36% with debts", () => {
    const city = at("USA", "Chicago");
    const input = { city, price: 500_000, pay: 14_000, savings: 115_000, monthly: null };
    const a = assess(C("USA"), input);
    const owner = (500_000 * city.costs!.property_tax_share) / 100 + city.costs!.insurance_year;
    expect(a.counted).toBeCloseTo(annuity(400_000, rate("USA"), 30) + owner / 12);
    expect(a.running).toBe(Math.round((owner + 5_000) / 120) * 10);
    expect(a.limit).toBeCloseTo(3_920);
    expect([a.payOk, a.cashOk]).toEqual([true, true]);
    expect(assess(C("USA"), { ...input, debts: 1_120 }).limit).toBeCloseTo(3_920);
    expect(assess(C("USA"), { ...input, debts: 2_000 }).limit).toBeCloseTo(3_040);
    expect(verdict(EN, "USA", a).title).toMatch(/^Yes/);
  });

  it("Switzerland: tested at 5% plus upkeep and repayment, not at today's rate; Geneva charges 3% on buying, Zurich nothing", () => {
    const a = assess(C("CHE"), { city: at("CHE", "Geneva"), price: 1_000_000, pay: 12_000, savings: 0, monthly: 2_000 });
    expect(a.counted).toBeCloseTo((800_000 * 0.05 + (800_000 - 667_000) / 15 + 10_000) / 12);
    expect(a.payment).toBeLessThan(a.counted);
    expect(a.costs).toBeCloseTo(1_000_000 * (0.005 + 0.03));
    expect(buyingCosts(C("CHE"), "ZH", 1_000_000)).toBeCloseTo(5_000);
    const input = { city: at("CHE", "Zurich"), price: 900_000, pay: 9_000, savings: 100_000, monthly: null };
    const [low, high] = [1, 4].map((r) => assess(C("CHE"), { ...input, rate: r }));
    expect(low.counted).toBe(high.counted);
    expect(low.payment).toBeLessThan(high.payment);
    expect(assess(C("CHE"), { ...input, rate: 6 }).counted).toBeGreaterThan(high.counted);
  });

  it("India: the Reserve Bank's caps follow the size of the loan, and state registration caps hold", () => {
    const deposit = (price: number) => assess(C("IND"), { city: at("IND", "Bengaluru"), price, pay: 100_000, ...none }).deposit;
    expect(deposit(3_000_000)).toBeCloseTo(300_000); // 90% of 30 lakh
    expect(deposit(8_000_000)).toBeCloseTo(1_600_000); // 80% of 80 lakh
    expect(deposit(20_000_000)).toBeCloseTo(5_000_000); // 75% of 2 crore
    for (const [state, total] of [["CH", 0.05 * 1e9 + 10_000], ["HR", 0.07 * 1e9 + 50_000], ["MH", 0.06 * 1e9 + 30_000], ["PB", 0.07 * 1e9 + 200_000]] as const) {
      expect(buyingCosts(countryOf(today, "IND"), state, 1e9), state).toBeCloseTo(total, 2);
    }
  });

  it("a home bought without a loan never fails the bank's test", () => {
    for (const c of priced) {
      const a = assess(c, { city: c.cities[0], price: 900_000, pay: 1, savings: 2_000_000, monthly: null });
      expect([a.loan, a.payOk, a.cashOk, a.payment]).toEqual([0, true, true, 0]);
      expect(afterRise(c, 900_000, a)).toBeNull();
    }
  });

  it("comfortable, a stretch, too much: 35 and 40% of take-home pay in Germany", () => {
    const price = 300_000;
    const test = (pay: number) => assess(C("DEU"), { city: at("DEU", "Berlin"), price, pay, savings: 1.1157 * price - 240_000 + 0.5, monthly: null });
    const need = test(9_000).payNeeded;
    expect([test(need).level, test(need - 101).level, test(need * 0.7).level]).toEqual(["ok", "tight", "over"]);
    expect(verdict(EN, "DEU", test(need - 101)).title).toBe("Possible, but a stretch.");
    expect(verdict(EN, "DEU", { ...test(need - 101), cashOk: false, short: 100_000 }).title).toBe("A stretch, even once you save the missing €100,000.");
    expect(verdict(EN, "DEU", test(need)).title).toMatch(/^Yes/);
  });

  it("a yes from the bank is still a no when nothing is left to live on", () => {
    const a = assess(C("GBR"), { city: at("GBR", "Manchester"), price: 200_000, pay: 4_000, savings: 25_000, monthly: null, running: 2_500 });
    expect(a.payOk && a.cashOk).toBe(true);
    expect(a.left).toBeLessThan(0);
    expect(verdict(EN, "GBR", a)).toMatchObject({ tone: "worse", title: "No. It would cost more a month than you take home." });
  });

  it("the answer never contradicts the most expensive home it names", () => {
    for (const c of home.countries) for (const city of sampleCities(c)) for (const pay of [0.5, 1, 2, 5]) for (const saved of [0.1, 0.3, 0.6]) {
      const { price } = cityStart(city);
      const a = assess(c, { city, price, pay: c.typical_pay.value * pay, savings: price * saved, monthly: null });
      const { title } = verdict(EN, c.iso3, a);
      const where = `${city.name} ${pay} ${saved}: ${title}`;
      expect(a.stretch, where).toBeGreaterThanOrEqual(a.most);
      const step = c.iso3 === "IND" ? 10_000 : 1_000;
      if (title.startsWith("Yes")) expect(a.most, where).toBeGreaterThan(price - step);
      else expect(a.most, where).toBeLessThanOrEqual(price);
      if (title.startsWith("Possible")) expect(a.stretch, where).toBeGreaterThan(price - step);
      if (title.startsWith("No")) expect(a.stretch, where).toBeLessThanOrEqual(price);
    }
  });

  it("a second pay helps, other loans hurt, in every country", () => {
    for (const c of priced) {
      const base = { city: c.cities[0], price: cityStart(c.cities[0]).price, pay: c.typical_pay.value, ...none };
      const [a, two, owing] = [assess(c, base), assess(c, { ...base, second: base.pay }), assess(c, { ...base, debts: base.pay / 10 })];
      expect(two.limit, c.name).toBeCloseTo(2 * a.limit);
      expect(two.net, c.name).toBeCloseTo(2 * a.net);
      expect(two.left).toBeGreaterThan(a.left);
      expect(owing.limit, c.name).toBeLessThanOrEqual(a.limit);
      expect(owing.left).toBeLessThan(a.left);
    }
  });

  it("two points more when the fixed years end: on what is still owed, over the years that remain", () => {
    const gb = C("GBR");
    const a = assess(gb, { city: at("GBR", "Leeds"), price: 200_000, pay: 4_000, savings: 21_540, monthly: null });
    const i = a.rate / 1200;
    const owed = 180_000 * (1 + i) ** 60 - (a.payment * ((1 + i) ** 60 - 1)) / i;
    const later = afterRise(gb, 200_000, a)!;
    expect(later.years).toBe(5);
    expect(later.payment).toBeCloseTo(annuity(owed, (a.rate + RISE) / 100, 25));
    expect(later.left).toBe(a.left - later.more);
    // The US rate never changes; India's can at once, on the whole loan.
    const start = (iso: string) => { const c = C(iso); const price = cityStart(c.cities[0]).price; return [c, price, assess(c, { city: c.cities[0], price, pay: 1, ...none })] as const; };
    expect(afterRise(...start("USA"))).toBeNull();
    const [ind, price, b] = start("IND");
    expect(afterRise(ind, price, b)!.payment).toBeCloseTo(annuity(b.loan, (b.rate + RISE) / 100, 20));
    for (const iso of ["DEU", "CHE"]) expect(afterRise(...start(iso))).toMatchObject({ years: 10 });
    for (const iso of ["DEU", "CHE", "IND", "GBR"]) expect(afterRise(...start(iso))!.more, iso).toBeGreaterThan(0);
  });

  it("the cheaper cities are cheaper, near, affordable and never the chosen one", () => {
    for (const c of home.countries) for (const chosen of sampleCities(c).slice(0, 3)) for (const pay of [0.5, 1, 3]) {
      const buyer = { city: chosen, pay: c.typical_pay.value * pay, savings: c.typical_pay.value * 12, monthly: null };
      const near = nearbyCities(EN, c, buyer);
      expect(near.cities.length).toBeLessThanOrEqual(3);
      expect(near.cities.map((x) => x.km)).toEqual(near.cities.map((x) => x.km).sort((a, b) => a - b));
      for (const x of near.cities) {
        const city = c.cities.find((y) => y.name === x.name)!;
        const a = assess(c, { ...buyer, city, price: x.price });
        expect(x.name).not.toBe(chosen.name);
        expect(x.price, `${x.name} under ${chosen.name}`).toBeLessThan(cityStart(chosen).price);
        expect([a.payOk, a.left >= 0, near.now ? a.cashOk : true], x.name).toEqual([true, true, true]);
      }
      // Nothing that qualifies is left out: each cheaper city that fits and is nearer than the last one shown is shown.
      const last = near.cities.at(-1);
      if (near.cities.length === 3) continue;
      const fits = c.cities.filter((x) => x.name !== chosen.name && cityStart(x).price < cityStart(chosen).price).filter((x) => {
        const a = assess(c, { ...buyer, city: x, price: cityStart(x).price });
        return a.payOk && a.left >= 0 && (near.now ? a.cashOk : true);
      });
      expect(fits.length, `${chosen.name} ${pay} ${last?.name}`).toBe(near.cities.length);
    }
    const near = nearbyCities(EN, C("GBR"), { city: at("GBR", "London"), pay: 9_000, savings: 60_000, monthly: null });
    expect(near.cities).toHaveLength(3);
    const manchester = nearbyCities(EN, C("GBR"), { city: at("GBR", "Manchester"), pay: 9_000, savings: 60_000, monthly: null });
    expect(manchester.cities[0]).toMatchObject({ name: "Liverpool", away: "30 miles" });
  });

  it("the verdict says whose pay it is while the example is untouched, and is true in every branch", () => {
    const base = assess(C("DEU"), { city: at("DEU", "Berlin"), price: 300_000, pay: 9_000, savings: 100_000, monthly: null });
    const say = (change: Partial<typeof base>, example: boolean) => verdict(EN, "DEU", { ...base, level: "ok", loan: 200_000, left: 1_000, cashOk: true, short: 0, ...change }, example);
    const cases: [Partial<typeof base>, string, string, "worse" | "better"][] = [
      [{ level: "over", cashOk: false, short: 89_484 }, "No. The loan is too big for this pay, and you are €89,484 short in cash.", "No. The loan is too big for average pay, and €89,484 in cash is missing.", "worse"],
      [{ level: "over" }, "No. The loan is too big for this pay.", "No. The loan is too big for average pay.", "worse"],
      [{ loan: 0 }, "Yes. Your savings cover it without a loan.", "Yes. A year’s savings cover it without a loan.", "better"],
      [{ loan: 0, left: -1 }, "Yes, without a loan, but this pay does not cover the upkeep.", "Yes, without a loan, but average pay does not cover the upkeep.", "better"],
      [{ left: -1 }, "No. It would cost more a month than you take home.", "No. It would cost more a month than average take-home pay.", "worse"],
      [{ level: "tight" }, "Possible, but a stretch.", "Possible on average pay and a year’s savings, but a stretch.", "worse"],
      [{ level: "tight", cashOk: false, short: 5_000 }, "A stretch, even once you save the missing €5,000.", "A stretch on average pay, even after saving the missing €5,000.", "worse"],
      [{ cashOk: false, short: 5_000 }, "Not yet. You are €5,000 short in cash.", "Not yet. Average pay is enough, but €5,000 in cash is missing.", "worse"],
      [{}, "Yes, on this pay and these savings.", "Yes, on average pay and a year’s savings.", "better"],
    ];
    for (const [change, typed, example, tone] of cases) {
      expect(say(change, false)).toEqual({ tone, title: typed });
      expect(say(change, true)).toEqual({ tone, title: example });
    }
  });

  it("the footer names the publishers of the figures used, for every city", () => {
    for (const c of home.countries) for (const city of c.cities) expect(homePublishers(EN, c, [city]).length, city.name).toBeGreaterThan(3);
    expect(homePublishers(EN, C("DEU"), [at("DEU", "Berlin")])).toBe("Berlin valuation board, Deutschlandatlas, European Central Bank, German tax law");
    expect(() => homePublishers(EN, C("DEU"), [{ ...at("DEU", "Berlin"), source_id: "nobody" }])).toThrow(/nobody/);
  });

  it("the reader's own loan length replaces the usual one and nothing else", () => {
    const [usual, long] = [C("GBR"), withTerms(C("GBR"), { loan_years: 40 })];
    expect(monthlyPayment(long, 200_000, 180_000, 5)).toBeCloseTo(annuity(180_000, 0.05, 40));
    expect(monthlyPayment(usual, 200_000, 180_000, 5)).toBeCloseTo(annuity(180_000, 0.05, 30));
    expect(withTerms(usual, {}).rules).toEqual(usual.rules);
  });

  it("printed sums and odd prices/savings: every figure is whole and price + fees − savings − still to save = loan", () => {
    const odd = [1, 999, 412_345, 33_333_333];
    for (const c of home.countries) for (const city of sampleCities(c).slice(0, 3)) {
      const { price } = cityStart(city);
      const total = price + Math.round(buyingCosts(c, city.region, price));
      for (const savings of [0, Math.round(price * 0.5), total - 1, total, total + 1, price * 2]) {
        const a = assess(c, { city, price, pay: 5_000, savings, monthly: null });
        const r = receipt(a, price, savings);
        expect(r.price + r.costs).toBe(r.total);
        if (r.loan) expect(r.price + r.costs - r.savings - r.short).toBe(r.loan);
        else expect(r.left).toBe(Math.max(0, savings - total));
        expect(r.short).toBe(a.short);
      }
      for (const p of odd) for (const savings of [0, 7, 41_235, p]) {
        const a = assess(c, { city, price: p, pay: 5_000, savings, monthly: null });
        const where = `${city.name} ${p} ${savings}`;
        for (const n of [a.costs, a.deposit, a.need, a.loan, a.short]) expect(Number.isInteger(n), where).toBe(true);
        expect(a.need, where).toBe(a.deposit + a.costs);
        expect(a.loan, where).toBeLessThanOrEqual(largestLoan(c, p) + 1e-6);
        const r = receipt(a, p, savings);
        expect([r.short, r.loan, r.costs], where).toEqual([a.short, a.loan, a.costs]);
        expect(r.price + r.costs - r.savings - r.short, where).toBe(r.loan - r.left);
      }
    }
  });

  it("a typed price moves every city's price alike, so cheaper cities speak of the same home", () => {
    const c = C("DEU");
    const hamburg = at("DEU", "Hamburg");
    const typed = 300_000;
    for (const [pay, savings] of [[9_000, 200_000], [9_000, 1_000]]) {
      const buyer = { city: hamburg, pay, savings, monthly: null, price: typed };
      const near = nearbyCities(EN, c, buyer);
      expect(near.cities.length).toBeGreaterThan(0);
      expect(near.now).toBe(savings > 100_000);
      for (const x of near.cities) {
        const city = at("DEU", x.name);
        expect(x.price, x.name).toBe(Math.round((typed * cityStart(city).price) / cityStart(hamburg).price / 1_000) * 1_000);
        expect(x.price).toBeLessThan(typed);
        // Choosing it asks exactly this: that price and that city.
        const a = assess(c, { ...buyer, city, price: x.price });
        expect([a.payOk, a.left >= 0, near.now ? a.cashOk : true], x.name).toEqual([true, true, true]);
        expect(verdict(EN, "DEU", a).tone).toBe(near.now ? "better" : "worse");
      }
    }
  });

  it("a tiny price never turns a known rent or size into nothing", () => {
    for (const c of home.countries.filter((x) => x.cities[0]?.rent)) {
      const city = c.cities[0];
      const start = cityStart(city);
      for (const price of [1, 50, 999]) {
        const exact = (start.rent! * price) / start.price;
        expect(typicalRent(city, price), `${city.name} ${price}`).toBe(Math.max(1, Math.round(exact)));
        expect(sizeFor(EN, city, price) ?? "", `${city.name} ${price}`).not.toMatch(/^0 /);
      }
    }
    expect(sizeFor(EN, at("DEU", "Berlin"), 1)).toBeNull();
    for (const price of [1, 999, 500_000]) expect([typicalRent(at("IND", "Mumbai"), price), typicalRent(at("IND", "Surat"), price)]).toEqual([null, null]);
  });

  it("with nothing typed, every city said to work today is a yes once chosen, and the dearest home named passes with its own upkeep", () => {
    let listed = 0;
    for (const c of home.countries) for (const city of sampleCities(c).slice(0, 3)) for (const times of [1, 3, 8]) {
      const ex = exampleBuyer(EN, c);
      const buyer = { city, pay: readAmount(ex.pay)! * times, savings: readAmount(ex.savings)! * times, monthly: readAmount(ex.monthly)! };
      const near = nearbyCities(EN, c, buyer);
      if (near.now) for (const x of near.cities) {
        const there = c.cities.find((y) => y.name === x.name)!;
        const a = assess(c, { ...buyer, city: there, price: cityStart(there).price });
        expect(verdict(EN, c.iso3, a).title, `${city.name} to ${x.name} ${times}`).toMatch(/^Yes/);
        listed++;
      }
      const { most } = assess(c, { ...buyer, price: cityStart(city).price });
      if (!most) continue;
      const a = assess(c, { ...buyer, price: most });
      const where = `${city.name} ${times} ${most}`;
      expect([a.payOk, a.cashOk, a.loan === 0 || a.left >= 0], where).toEqual([true, true, true]);
      expect(a.running, where).toBe(usualRunning(c, city, most));
    }
    expect(listed).toBeGreaterThan(15);
  });

  it("upkeep in steps of ten never makes the dearest home flicker: every cheaper one passes too", () => {
    for (const c of home.countries) for (const city of sampleCities(c).slice(0, 2)) {
      // Little pay and much saved, so what is left to live on is what decides.
      const buyer = { city, pay: c.typical_pay.value, savings: cityStart(city).price * 0.8, monthly: null, debts: c.typical_pay.value * 0.2 };
      const { dearest } = assess(c, { ...buyer, price: cityStart(city).price });
      for (let i = 1; i <= 10; i++) {
        const a = assess(c, { ...buyer, price: Math.round((dearest * i) / 10) });
        expect(a.payOk && (a.loan === 0 || a.left >= 0), `${city.name} ${i}`).toBe(true);
      }
    }
  });

  it("more savings also mean more of the home owned", () => {
    for (const c of priced) {
      const city = c.cities[0];
      const { price } = cityStart(city);
      let owned = -1;
      for (const part of [0, 0.1, 0.2, 0.3, 0.5, 0.8]) {
        const a = assess(c, { city, price, pay: 5_000, savings: price * part, monthly: null });
        const now = ownership(c, price, a.loan, a.rate).share(5);
        expect(now).toBeGreaterThanOrEqual(owned);
        owned = now;
      }
    }
  });

  it("each input moves the answer the way a person expects, in every city", () => {
    for (const c of priced) for (const city of sampleCities(c).slice(0, 3)) {
      const { price } = cityStart(city);
      const base = { city, price, pay: price / 50, savings: price * 0.25, monthly: price / 1000, rate: 4 };
      const by = (change: Partial<typeof base>) => assess(c, { ...base, ...change });
      const now = by({});
      for (const k of [1.1, 2]) {
        expect(by({ price: price * k }).counted).toBeGreaterThan(now.counted);
        expect(by({ price: price * k }).need).toBeGreaterThan(now.need);
        expect(by({ price: price * k }).left).toBeLessThan(now.left);
        expect(by({ pay: base.pay * k }).limit).toBeGreaterThan(now.limit);
        expect(by({ pay: base.pay * k }).left).toBeGreaterThan(now.left);
        expect(by({ pay: base.pay * k }).dearest).toBeGreaterThanOrEqual(now.dearest);
        expect(by({ rate: 4 * k }).payment).toBeGreaterThan(now.payment);
        expect(by({ rate: 4 * k }).dearest).toBeLessThanOrEqual(now.dearest);
      }
      const short = (savings: number, monthly: number) => by({ savings, monthly }).months!;
      // Half of what is needed in cash (the Dutch need no deposit, only the fees) leaves fewer months to save.
      expect(short(by({ savings: 0 }).need / 2, price / 1000)).toBeLessThan(short(0, price / 1000));
      expect(short(0, price / 500)).toBeLessThan(short(0, price / 1000));
    }
  });

  it("rent or buy: without a loan the first year can be worked by hand", () => {
    // 100,000 home, 11,570 fees. After a year the buyer has 102,000 less 3.57% = 98,358.60.
    // The renter keeps 111,570 plus 3%, plus twelve months of upkeep (83.33, taken as 80) and less twelve rents.
    const a = assess(C("DEU"), { city: at("DEU", "Berlin"), price: 100_000, pay: 9_000, savings: 1_000_000, monthly: null });
    const i = 1.03 ** (1 / 12) - 1;
    const months = ((1 + i) ** 12 - 1) / i;
    const rent = (111_570 * 1.03 + 80 * months - 98_358.6) / months;
    expect(yearsToWin(C("DEU"), 100_000, a, rent + 0.01)).toBe(1);
    expect(yearsToWin(C("DEU"), 100_000, a, rent - 0.01)).toBe(2);
  });

  it("rent or buy: dearer loans, cheaper rent and flat prices all push buying further off", () => {
    for (const c of priced) {
      const ex = exampleBuyer(EN, c);
      const city = c.cities.find((x) => x.name === ex.city)!;
      const price = cityStart(city).price;
      const rent = typicalRent(city, price) ?? 22_000;
      const years = (rate: number, r: number, growth?: number) => yearsToWin(c, price, assess(c, { city, price, pay: 1, savings: 0, monthly: null, rate }), r, growth) ?? 99;
      // Japan shows no average rate: the reader types one, so any rate tests the same thing.
      const now = c.rate?.value ?? 2;
      expect(years(now + 1, rent)).toBeGreaterThanOrEqual(years(now, rent));
      expect(years(now, rent * 0.7)).toBeGreaterThanOrEqual(years(now, rent));
      expect(years(now, rent, 0)).toBeGreaterThanOrEqual(years(now, rent));
      // At four times the rent buying wins within a few years, even where buying costs about a tenth of the price (Austria, France).
      expect(years(now, rent * 4)).toBeLessThanOrEqual(6);
    }
  });

  it("the city sets the starting price, the rent and the tax", () => {
    const berlin = at("DEU", "Berlin");
    expect(cityStart(berlin)).toMatchObject({ price: 413_000 }); // 75 x 5,511
    expect([berlin, at("USA", "Chicago"), at("GBR", "London")].map((c) => EN.t.buy.home[c.unit as keyof typeof EN.t.buy.home])).toEqual(["75 m² flat", "typical home", "typical first home"]);
    expect(cityStart(berlin).rent).toBeCloseTo(75 * 14.09);
    // Twice the price, twice the size, twice the rent.
    expect(typicalRent(berlin, 826_000)).toBe(2_110);
    expect(sizeFor(EN, berlin, 551_100)).toBe("100 m²");
    expect(cityStart(at("CHE", "Zurich")).rent).toBe(2_125);
    expect(typicalRent(at("IND", "Surat"), 10_000_000)).toBeNull();
    expect(cityStart(at("USA", "Chicago"))).toMatchObject({ price: 348_000 });
    expect(cityStart(at("GBR", "London"))).toMatchObject({ price: 459_000, rent: 2_351 });
    expect(sizeFor(EN, at("GBR", "London"), 500_000)).toBeNull();
    expect(cityStart(at("IND", "Mumbai")).rent).toBeNull();
    // Berlin's land tax is 6%, Bavaria's 3.5%.
    expect(buyingCosts(C("DEU"), "BE", 400_000) - buyingCosts(C("DEU"), "BY", 400_000)).toBeCloseTo(10_000);
  });

  // The kept file of these checks has the countries priced before the Dutch, French and Irish cities were added.
  it.each(priced.filter((x) => kept.countries.some((k) => k.iso3 === x.iso3)).map((x) => x.iso3 as HomeIso))("%s: example buyer, running costs and ownership share hold together", (iso) => {
    const c = C(iso);
    const ex = exampleBuyer(EN, c);
    expect(c.cities.some((x) => x.name === ex.city)).toBe(true);
    const [pay, savings, monthly] = [ex.pay, ex.savings, ex.monthly].map((t) => readAmount(t)!);
    for (const city of sampleCities(c)) {
      const { price } = cityStart(city);
      const input = { city, price, pay, savings, monthly };
      const a = assess(c, input);
      expect(verdict(EN, iso, assess(c, { ...input, savings: price * 2 })).title).toMatch(/without a loan/);
      expect(a.running).toBe(Math.round(runningCosts(c, city, price) / 10) * 10);
    }
    const { price } = cityStart(c.cities[0]);
    const a = assess(c, { city: c.cities[0], price, pay: 1, savings: 0, monthly: null });
    const own = ownership(c, price, a.loan, a.rate);
    expect(own.share(0)).toBeCloseTo(a.deposit / price);
    for (let y = 1; y <= own.span; y++) expect(own.share(y)).toBeGreaterThanOrEqual(own.share(y - 1));
    if (iso === "CHE") expect(own.share(25)).toBeCloseTo(0.333);
    else {
      expect(own.share(own.done!)).toBeCloseTo(1);
      expect(own.share(own.done! - 1)).toBeLessThan(1);
      expect(own.share(own.half!)).toBeGreaterThanOrEqual(0.5);
    }
    if (iso === "USA" || iso === "GBR") expect(own.done).toBe(30);
    if (iso === "IND") expect(own.done).toBe(20);
    expect(monthlyPayment(c, price, a.loan, a.rate)).toBeGreaterThan(0);
  });
});

describe("Take-home pay by place", () => {
  const now = (iso: string) => countryOf(today, iso);
  const city = (iso: string, name: string) => now(iso).cities.find((x) => x.name === name)!;
  const points = (c: Country, region: string) => c.take_home.filter((l) => (l.region || "") === region).sort((a, b) => a.gross - b.gross);

  it("uses the city's own points, else its state's or canton's, the first where the area spans two, else the country's", () => {
    const usa = now("USA");
    const usRegions: Record<string, string> = { "New York": "NY/New York", Philadelphia: "PA/Philadelphia", Pittsburgh: "PA/Pittsburgh", Detroit: "MI/Detroit", Denver: "CO/Denver", Portland: "OR/Portland", Dallas: "TX" };
    for (const [name, key] of Object.entries(usRegions)) expect(takeHomeRegion(usa, city("USA", name)), name).toBe(key);
    expect(takeHomeRegion(usa, { ...city("USA", "Charlotte"), region: "NC-SC" })).toBe("NC");
    expect(takeHomeRegion(usa, { ...city("USA", "Charlotte"), region: "ZZ" })).toBe("");
    expect(takeHomeRegion(now("CHE"), city("CHE", "Geneva"))).toBe("GE");
    expect(takeHomeRegion(now("DEU"), city("DEU", "Berlin"))).toBe("");
    for (const pay of [2_000, 6_000, 10_000, 30_000]) expect(takeHome(usa, pay, { city: city("USA", "New York") })).toBeLessThan(takeHome(usa, pay, { city: city("USA", "Dallas") }));
    for (const c of today.countries.filter((x) => x.take_home.length)) for (const x of c.cities) {
      for (const l of points(c, takeHomeRegion(c, x))) expect(takeHome(c, l.gross / 12, { city: x }) * 12, x.name).toBeCloseTo(l.net);
    }
  });

  it("goes on above the top point at the last slope, never taking over 100% of the next coin nor under none, and never more than the pay", () => {
    for (const c of today.countries.filter((x) => x.take_home.length)) for (const x of c.cities) {
      const given = points(c, takeHomeRegion(c, x));
      const [low, top] = given.slice(-2);
      const slope = (top.net - low.net) / (top.gross - low.gross);
      expect(takeHome(c, (top.gross + 1_000_000) / 12, { city: x }) * 12, x.name).toBeCloseTo(top.net + 1_000_000 * slope);
    }
    const zurich = city("CHE", "Zurich");
    const bent = (net: number) => ({ ...now("CHE"), take_home: [{ region: "ZH", gross: 100, net: 90 }, { region: "ZH", gross: 200, net }].map((l) => ({ ...now("CHE").take_home[0], ...l })) });
    expect(takeHome(bent(80), 100, { city: zurich }) * 12).toBe(80);
    expect(takeHome(bent(195), 100, { city: zurich }) * 12).toBeLessThanOrEqual(1_200);
    expect(takeHome(bent(195), 100, { city: zurich }) * 12).toBeCloseTo(195 + 1_000);
    // No flat share at low pay: below the first tax there is none to pay.
    expect(takeHome(now("USA"), 500, { city: city("USA", "Dallas") })).toBeCloseTo(500);
  });

  it("Scotland has its own income tax, with the allowance withdrawn above £100,000 in both", () => {
    const gb = now("GBR");
    const [edinburgh, manchester] = [city("GBR", "Edinburgh"), city("GBR", "Manchester")];
    const ni = (year: number) => 0.08 * (Math.min(year, 50_270) - 12_570) + 0.02 * Math.max(0, year - 50_270);
    const scottish = 0.19 * (16_537 - 12_570) + 0.2 * (29_526 - 16_537) + 0.21 * (43_662 - 29_526) + 0.42 * (60_000 - 43_662);
    expect(takeHome(gb, 5_000, { city: edinburgh }) * 12).toBeCloseTo(60_000 - scottish - ni(60_000));
    const next = (x: City, year: number) => (takeHome(gb, (year + 1_200) / 12, { city: x }) - takeHome(gb, year / 12, { city: x })) * 12;
    // Of £1,200 more: 60% or 67.5% tax, and 2% National Insurance.
    expect(next(manchester, 110_000)).toBeCloseTo(1_200 * (1 - 0.6 - 0.02));
    expect(next(edinburgh, 110_000)).toBeCloseTo(1_200 * (1 - 0.675 - 0.02));
  });

  it("a student loan takes 9% above its plan's threshold, from the first earner only", () => {
    const gb = now("GBR");
    const london = city("GBR", "London");
    const year = 47_000;
    for (const [plan, over] of [["plan2", 29_385], ["plan4", 33_795], ["plan5", 25_000]] as const) {
      expect((takeHome(gb, year / 12, { city: london }) - takeHome(gb, year / 12, { city: london, plan })) * 12, plan).toBeCloseTo(0.09 * (year - over));
    }
    const input = { city: london, price: 300_000, pay: year / 12, second: year / 12, savings: 40_000, monthly: null };
    const [without, with2] = [assess(gb, input), assess(gb, { ...input, plan: "plan2" })];
    expect(without.net - with2.net).toBeCloseTo((0.09 * (year - 29_385)) / 12);
    expect(without.left - with2.left).toBeCloseTo((0.09 * (year - 29_385)) / 12, -1);
    expect(with2.limit).toBe(without.limit);
  });
});

describe("Where the pay starts", () => {
  it("in a US or UK city from the city's own pay, or the national young-adult figure; elsewhere from the typical pay", () => {
    for (const c of today.countries) for (const x of c.cities) {
      expect(startPay(c, x, "young"), x.name).toBe(c.typical_pay.value);
      expect(startPay(c, x), x.name).toBe(x.pay ? Math.round(x.pay.value / 12) : c.typical_pay.value);
      expect(!!x.pay, x.name).toBe(c.iso3 === "USA" || c.iso3 === "GBR");
    }
    const gb = countryOf(today, "GBR");
    const london = gb.cities.find((x) => x.name === "London")!;
    const [own, young] = [exampleBuyer(EN, gb, { city: london }), exampleBuyer(EN, gb, { city: london, choice: "young" })];
    expect(readAmount(own.pay)).toBe(Math.round(london.pay!.value / 12));
    expect(readAmount(young.pay)).toBe(gb.typical_pay.value);
    // The savings example follows the pay.
    expect(readAmount(own.savings)!).toBeGreaterThan(readAmount(young.savings)!);
  });
});

describe("Renting and saving", () => {
  it("the renter's savings earn the fund's rate unless the savings account is chosen; a poorer return favours buying", () => {
    for (const c of home.countries.filter((x) => x.savings_returns.some((r) => r.kind === "fund"))) {
      expect(savingsReturn(c)).toBe(c.savings_returns.find((r) => r.kind === "fund")!.rate);
      expect(savingsReturn(c, "account")).toBeLessThan(savingsReturn(c));
      const x = c.cities[0];
      const price = cityStart(x).price;
      const a = assess(c, { city: x, price, pay: 1, savings: price * 0.3, monthly: null });
      const rent = price / 250;
      expect(yearsToWin(c, price, a, rent, undefined, "account") ?? 99, c.name).toBeLessThanOrEqual(yearsToWin(c, price, a, rent) ?? 99);
    }
  });
});

describe("A city without an official price", () => {
  const india = countryOf(today, "IND");
  const bengaluru = india.cities.find((x) => x.name === "Bengaluru")!;
  const buyer = { city: bengaluru, pay: 100_000, savings: 2_000_000, monthly: null };

  it("has no price, rent, size or cheaper neighbour, and India is still offered with all its cities", () => {
    expect(india.cities.some(hasPrice)).toBe(false);
    expect(cityStart(bengaluru)).toEqual({ price: 0, rent: null });
    expect(typicalRent(bengaluru, 8_000_000)).toBeNull();
    expect(sizeFor(EN, bengaluru, 8_000_000)).toBeNull();
    expect(nearbyCities(EN, india, buyer).cities).toEqual([]);
  });

  it("still names the dearest home the pay and savings allow, and answers a typed price with the state's fees", () => {
    const { most } = assess(india, { ...buyer, price: 0 });
    expect(assess(india, { ...buyer, price: most })).toMatchObject({ payOk: true, cashOk: true });
    const past = assess(india, { ...buyer, price: most + 20_000 });
    expect(past.payOk && past.cashOk).toBe(false);
    const a = assess(india, { ...buyer, price: 8_000_000 });
    // Karnataka: 5.6% stamp duty above 45 lakh and 2% registration.
    expect(a.costs).toBe(Math.round(8_000_000 * (0.056 + 0.02)));
    // Above 75 lakh the Reserve Bank's cap is the larger of 75% and 75 lakh at 80%: 64 lakh here.
    expect([a.deposit, a.loan, a.short]).toEqual([1_600_000, 6_400_000, 1_600_000 + 608_000 - 2_000_000]);
    expect(homePublishers(EN, india, [bengaluru])).toContain("Indian state registration offices");
  });
});
