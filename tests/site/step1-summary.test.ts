// Getting a job: rows and counts come from the data, and agree with each other.
import { EN } from "../en";
import { describe, expect, it } from "vitest";

import { loadPriceChecks, loadStep } from "../../src/lib/data";
import { ownMarks, passport } from "../../src/lib/passport";
import { OPENINGS, RATES, countryChart, headCount, jobCountries, openingsChart, perJob, rateChart } from "../../src/lib/step1";
import { latest, periodOf, seriesFor, valueAt } from "../../src/lib/story";

const data = loadStep("getting-a-job");

describe("Getting a job", () => {
  for (const { id } of RATES) {
    it(`${id}: every country is counted, an estimate or missing, once`, () => {
      const c = rateChart(EN, data, id);
      expect([...c.rows.map((r) => r.name), ...c.broke.flatMap((g) => g.rows.map((r) => r.name)), ...c.estimates, ...c.missing].sort()).toEqual(data.countries.map((x) => x.name).sort());
    });

    it(`${id}: order and colours follow the printed figures`, () => {
      const c = rateChart(EN, data, id);
      // Grey where the two figures print the same, or are within 1% of each other.
      const moved = (r: (typeof c.rows)[number]) => (r.nowText === r.wasText || Math.abs(r.now / r.was - 1) <= 0.01 ? 0 : Number(r.nowText) - Number(r.wasText));
      const change = c.rows.map((r) => Number(r.nowText) - Number(r.wasText));
      expect(change).toEqual([...change].sort((a, b) => b - a));
      for (const r of c.rows) {
        // Each row is the country's own newest figure, with its own period.
        const p = latest(seriesFor(data, id, r.iso))!;
        expect([r.now, r.year, r.through]).toEqual([p.value, p.year, periodOf(p)]);
        expect(r.was).toBe(valueAt(seriesFor(data, id, r.iso), 2019));
        expect(r.tone).toBe(moved(r) > 0 ? "worse" : moved(r) < 0 ? "better" : "same");
      }
    });
  }

  it("open jobs: people per open job, to one decimal, only comparable surveys", () => {
    const c = openingsChart(EN, data);
    for (const r of c.rows) {
      const s = seriesFor(data, OPENINGS, r.iso);
      expect(s?.comparable).toBe(true);
      expect([r.now, r.through]).toEqual([perJob(latest(s)!.value), periodOf(latest(s)!)]);
      expect(r.was).toBe(perJob(valueAt(s, 2019)!));
    }
    expect(c.rose).toBe(c.rows.filter((r) => r.now > r.was).length);
    expect(c.rows.length + c.broke.flatMap((g) => g.rows).length + c.others.length + c.missing.length).toBe(data.countries.length);
    // Shown last with what is different, never in the count.
    for (const r of c.others) expect(r.why.length).toBeGreaterThan(20);
  });

  it("your country: the printed people add up, stay inside everyone looking, and match the open-jobs tab", () => {
    for (const { iso3 } of jobCountries(data)) {
      const newest = countryChart(EN, data, iso3, 9999);
      const own = newest.last;
      // A year past the country's own last one gives that one.
      expect(countryChart(EN, data, iso3, own + 1).year).toBe(own);
      for (let year = 2020; year <= own; year++) {
        const c = countryChart(EN, data, iso3, year);
        const [a, b] = c.ages.map((x) => x.people);
        // Only figures of one period are added up.
        expect(c.together?.now).toBe(a && b && a.through === b.through ? a.now + b.now : undefined);
        for (const x of c.ages) if (x.rate) expect(x.rate.through, `${iso3} ${year}`).toBe(x.people!.through);
        const people = seriesFor(data, "jobless_people", iso3);
        if (a) expect(a.now).toBe(headCount(people!.points.find((p) => periodOf(p) === a.through)!.value));
        if (!c.openings) continue;
        if (c.together && c.together.through === c.openings.through) expect(c.openings.everyone.now).toBeGreaterThan(c.together.now);
        // Rounded people over rounded jobs still give the ratio that is printed.
        // Head counts are printed to the nearest thousand (ten thousand from a million), so with few open jobs the sum can be off by more than a rounding.
        const off = (n: number) => (n >= 1_000_000 ? 5_000 : 500) / n;
        const room = 0.05 + c.openings.now * (off(c.openings.everyone.now) + off(c.openings.jobs.now));
        expect(Math.abs(c.openings.everyone.now / c.openings.jobs.now - c.openings.now), `${iso3} ${year}`).toBeLessThanOrEqual(room);
        const open = openingsChart(EN, data);
        const row = [...open.rows, ...open.broke.flatMap((g) => g.rows)].find((r) => r.iso === iso3)!;
        if (c.openings.through === row.through) expect(c.openings.now).toBe(row.now);
        if (c.together) expect(Math.max(c.together.now, c.together.was)).toBeLessThanOrEqual(c.max * 1.005);
        for (const n of [c.openings.everyone, c.openings.jobs]) expect(Math.max(n.now, n.was)).toBeLessThanOrEqual(c.maxAll * 1.005);
      }
    }
  });

  it("shows a country whose survey changed without a link to its own last year, outside the count", () => {
    for (const c of [...RATES.map((r) => rateChart(EN, data, r.id)), openingsChart(EN, data)]) {
      const stopped = data.comparison.filter((s) => s.survey_changed);
      for (const g of c.broke) {
        for (const r of g.rows) {
          expect(stopped.map((s) => s.country)).toContain(r.iso);
          expect(c.rows.some((x) => x.iso === r.iso)).toBe(false);
          expect(r.year).toBeLessThan(data.comparison.find((x) => x.country === r.iso && x.survey_changed)!.survey_changed!);
          expect(g.title).toContain(String(r.year));
        }
      }
    }
    for (const s of data.comparison.filter((x) => x.survey_changed)) expect(Math.max(...s.points.map((p) => p.year))).toBeLessThan(s.survey_changed!);
  });

  it("marks estimate flags consistently on countryChart youngest ages and Handoff ownMarks", () => {
    const card = passport(EN, data, loadStep("getting-paid"), loadPriceChecks());
    for (const { iso3 } of data.countries) {
      const s = seriesFor(data, "jobless_per_1000", iso3);
      const [young, older] = countryChart(EN, data, iso3, 9999).ages;
      expect(young.estimated, iso3).toBe(!!s?.comparable && s.estimate);
      expect(older.estimated, iso3).toBe(false);
      const fig = card.countries.find((c) => c.iso === iso3)?.job;
      if (fig) expect(ownMarks(EN, card, "job", fig).estimate, iso3).toBe(!!s?.estimate && !!s?.comparable);
    }
    expect(ownMarks(EN, card, "job", card.countries.find((c) => c.iso === "GBR")!.job!).estimate).toBe(true);
  });
});
