// Every file in public/data/ must match its JSON Schema from the Python pipeline, checked with zod.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { z } from "zod";

import { STEP_NAMES, loadStep, stepSchema } from "../../src/lib/data";

const root = join(import.meta.dirname, "..", "..");
const dataFiles = readdirSync(join(root, "public", "data")).filter((f) => f.endsWith(".json"));

describe("public/data", () => {
  it("has exactly one schema per data file", () => {
    const schemas = readdirSync(join(root, "schemas")).map((f) => f.replace(".schema.json", ".json"));
    expect(dataFiles.sort()).toEqual(schemas.sort());
    expect(dataFiles.map((f) => f.replace(".json", "")).sort()).toEqual([...STEP_NAMES, "home-affordability", "price-checks", "sources", "glossary"].sort());
  });

  for (const file of dataFiles) {
    it(`${file} matches its schema`, () => {
      const schema = JSON.parse(readFileSync(join(root, "schemas", file.replace(".json", ".schema.json")), "utf8"));
      const data = JSON.parse(readFileSync(join(root, "public", "data", file), "utf8"));
      const result = z.fromJSONSchema(schema).safeParse(data);
      expect(result.success, JSON.stringify(result.error?.issues?.slice(0, 3))).toBe(true);
    });
  }

  // Rules JSON Schema cannot state; the same rules live in pipeline/schemas.py (StepChecks, validators).
  for (const name of STEP_NAMES) {
    it(`${name}.json passes the cross-field checks`, () => {
      const d = loadStep(name);
      const ids = new Set(d.meta.sources.map((s) => s.id));
      for (const s of [...d.series, d.headline]) expect(ids.has(s.source_id), s.source_id).toBe(true);
      for (const s of d.comparison) {
        for (const id of [...s.source_ids, ...(s.extra_source_ids ?? [])]) expect(ids.has(id), id).toBe(true);
      }
      expect(d.measures.filter((m) => m.lead)).toHaveLength(1);
      const lead = d.measures.find((m) => m.lead)!.id;
      expect(d.compared.map((c) => c.country).sort()).toEqual(
        ["AUT", "BRA", "CAN", "CHE", "CHN", "DEU", "ESP", "FRA", "GBR", "IND", "IRL", "ITA", "JPN", "NLD", "POL", "PRT", "SWE", "USA"],
      );
      expect(d.compared.length).toBe(18);
      const leadCountries = new Set(d.comparison.filter((s) => s.measure === lead).map((s) => s.country));
      for (const c of d.compared) {
        if (c.no_comparable_data) {
          expect(c.note).toBe("no comparable data");
          expect(leadCountries.has(c.country)).toBe(false);
          continue;
        }
        expect(leadCountries.has(c.country)).toBe(true);
        if (c.baseline_value != null) expect(Math.abs(c.value! - c.baseline_value - c.change!)).toBeLessThan(0.011);
        if (c.trend_reliable) expect(c.change != null && (c.breaks_since_baseline ?? []).length === 0).toBe(true);
        if ((c.breaks_since_baseline ?? []).length) expect(c.caveats.length).toBeGreaterThan(0);
      }
      const keys = d.series.map((s) => `${s.id}/${s.country}`);
      expect(new Set(keys).size).toBe(keys.length);
      const ckeys = d.comparison.map((s) => `${s.measure}/${s.country}`);
      expect(new Set(ckeys).size).toBe(ckeys.length);
      const units = new Map(d.measures.map((m) => [m.id, m.unit]));
      for (const s of d.comparison) {
        expect(s.unit).toBe(units.get(s.measure));
        const years = s.points.map((p) => p.year);
        expect(years).toEqual([...new Set(years)].sort((a, b) => a - b));
      }
      for (const s of d.series) {
        const years = s.points.map((p) => p.year);
        expect(years).toEqual([...new Set(years)].sort((a, b) => a - b));
      }
      const h = d.headline;
      expect(Math.abs(h.value - h.baseline_value - h.change)).toBeLessThan(0.011);
      expect(d.meta.slug).toBe(name);
      expect(Number.isNaN(Date.parse(d.meta.built))).toBe(false);
      expect(new Set(d.countries.map((c) => c.iso3))).toEqual(
        new Set([...d.series, ...d.comparison].map((s) => s.country)),
      );
    });
  }

  it("rejects a file with a bare percentage unit or an extra field", () => {
    const good = loadStep("getting-a-job");
    const badUnit = structuredClone(good);
    // @ts-expect-error deliberately wrong unit
    badUnit.series[0].unit = "pct";
    expect(stepSchema("getting-a-job").safeParse(badUnit).success).toBe(false);
    const extra = { ...structuredClone(good), surprise: 1 };
    expect(stepSchema("getting-a-job").safeParse(extra).success).toBe(false);
    const wrongStep = structuredClone(good);
    wrongStep.meta.step = 2;
    expect(stepSchema("getting-a-job").safeParse(wrongStep).success).toBe(false);
    const negative = structuredClone(good);
    negative.series[0].points[0].value = -1;
    expect(stepSchema("getting-a-job").safeParse(negative).success).toBe(false);
    const wrongSlug = structuredClone(good);
    wrongSlug.meta.slug = "getting-paid";
    expect(stepSchema("getting-a-job").safeParse(wrongSlug).success).toBe(false);
  });
});
