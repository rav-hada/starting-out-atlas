// Getting paid: sorting, scale bounds and formatting.
// (Row/group math lives in invariants/charts.test.ts; cross-surface colour agreement in invariants/verdict-agreement.test.ts.)
import { EN, readAmount } from "../en";
import { describe, expect, it } from "vitest";

import { loadHome, loadPriceChecks, loadStep } from "../../src/lib/data";
import { changeChart, changeSize, money, percent, periodFor, priceYears, riseScale, rises, yearsMonths } from "../../src/lib/step3";

const data = loadStep("getting-paid");
const checks = loadPriceChecks();
const rated = loadHome().countries.map((c) => c.iso3);

describe("Getting paid", () => {
  const groupOf = (id: "pay" | "rent" | "buy", g: string) => changeChart(EN, data, id, checks, undefined, rated).groups.find((x) => x.id === g)?.rows ?? [];

  it.each(["pay", "rent", "buy"] as const)("%s: sorts groups largest first, and keeps currency codes and bar bounds", (id) => {
    const c = changeChart(EN, data, id, checks, undefined, rated);
    for (const g of ["up", "down"] as const) {
      const size = groupOf(id, g).map((r) => Math.abs(r.off));
      expect(size, g).toEqual([...size].sort((a, b) => b - a));
    }
    for (const g of c.groups) {
      expect(g).not.toHaveProperty("base");
      for (const r of g.rows) {
        const where = `${id} ${r.name} ${r.who ?? ""}`;
        expect(r.who, where).toBeTruthy();
        if (r.pay === null) continue;
        if (id === "buy") expect(r.price!.was, where).toBe("5");
        else expect(r.price, where).toBeUndefined();
        if (r.priceOnly) continue;
        // A sum of money never stands bare (Gaurav, 27 Dec): "€210 left", "CHF 41 left", "PLN 328 left".
        if (id === "pay" && r.pay !== null) expect(r.result, where).toMatch(/[$€£¥₹]|CHF|PLN|SEK/);
        else expect(r.result, where).not.toMatch(/[$€£¥₹]/);
        expect(r.code, where).toMatch(/^[A-Z]{3}$/);
        expect(c.bar(r).now, where).toBeLessThanOrEqual(c.max);
      }
    }
  });

  it("keeps every My pay rise within riseScale bounds", () => {
    for (const { iso3 } of data.countries) {
      const now = periodFor(data, iso3, "pay")!;
      for (const from of priceYears(data, iso3).filter((y) => y < now.year)) {
        const { low, high } = riseScale(data, from);
        for (const t of rises(EN, data, checks, iso3, from, null)) {
          if (t.rise !== null) expect(t.rise >= low && t.rise <= high, `${iso3} ${from}`).toBe(true);
        }
      }
    }
  });

  it("formats huge percentages, money, falls near 100%, durations and typed currency amounts", () => {
    expect([percent(EN, 27.4), percent(EN, -1900), percent(EN, 99_999), percent(EN, 1_200_000), percent(EN, 9.9999999999998e15)]).toEqual(["27%", "1,900%", "99,999%", "1.2 million%", "10,000 trillion%"]);
    expect([money(EN, "DEU", 1_234_000_000), money(EN, "USA", 100e12), money(EN, "CHE", 1.2e9), money(EN, "DEU", 999_999_999)]).toEqual(["€1.2 billion", "$100 trillion", "1.2 billion francs", "€999,999,999"]);
    // 1,000 falling to 2 is -99.8%, which rounds to -100: never say pay fell 100% while some is left.
    expect([changeSize(EN, -100, 100 * (2 / 1000 - 1)), changeSize(EN, -100, -100), changeSize(EN, -99, -99.4), changeSize(EN, 100, 100)]).toEqual(["more than 99%", "100%", "99%", "100%"]);
    expect([yearsMonths(EN, 57), yearsMonths(EN, 60), yearsMonths(EN, 5)]).toEqual(["4\u00a0years 9\u00a0months", "5\u00a0years", "5\u00a0months"]);
    for (const t of ["2,500", "€2.500", "2500", "2,500.50", "2.500,50", "2 500 francs", "R$ 2.500", "2500 €", "CHF 2'500"]) expect(readAmount(t), t).toBe(2500);
    for (const t of ["3,00,000", "300,000", "300000"]) expect(readAmount(t), t).toBe(300000);
    for (const [t, n] of [["420.00", 420], ["50.00", 50], ["99.50", 99], ["1.50", 1], ["2.50", 2], ["750.5", 750], ["2,500.5", 2500]] as const) expect(readAmount(t), t).toBe(n);
    expect([readAmount("0", true), readAmount("", true), readAmount("0.50"), readAmount("0.50", true)]).toEqual([0, null, null, 0]);
    for (const t of ["", "0", "abc", "-500", "1e9", "300k", "1.2m", "50 lakh", "48000/yr", "1.5", "2,5", "1,500,0", "1,500,00", "2.500.50", "800,50", "300,00", "2,50"]) expect(readAmount(t), t).toBeNull();
  });
});
