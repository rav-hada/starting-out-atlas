// Getting paid: sorting, English copy, inflation basket, historical anchors, scale bounds and formatting.
// (Oracle row/group math lives in invariants/charts.test.ts; cross-surface colour agreement in invariants/verdict-agreement.test.ts.)
import { joined } from "../../src/i18n/format";
import { EN, readAmount } from "../en";
import { describe, expect, it } from "vitest";

import { loadHome, loadPriceChecks, loadStep } from "../../src/lib/data";
import {
  MEASURE, basket, changeChart, changeSize, countedCountries, graded, inflation, money,
  payPeriod, percent, periodFor, priceYears, riseScale, rises, valueFor, yearsMonths,
} from "../../src/lib/step3";
import { round } from "../../src/lib/story";

const data = loadStep("getting-paid");
const checks = loadPriceChecks();
const rated = loadHome().countries.map((c) => c.iso3);

describe("Getting paid", () => {
  it("counts every country but China, and India, whose pay series ends before a survey change", () => {
    expect(countedCountries(data)).toHaveLength(data.countries.length - 2);
    expect(countedCountries(data)).not.toContain("CHN");
    expect(countedCountries(data)).not.toContain("IND");
    // Yearly and quarterly surveys end at different dates and are all counted: no country is left out for its date alone.
    expect(new Set(countedCountries(data).map((iso) => payPeriod(data, iso))).size).toBeGreaterThan(1);
  });

  const groupOf = (id: "pay" | "rent" | "buy", g: string) => changeChart(EN, data, id, checks, undefined, rated).groups.find((x) => x.id === g)?.rows ?? [];

  it.each(["pay", "rent", "buy"] as const)("%s: sorts groups largest first, uses exact English headings, currency codes and bar bounds", (id) => {
    const c = changeChart(EN, data, id, checks, undefined, rated);
    for (const g of ["up", "down"] as const) {
      const size = groupOf(id, g).map((r) => Math.abs(r.off));
      expect(size, g).toEqual([...size].sort((a, b) => b - a));
    }
    const [up, down] = [groupOf(id, "up").length, groupOf(id, "down").length];
    if (id === "rent") expect(c.heading).toBe(down > up ? `Rent takes less of pay than in 2019 in ${down} of ${c.total} countries, and more in ${up}` : `Rent takes more of pay than in 2019 in ${up} of ${c.total} countries, and less in ${down}`);
    else if (id === "pay") expect(c.heading).toBe(`Pay beat living costs in ${up} of ${c.total} countries, fell behind in ${down}; ${groupOf(id, "same").length + new Set(groupOf(id, "split").map((r) => r.iso)).size} are unclear`);
    else expect(c.heading).toContain(`${up} of ${c.total} countries`);

    for (const g of c.groups) {
      expect(g).not.toHaveProperty("base");
      for (const r of g.rows) {
        const where = `${id} ${r.name} ${r.who ?? ""}`;
        expect(r.who, where).toBeTruthy();
        if (r.pay === null) {
          if (r.iso === "IND") expect(r.result, where).toBe("pay down 6% after prices");
          else expect(r.result, where).toMatch(/after prices$|kept up with prices$/);
          continue;
        }
        if (id === "buy") expect(r.price!.was, where).toBe("5");
        else expect(r.price, where).toBeUndefined();
        if (r.priceOnly) continue;
        expect(r.result, where).not.toMatch(/[$€£¥₹]/);
        expect(r.code, where).toMatch(/^[A-Z]{3}$/);
        expect(c.bar(r).now, where).toBeLessThanOrEqual(c.max);
      }
    }
  });

  it("moves the reader's country to a titled first group without changing counts or scale", () => {
    for (const id of ["pay", "rent", "buy"] as const) {
      const plainly = changeChart(EN, data, id, checks, undefined, rated);
      for (const { iso3, name } of data.countries) {
        const c = changeChart(EN, data, id, checks, iso3, rated);
        const [own, ...others] = c.groups;
        const from = plainly.groups.find((g) => g.rows.some((r) => r.iso === iso3));
        expect(own.id, `${id} ${iso3}`).toBe("mine");
        expect(own.title).toMatch(from && ["split", "urban", "broke", "price", "noRate"].includes(from.id) ? /^Your country: [a-z]/ : /^Your country$/);
        expect(own.title.split(": ").length).toBeLessThanOrEqual(2);
        if (from?.id === "split") expect(own.title).toContain("two official pay figures differ");
        if (from?.id === "urban") expect(own.title).toMatch(/urban areas only, so not counted$|^Your country: not counted, home prices cover cities only$/);
        expect(own.rows).toEqual(from?.rows.filter((r) => r.iso === iso3) ?? []);
        if (!from) expect(c.missing).toContain(name);
        expect(others.every((g) => g.rows.length)).toBe(true);
        const apart = !from || !["up", "down", "same", "split"].includes(from.id);
        expect(c.heading.includes("we can compare"), `${id} ${iso3}`).toBe(apart);
        expect([c.heading.replace("the ", "").replace(" we can compare", ""), c.total, c.max, c.line, c.missing, c.note]).toEqual([plainly.heading, plainly.total, plainly.max, plainly.line, plainly.missing, plainly.note]);
        if (from && ["up", "down", "same"].includes(from.id)) expect(others.find((g) => g.id === from.id)?.title ?? "Other countries:").toMatch(/^Other countries:/);
      }
    }
  });

  it("names whose pay is counted in the drawer and labels urban-only groups and India's break", () => {
    const urban = { pay: ["CHN"], rent: ["IND"], buy: ["CHN", "BRA", "IND"] };
    for (const id of ["pay", "rent", "buy"] as const) {
      const { whose, groups } = changeChart(EN, data, id, checks, undefined, rated);
      expect(whose, id).toBe(joined("Pay is for ages 25–34 in United States, Canada, Japan, India, Brazil and Sweden, ages 22–29 in United Kingdom, all ages elsewhere."));
      for (const iso of urban[id]) {
        const g = groups.find((x) => x.rows.some((r) => r.iso === iso))!;
        expect(`${g.title} ${g.rows.find((r) => r.iso === iso)!.who}`, `${id} ${iso}`).toMatch(/urban areas only|cities only/i);
      }
    }
    expect(changeChart(EN, data, "rent", checks).note).toContain("No rent figure: China");
    for (const id of ["pay", "rent"] as const) {
      const g = changeChart(EN, data, id, checks, undefined, rated).groups.find((x) => x.id === "broke")!;
      expect(g.title).toBe(`Survey changed in 2025: shown to 2024, not counted${id === "pay" ? " · Two official pay figures differ" : ""}`);
      expect(g.rows[0]).toMatchObject({ iso: "IND", year: 2024, through: "2024" });
    }
    const rent = rises(EN, data, checks, "IND", 2019, 10).find((i) => i.id === "rent")!;
    expect(rent.label).toBe("Rent, urban areas only");
    expect(rent.rise).toBe(round(valueFor(data, MEASURE.rentIndex, "IND", rent.through)! - 100));
    expect(rises(EN, data, checks, "CHN", 2019, 10).find((i) => i.id === "rent")!.rise).toBeNull();
  });

  it("what inflation counts: the same questions everywhere, answered from the offices' own sentences", () => {
    const of = (iso: string) => Object.fromEntries(basket(EN, checks.countries.find((c) => c.iso3 === iso)!).rows.map((r) => [r.id, r.counted]));
    for (const c of checks.countries) {
      const rows = basket(EN, c).rows;
      expect(rows.map((r) => r.id)).toEqual(["daily", "rent", "own", "health", "loan", "buy"]);
      // Portugal's checks hold no official sentence on buying a home, so the page does not say.
      expect(rows.find((r) => r.id === "buy")!.counted, c.name).toBe(c.iso3 === "PRT" ? "unknown" : "no");
      expect(["yes", "part"], c.name).toContain(rows.find((r) => r.id === "rent")!.counted);
      for (const r of rows) expect(r.means.length, `${c.name} ${r.id}`).toBeGreaterThan(10);
    }
    expect(of("DEU")).toMatchObject({ rent: "yes", own: "yes", health: "part", loan: "no" });
    expect(of("IND")).toMatchObject({ rent: "part", own: "part", health: "no", loan: "no" });
    expect(of("CAN")).toMatchObject({ own: "yes", loan: "yes", health: "no" });
    expect(of("CHN")).toMatchObject({ loan: "unknown", health: "unknown" });
    expect(of("AUT")).toMatchObject({ own: "part" });
    expect(of("IRL")).toMatchObject({ own: "yes", loan: "yes" });
    expect(graded(checks).gaps.map((c) => c.name)).toEqual(["China", "India"]);
    for (const c of graded(checks).gaps) expect(c.note, c.name).toBeTruthy();
  });

  /** What the national offices and the news reported for the same year; a wrong series or year would fail here. */
  it("inflation matches what was reported", () => {
    const said: [string, number, number][] = [["USA", 2022, 8.0], ["DEU", 2022, 6.9], ["DEU", 2025, 2.2], ["FRA", 2025, 0.9], ["ITA", 2025, 1.5], ["JPN", 2025, 3.2], ["CAN", 2025, 2.1], ["CHE", 2025, 0.2], ["BRA", 2022, 9.3]];
    for (const [iso, year, v] of said) expect(Math.abs(inflation(data, iso, year)! - v), `${iso} ${year}`).toBeLessThanOrEqual(0.11);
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
