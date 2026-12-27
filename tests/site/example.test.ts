// One example, defined once: no page or helper may type its amounts again.
import { EN, readAmount } from "../en";
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { loadHome } from "../../src/lib/data";
import { ASIDE_SHARE, HOME, PERSON, RENT, SAVED_MONTHS, setup } from "../../src/lib/example";
import { exampleBuyer, startPay, takeHome } from "../../src/lib/home";
import { code } from "../../src/lib/step3";

describe("The example person", () => {
  it("is 1,000 a month, 300 of rent and a home of 60,000", () => {
    expect([PERSON.pay, RENT, HOME, PERSON.payShare]).toEqual([1_000, 300, 60_000, 30]);
    expect(setup(EN).pay()).toContain("An example: 1,000 a month before tax in 2019, all spent on living, then the average raise. Money left: newest figures, each dated. Amounts are per month");
    expect(setup(EN).rent()).toContain("starts every country the same in 2019: rent of 300 out of 1,000 pay before tax");
    expect(setup(EN).buy()).toContain("a home worth 5 years of pay, and a new 30-year loan taking 30% of pay");
    expect(setup(EN).own(2022, "year to Sep 2026")).toContain("1,000 a month in 2022");
    expect(setup(EN).own(2022, "year to Sep 2026")).toContain("year to Sep 2026");
  });

  it("carries no currency sign, and says whose money it is", () => {
    for (const t of [setup(EN).pay(), setup(EN).rent(), setup(EN).buy()]) {
      expect(t).not.toMatch(/[$€£¥₹]/);
      expect(t.endsWith(EN.t.setup.ownMoney), t).toBe(true);
    }
    expect(EN.t.setup.ownMoney).toBe("Amounts are per month, in each country’s own currency.");
    expect(["DEU", "GBR", "USA"].map(code)).toEqual(["EUR", "GBP", "USD"]);
  });

  it("follows one rule in every country of Can I buy?", () => {
    for (const c of loadHome().countries) {
      const [pay, savings, monthly] = (["pay", "savings", "monthly"] as const).map((k) => readAmount(exampleBuyer(EN, c)[k])!);
      // A US or UK city's own pay where it is published, else the typical pay; the savings follow it and the city's taxes.
      const city = c.cities.find((x) => x.name === exampleBuyer(EN, c).city)!;
      const net = takeHome(c, pay, { city });
      expect(pay).toBe(startPay(c, city));
      expect(Math.abs(savings - net * SAVED_MONTHS)).toBeLessThanOrEqual(500);
      expect(Math.abs(monthly - (net * ASIDE_SHARE) / 100)).toBeLessThanOrEqual(5);
    }
  });

  it("the retired words stay away", () => {
    const files = ["src/components", "src/lib", "src/pages"].flatMap((d) => readdirSync(d).filter((x) => /\.(tsx|astro|ts)$/.test(x)).map((x) => `${d}/${x}`));
    for (const f of [...files, "public/data/price-checks.json"]) {
      const text = readFileSync(f, "utf8").replace(/"(quote|source)": ".*"/g, "");
      expect(text.match(/in towns|towns only|may be different|job-hunting|chase each/gi)?.filter((m) => m !== "job-hunting") ?? [], f).toEqual([]);
    }
  });

  it("is typed in one file only", () => {
    for (const f of [...readdirSync("src/components").filter((x) => /\.tsx$/.test(x)).map((x) => `src/components/${x}`), "src/lib/step3.ts"]) {
      const code = readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
      expect(code.match(/\b(1,000|1_000|1000 a month|2,000|3,000|3_000|60,000|60000|60_000)\b/g)?.filter((m) => m !== "1,000") ?? [], f).toEqual([]);
      if (!/JobStory|CanIBuy/.test(f)) expect(code, f).not.toMatch(/\b1,000\b/);
    }
  });
});
