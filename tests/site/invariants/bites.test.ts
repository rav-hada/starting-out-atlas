// The checks are only worth something if a damaged input fails them.
import { describe, expect, it } from "vitest";

import type { StepFile } from "../../../src/lib/data";

import { RAW_CHECKS, RAW_PAID, chartFaults, identities } from "./charts";
import { M } from "./oracle";

const damaged = (change: (data: StepFile) => void) => {
  const data = structuredClone(RAW_PAID);
  change(data);
  return data;
};
const series = (data: StepFile, measure: string, iso: string) => data.comparison.find((s) => s.measure === measure && s.country === iso)!;
const faults = (data: StepFile) => {
  try {
    return [...identities(data), ...(["pay", "rent", "buy"] as const).flatMap((id) => chartFaults("en", id, data, RAW_CHECKS))];
  } catch (e) {
    return [String(e)];
  }
};

const DAMAGE: [string, (data: StepFile) => void][] = [
  ["India's 2025 pay added across the break", (d) => {
    for (const s of d.comparison.filter((s) => s.country === "IND" && /pay|squeeze/.test(s.measure))) s.points.push({ year: 2025, value: s.points.at(-1)!.value * 1.05 });
  }],
  ["one pay index half as high again", (d) => { for (const p of series(d, M.pay, "USA").points) if (p.year > 2019) p.value *= 1.5; }],
  ["two countries' loan rates swapped", (d) => {
    const [a, b] = [series(d, M.rate, "USA"), series(d, M.rate, "DEU")];
    [a.points, b.points] = [b.points, a.points];
  }],
  ["an age left out", (d) => { series(d, M.pay, "USA").age = ""; }],
  ["a country's rent series gone", (d) => { d.comparison = d.comparison.filter((s) => !(s.country === "FRA" && (s.measure === M.rent || s.measure === M.rentSqueeze))); }],
  ["China marked as covering everyone", (d) => { series(d, M.pay, "CHN").geo_scope = "national"; }],
];

describe("the checks bite", () => {
  it("passes the file as it is", () => expect(faults(RAW_PAID)).toEqual([]));
  it.each(DAMAGE)("fails on %s", (_, change) => expect(faults(damaged(change)).length).toBeGreaterThan(0));
});
