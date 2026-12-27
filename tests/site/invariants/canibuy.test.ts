// "Can I buy?" in every city, over a grid of what a reader can type: the identities its page prints, never a worse answer for more money, and no broken text.
import { describe, expect, it } from "vitest";

import { pageLang } from "../../../src/i18n/server";
import { loadHome } from "../../../src/lib/data";
import reviewed from "../../../data/manual/reviewed_data_faults.json" with { type: "json" };
import * as home from "../../../src/lib/home";

import { LANGS } from "./charts";
import { half } from "./oracle";
import { broken } from "./strings";

const data = loadHome();
// Japan shows no average loan rate: the reader types one, here 2% a year.
const shown = data.countries.find((x) => x.rate)?.rate;
for (const c of data.countries) if (!c.rate && shown) c.rate = { ...shown, value: 2, steps: [] };
const PLANS = ["plan2", "plan4", "plan5"] as const;
const BETTER = { over: 0, tight: 1, ok: 2 } as const;
const typed: Record<string, number[]> = { IND: [8_000_000, 25_000_000, 1_000_000_000] };
const REGIME_CITIES = new Set(["Edinburgh", "Cardiff", "London", "New York", "Dallas", "Zurich", "Geneva", "Mumbai", "Bengaluru", "Chandigarh", "Gurugram"]);
/** Up to 4 representative cities per country covering distinct regions and price range. */
const cities = (c: home.Country) => {
  const byPrice = [...c.cities].sort((a, b) => home.cityStart(a).price - home.cityStart(b).price);
  const picked = new Map<string, home.City>();
  const add = (x?: home.City) => { if (x && !picked.has(x.name)) picked.set(x.name, x); };
  add(byPrice[0]);
  add(byPrice.at(-1));
  for (const x of byPrice) if (picked.size < 4 && REGIME_CITIES.has(x.name)) add(x);
  const seenRegions = new Set([...picked.values()].map((x) => x.region || ""));
  for (const x of byPrice) {
    if (picked.size >= 4) break;
    const reg = x.region || "";
    if (!seenRegions.has(reg)) { seenRegions.add(reg); add(x); }
  }
  return [...picked.values()];
};
const typicalPrice = (city: home.City) => home.cityStart(city).price;
// A country without open city prices is tested at a price a reader might type there.
const prices = (c: home.Country, city: home.City) => typed[c.iso3] ?? [city.whole_country ? home.profileOf(c.iso3).priceErrorFallback : typicalPrice(city)];
const basePay = (c: home.Country, city: any) => Math.round(city.pay ? city.pay.value / 12 : c.typical_pay.value);

describe.each(data.countries)("$iso3", (c) => {
  const plans = c.iso3 === "GBR" ? [undefined, ...PLANS] : [undefined];

  it("starts from a believable city pay", () => {
    for (const city of c.cities.filter((x) => x.pay)) {
      const ratio = city.pay!.value / 12 / c.typical_pay.value;
      expect(ratio, city.name).toBeGreaterThan(0.5);
      expect(ratio, city.name).toBeLessThan(2.5);
    }
  });

  it("takes home between nothing and all of pay, never less for more pay", () => {
    const top = c.iso3 === "IND" ? 2_000_000 : 60_000;
    const faults: string[] = [];
    for (const city of cities(c)) {
      for (const plan of plans) {
        let before = 0;
        for (let pay = 0; pay <= top; pay += top / 1200) {
          const got = home.takeHome(c, pay, { city, plan });
          // India's cess sits on top of the marginal relief, so just above the free limit or a surcharge line 1 more earned costs up to 1.04.
          const slack = c.iso3 === "IND" ? 0.04 * (top / 1200) + 0.01 : 0.01;
          if (!(got >= 0 && got <= pay + 1e-6)) faults.push(`${city.name} pay ${pay}: net ${got}`);
          const cliff = reviewed.tax_cliffs.some((e) => e.iso3 === c.iso3 && e.lower_gross >= (pay - top / 1200) * 12 && e.lower_gross < pay * 12);
          if (got < before - slack && !cliff) faults.push(`${city.name} ${plan} pay ${pay}: net falls ${before} -> ${got}`);
          before = got;
        }
      }
    }
    expect(faults.slice(0, 5)).toEqual([]);
  });

  it("keeps the identities the page prints over the whole grid", () => {
    const faults: string[] = [];
    for (const city of cities(c)) {
      for (const price of prices(c, city)) {
        const pay0 = basePay(c, city);
        for (const pay of [half(pay0 / 2), pay0, 6 * pay0]) {
          for (const savings of [0, half(price * 0.1), half(price * 1.2)]) {
            for (const [second, debts] of [[0, 0], [0, half(pay / 10)], [pay0, half(pay / 10)]]) {
              for (const plan of pay === pay0 ? plans : [plans.at(-1)]) {
                const x = { city, price, pay, second, debts, savings, plan };
                const got = home.assess(c, { ...x, city, plan, monthly: 500 });
                const where = `${city.name} price ${price} pay ${pay}+${second} savings ${savings} debts ${debts} ${plan ?? ""}`;
                if (got.deposit + got.costs !== got.need) faults.push(`${where}: deposit + costs is not need`);
                if (got.loan + got.paidIn !== price) faults.push(`${where}: loan + paid in is not the price`);
                if (got.short !== (got.need - savings >= 1 ? got.need - savings : 0) || got.cashOk !== (got.short === 0)) faults.push(`${where}: short`);
                if (got.short && got.months !== Math.ceil(got.short / 500)) faults.push(`${where}: months ${got.months}`);
                const sum = home.receipt(got, price, savings);
                if (got.loan && Math.abs(sum.price + sum.costs - sum.savings - sum.short - sum.loan) >= 1) faults.push(`${where}: receipt does not add up`);
                if (broken("en", got).length) faults.push(`${where}: ${broken("en", got)}`);
              }
            }
          }
        }
      }
    }
    expect(faults.slice(0, 8)).toEqual([]);
  });

  it("never turns a yes into a no for more pay, nor hurts more savings", () => {
    const faults: string[] = [];
    for (const city of cities(c)) {
      const price = prices(c, city)[0];
      const pay0 = basePay(c, city);
      for (const savings of [half(price * 0.1), half(price * 0.3)]) {
        let was = { tone: "", level: 0, left: -Infinity };
        // Indian law puts the 4% cess on top of the marginal relief, so just above the free limit a little less is left.
        const give = c.iso3 === "IND" ? 1 + 0.04 * (pay0 / 8 + 1) : 1;
        for (let k = 2; k <= 40; k += 2) {
          const a = home.assess(c, { city, price, pay: half((pay0 * k) / 8), savings, monthly: null });
          const tone = home.verdict(pageLang("en"), c.iso3, a).tone;
          if (was.tone === "better" && tone !== "better") faults.push(`${city.name} savings ${savings}: yes becomes no at pay ${half((pay0 * k) / 8)}`);
          if (BETTER[a.level] < was.level || a.left < was.left - give) faults.push(`${city.name} savings ${savings} pay ${half((pay0 * k) / 8)}: worse for more pay`);
          was = { tone, level: BETTER[a.level], left: a.left };
        }
      }
      let was = { tone: "", short: Infinity, left: -Infinity, level: 0 };
      for (let k = 0; k <= 24; k += 2) {
        const savings = half((price * k) / 20);
        const a = home.assess(c, { city, price, pay: pay0, savings, monthly: null });
        const tone = home.verdict(pageLang("en"), c.iso3, a).tone;
        if ((was.tone === "better" && tone !== "better") || a.short > was.short || a.left < was.left - 1 || BETTER[a.level] < was.level) faults.push(`${city.name} pay ${pay0}: more savings hurts at ${savings}`);
        was = { tone, short: a.short, left: a.left, level: BETTER[a.level] };
      }
    }
    expect(faults.slice(0, 8)).toEqual([]);
  });

  it("names a dearest home that passes, and a slightly dearer one does not", () => {
    const faults: string[] = [];
    const step = home.profileOf(c.iso3).priceStep;
    for (const city of cities(c)) {
      const pay0 = basePay(c, city);
      for (const [k, saved] of [[1, 6], [1, 40], [2, 20], [4, 200]]) {
        const input = { city, price: prices(c, city)[0], pay: k * pay0, savings: saved * pay0, monthly: null };
        const first = home.assess(c, input);
        const where = `${city.name} pay ${input.pay} savings ${input.savings}`;
        const passes = (price: number) => {
          const a = home.assess(c, { ...input, price });
          return a.loan === 0 || (a.payOk && a.left >= 0);
        };
        if (first.dearest > 0 && !passes(first.dearest)) faults.push(`${where}: the dearest home ${first.dearest} does not pass`);
        if (passes(first.dearest + step)) faults.push(`${where}: ${first.dearest + step} passes too, dearest said ${first.dearest}`);
        const cash = (price: number) => home.assess(c, { ...input, price }).cashOk;
        if (first.dearestOnCash > 0 && !cash(first.dearestOnCash)) faults.push(`${where}: cash fails at ${first.dearestOnCash}`);
        if (cash(first.dearestOnCash + step)) faults.push(`${where}: cash passes above ${first.dearestOnCash}`);
        if (first.most !== Math.min(first.dearest, first.dearestOnCash) || first.stretch < first.most) faults.push(`${where}: most/stretch`);
        if (!first.payOk) {
          const at = (pay: number) => home.assess(c, { ...input, pay });
          if (!(at(first.payNeeded).counted <= at(first.payNeeded).limit)) faults.push(`${where}: pay called enough (${first.payNeeded}) is not`);
          if (at(first.payNeeded - step / 10).counted <= at(first.payNeeded - step / 10).limit) faults.push(`${where}: less than ${first.payNeeded} is enough`);
        }
      }
    }
    expect(faults.slice(0, 8)).toEqual([]);
  });
});

describe.each(LANGS)("formatted outputs in %s", (code) => {
  const L = pageLang(code);
  it("print no broken or empty amount", () => {
    const faults: string[] = [];
    for (const c of data.countries) {
      for (const city of cities(c)) {
        for (const price of [...prices(c, city), 1]) {
          const input = { city, price, pay: basePay(c, city), savings: half(price * 0.1), monthly: 1, debts: 0 };
          const a = home.assess(c, input);
          const said = [home.cash(L, c.iso3, a.payment), home.cash(L, c.iso3, a.short), home.cash(L, c.iso3, price), home.cash(L, c.iso3, 999_999_999.9), home.roughly(L, c.iso3, a.loan), home.verdict(L, c.iso3, a, true).title, home.verdict(L, c.iso3, a).title, home.waiting(L, a.months ?? 0), home.sizeFor(L, city, price) ?? "", home.homePublishers(L, c, [city])];
          faults.push(...broken(code, said).map((f) => `${city.name} ${price}: ${f}`));
        }
      }
    }
    expect(faults.slice(0, 8)).toEqual([]);
  });
});
