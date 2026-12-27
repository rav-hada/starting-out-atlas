// A shown figure takes its period and marks from its data, and one without them cannot be shown.
import { describe, expect, it } from "vitest";

import { lock, packMetric, periodType, readMetric, shown, together } from "../../src/lib/metric";
import { EN } from "../en";

const whole = { period_type: "quarter", period_label: "Jul–Sep 2026", is_estimate: true, is_provisional: false, unit: "per_1000", axis_baseline: 0 } as const;

describe("the contract of a figure", () => {
  it.each(Object.keys(whole))("without %s it cannot be shown", (field) => {
    expect(() => lock({ ...whole, [field]: undefined } as never, "a figure")).toThrow(`no ${field}`);
  });
  it("an index is drawn from 100 and nothing else is", () => {
    expect(() => lock({ ...whole, axis_baseline: 100 }, "a rate")).toThrow("drawn from 100");
    expect(shown(EN, "2025", { unit: "index_2019", is_estimate: false, is_provisional: false }).axis_baseline).toBe(100);
  });
  it("one quarter is never named like a year", () => {
    expect([periodType("2026-Q3/2026-Q3"), periodType("2026-Q1/2026-Q3"), periodType("2026-Q3"), periodType("2026-04"), periodType("2025")]).toEqual(["quarter", "quarters", "four_quarters", "month", "year"]);
    expect(shown(EN, "2026-Q3/2026-Q3", whole).period_label.replace(/\u2060/g, "")).toBe("Jul–Sep 2026");
  });
  it("the marks survive the trip to the browser, and an unknown unit stops the build", () => {
    expect(readMetric(packMetric(whole, "x"), "x")).toEqual({ unit: "per_1000", is_estimate: true, is_provisional: false });
    expect(() => packMetric({ ...whole, unit: "goats" }, "x")).toThrow("no letter");
  });
  it("a figure made of others takes their marks", () => {
    const a = shown(EN, "2025", { unit: "people", is_estimate: true, is_provisional: false });
    const b = shown(EN, "2025", { unit: "people", is_estimate: false, is_provisional: true });
    expect(together(EN, a, b)).toMatchObject({ is_estimate: true, is_provisional: true });
  });
});
