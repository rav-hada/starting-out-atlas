// The data-truth gate (`npm run verify:data`) has to go red on broken data.
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";

import { ROOT, loadGate, readInput } from "../../scripts/verify/bundle.mjs";

const PUBLIC = join(ROOT, "public", "data");
type Json = any; // the files are broken on purpose
const series = (d: Json, country: string, measure: string) => d.comparison.find((s: Json) => s.country === country && s.measure === measure);
const KEY_FOR: Record<string, "paid" | "job" | "home"> = {
  "getting-paid.json": "paid",
  "getting-a-job.json": "job",
  "home-affordability.json": "home",
};

const baseInput = readInput(PUBLIC);
const KEEP = new Set(["DEU", "GBR", "IND"]);
const subsetInput = {
  ...baseInput,
  job: { ...baseInput.job, countries: baseInput.job.countries.filter((c: Json) => KEEP.has(c.iso3)) },
  paid: { ...baseInput.paid, countries: baseInput.paid.countries.filter((c: Json) => KEEP.has(c.iso3)) },
};
let gate: Awaited<ReturnType<typeof loadGate>>;

beforeAll(async () => {
  gate = await loadGate();
}, 30_000);

describe("on broken data", () => {
  const cases: [string, string, (d: Json) => void, RegExp][] = [
    ["a missing field", "getting-paid.json", (d) => { delete series(d, "FRA", "nominal_pay_index_2019").metric.is_provisional; }, /FRA nominal_pay_index_2019: is_provisional is missing/],
    ["a quarter called a year", "getting-a-job.json", (d) => { series(d, "IND", "jobless_per_1000").new_survey.metric.period_label = "2026"; }, /IND jobless_per_1000, new survey: period_label "2026"/],
    ["part of a year called four quarters", "getting-paid.json", (d) => { Object.assign(series(d, "USA", "real_pay_index_2019").metric, { period_type: "four_quarters", period_label: "year to Sep 2026" }); }, /USA real_pay_index_2019: .*2026-Q3/],
    ["a dropped provisional mark", "getting-paid.json", (d) => { const s = series(d, "ESP", "nominal_pay_index_2019"); s.metric.is_provisional = false; delete s.points.at(-1).provisional; }, /ESP nominal_pay_index_2019: "provisional" is false on the site and 1/],
    ["a dropped estimate mark", "getting-a-job.json", (d) => { const s = series(d, "USA", "jobless_per_1000"); s.metric.is_estimate = false; s.estimate = false; }, /USA jobless_per_1000: "estimate" is false on the site and 1/],
    ["a loan rate without its mark", "home-affordability.json", (d) => { d.countries.find((c: Json) => c.iso3 === "DEU").rate.metric.is_provisional = false; }, /DEU loan rate: "provisional"/],
  ];

  it.each(cases)("%s stops it in-process", (_, file, change, says) => {
    const copy = structuredClone(baseInput);
    change(copy[KEY_FOR[file]]);
    const { errors } = gate.verify(copy);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.join("\n")).toMatch(says);
  });

  it("pay of another age on one tab stops it in-process", () => {
    const copy = structuredClone(subsetInput);
    series(copy.paid, "GBR", "rent_squeeze_index_2019").age = "all workers";
    const { errors } = gate.verify(copy);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.join("\n")).toMatch(/GBR: My pay, renting and buying use pay of different ages/);
  });

  it.concurrent("the CLI exits 1 on a broken public directory copy", () => {
    const [, file, change, says] = cases[0];
    const dir = mkdtempSync(join(tmpdir(), "broken-data-"));
    try {
      cpSync(PUBLIC, dir, { recursive: true });
      const data = JSON.parse(readFileSync(join(dir, file), "utf8"));
      change(data);
      writeFileSync(join(dir, file), JSON.stringify(data));
      const { status, stdout, stderr } = spawnSync("node", ["scripts/verify-data.mjs", "--public", dir], { cwd: ROOT, encoding: "utf8" });
      expect(stdout + stderr).toMatch(says);
      expect(status).toBe(1);
    } finally {
      rmSync(dir, { recursive: true });
    }
  });
});
