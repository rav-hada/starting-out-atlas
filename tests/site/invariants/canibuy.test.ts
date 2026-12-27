// "Can I buy?" in every city, over a grid of what a reader can type, against our own sums.
import { describe, expect, it } from "vitest";

import { pageLang } from "../../../src/i18n/server";
import { loadHome } from "../../../src/lib/data";
import * as home from "../../../src/lib/home";

import { LANGS } from "./charts";
import { HOME, answer, firstYearToWin, net, region, rules, typicalPrice, type In } from "./home-oracle";
import { annuity, half } from "./oracle";
import { broken } from "./strings";

const data = loadHome();
const PLANS = ["plan2", "plan4", "plan5"] as const;
const raw = (iso: string) => HOME.find((c) => c.iso3 === iso);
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
const prices = (c: home.Country, city: home.City) => typed[c.iso3] ?? [typicalPrice(city)];
const basePay = (c: home.Country, city: any) => Math.round(city.pay ? city.pay.value / 12 : c.typical_pay.value);

describe.each(data.countries)("$iso3", (c) => {
  const r = raw(c.iso3);
  const plans = c.iso3 === "GBR" ? [undefined, ...PLANS] : [undefined];

  it("starts from the file's own price and a believable city pay", () => {
    for (const city of c.cities) {
      expect(home.cityStart(city).price, city.name).toBe(typicalPrice(city));
      if (city.pay) {
        const ratio = city.pay.value / 12 / c.typical_pay.value;
        expect(ratio, city.name).toBeGreaterThan(0.5);
        expect(ratio, city.name).toBeLessThan(2.5);
      }
    }
  });

  it("takes home between nothing and all of pay, never less for more pay", () => {
    const top = c.iso3 === "IND" ? 2_000_000 : 60_000;
    const faults: string[] = [];
    for (const city of cities(c)) {
      expect(home.takeHomeRegion(c, city), city.name).toBe(c.iso3 === "GBR" || c.iso3 === "IND" ? "" : region(r, city));
      for (const plan of plans) {
        let before = 0;
        for (let pay = 0; pay <= top; pay += top / 1200) {
          const got = home.takeHome(c, pay, { city, plan });
          // India's cess sits on top of the marginal relief, so just above the free limit or a surcharge line 1 more earned costs up to 1.04.
          const slack = c.iso3 === "IND" ? 0.04 * (top / 1200) + 0.01 : 0.01;
          if (!(got >= 0 && got <= pay + 1e-6)) faults.push(`${city.name} pay ${pay}: net ${got}`);
          if (got < before - slack) faults.push(`${city.name} ${plan} pay ${pay}: net falls ${before} -> ${got}`);
          if (Math.abs(got - net(r, pay, city, plan)) > 0.01) faults.push(`${city.name} ${plan} pay ${pay}: net ${got}, expected ${net(r, pay, city, plan)}`);
          before = got;
        }
      }
    }
    expect(faults.slice(0, 5)).toEqual([]);
  });

  it("answers the whole grid as our own sums do", () => {
    const faults: string[] = [];
    for (const city of cities(c)) {
      for (const price of prices(c, city)) {
        const pay0 = basePay(c, city);
        for (const pay of [half(pay0 / 2), pay0, 6 * pay0]) {
          for (const savings of [0, half(price * 0.1), half(price * 1.2)]) {
            for (const [second, debts] of [[0, 0], [0, half(pay / 10)], [pay0, half(pay / 10)]]) {
              for (const plan of pay === pay0 ? plans : [plans.at(-1)]) {
                const x: In = { city, price, pay, second, debts, savings, plan };
                const got = home.assess(c, { ...x, city, plan, monthly: 500 });
                const want = answer(r, x);
                const where = `${city.name} price ${price} pay ${pay}+${second} savings ${savings} debts ${debts} ${plan ?? ""}`;
                for (const [k, v] of Object.entries(want)) {
                  const g = got[k as keyof typeof got];
                  if (typeof v === "number" ? Math.abs((g as number) - v) > 0.01 : g !== v) faults.push(`${where}: ${k} ${g}, expected ${v}`);
                }
                // The identities the page prints.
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
    const step = c.iso3 === "IND" ? 10_000 : 1_000;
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

  it("says who wins between buying and renting as a month by month run does", () => {
    const faults: string[] = [];
    for (const city of cities(c)) {
      const price = prices(c, city)[0];
      const x: In = { city, price, pay: 2 * basePay(c, city), second: 0, debts: 0, savings: half(price * 0.3) };
      const a = home.assess(c, { ...x, city, plan: undefined, monthly: null });
      for (const share of [0.002, 0.004, 0.007]) {
        for (const kind of ["fund", "account"] as const) {
          const got = home.yearsToWin(c, price, a, price * share, undefined, kind);
          const want = firstYearToWin(r, price, answer(r, x), price * share, kind);
          if (got !== want) faults.push(`${city.name} rent ${price * share} ${kind}: year ${got}, expected ${want}`);
        }
      }
      // What is still owed when the fixed years end, month by month, and the payment two points higher.
      const after = home.afterRise(c, price, a);
      if (after && c.iso3 !== "CHE") {
        let owed = a.loan;
        for (let m = 0; m < 12 * rules(r, "fix_years"); m++) owed += (owed * a.rate) / 1200 - a.payment;
        const i = (a.rate + 2) / 1200;
        const months = c.iso3 === "DEU" ? Math.log(a.payment / (a.payment - (a.loan * a.rate) / 1200)) / Math.log(1 + a.rate / 1200) : 12 * rules(r, "loan_years");
        const next = c.iso3 === "IND" ? annuity(a.loan, a.rate + 2, rules(r, "loan_years")) : (owed * i) / (1 - (1 + i) ** (12 * rules(r, "fix_years") - months));
        if (Math.abs(after.payment - next) > 0.5) faults.push(`${city.name}: payment after a rise ${after.payment}, expected ${next}`);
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
        for (const price of typed[c.iso3] ?? [typicalPrice(city), 1]) {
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
