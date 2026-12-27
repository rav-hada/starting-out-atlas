// Getting a job: headings, rows and counts come from the data, and agree with each other.
import { joined } from "../../src/i18n/format";
import { EN } from "../en";
import { describe, expect, it } from "vitest";

import { loadPriceChecks, loadStep } from "../../src/lib/data";
import { ownMarks, passport } from "../../src/lib/passport";
import { OPENINGS, RATES, countryChart, footSources, headCount, heads, jobCountries, openingsChart, per1000, rateChart, surveyChanges } from "../../src/lib/step1";
import { latest, periodOf, round, seriesFor, valueAt } from "../../src/lib/story";

const data = loadStep("getting-a-job");

describe("Getting a job", () => {
  for (const { id } of RATES) {
    it(`${id}: every country is counted, an estimate or missing, once`, () => {
      const c = rateChart(EN, data, id);
      expect([...c.rows.map((r) => r.name), ...c.broke.flatMap((g) => g.rows.map((r) => r.name)), ...c.estimates, ...c.missing].sort()).toEqual(data.countries.map((x) => x.name).sort());
    });

    it(`${id}: heading, order and colours follow the printed figures`, () => {
      const c = rateChart(EN, data, id);
      // Grey where the two figures print the same, or are within 1% of each other.
      const moved = (r: (typeof c.rows)[number]) => (r.nowText === r.wasText || Math.abs(r.now / r.was - 1) <= 0.01 ? 0 : Number(r.nowText) - Number(r.wasText));
      expect(c.heading).toContain(`In ${c.rows.filter((r) => moved(r) > 0).length} of ${c.rows.length} countries`);
      const change = c.rows.map((r) => Number(r.nowText) - Number(r.wasText));
      expect(change).toEqual([...change].sort((a, b) => b - a));
      for (const r of c.rows) {
        // Each row is the country's own newest figure, with its own period.
        const p = latest(seriesFor(data, id, r.iso))!;
        expect([r.now, r.year, r.through]).toEqual([p.value, p.year, periodOf(p)]);
        expect(r.was).toBe(valueAt(seriesFor(data, id, r.iso), 2019));
        const diff = Number(r.nowText) - Number(r.wasText);
        expect(r.tone).toBe(moved(r) > 0 ? "worse" : moved(r) < 0 ? "better" : "same");
        if (diff === 0) expect(r.change).toBe("no change");
        else if (moved(r) === 0) expect(r.change).toBe("About the same");
        else {
          const sign = r.change[0];
          expect([sign, Number(r.change.slice(2))]).toEqual([diff > 0 ? "↑" : "↓", Number(Math.abs(diff).toFixed(1))]);
        }
      }
    });
  }

  it("leaves China's estimate out of the count", () => {
    const c = rateChart(EN, data, "jobless_per_1000");
    expect(c.estimates).toEqual(["China"]);
    expect(c.rows.some((r) => r.iso === "CHN")).toBe(false);
    const china = seriesFor(data, "jobless_per_1000", "CHN");
    expect(c.others).toMatchObject([{ iso: "CHN", now: per1000(EN, latest(china)!.value), was: per1000(EN, valueAt(china, 2019)!) }]);
    // An estimate for the whole country, not an urban figure: its note must say which.
    expect(c.others[0].why).toContain("estimate");
    expect(c.max).toBeGreaterThanOrEqual(c.others[0].value.now);
  });

  it("open jobs: people per ten jobs, only comparable surveys", () => {
    const c = openingsChart(EN, data);
    for (const r of c.rows) {
      const s = seriesFor(data, OPENINGS, r.iso);
      expect(s?.comparable).toBe(true);
      expect([r.now, r.through]).toEqual([round(latest(s)!.value / 10), periodOf(latest(s)!)]);
      expect(r.was).toBe(round(valueAt(s, 2019)! / 10));
    }
    expect(c.rose).toBe(c.rows.filter((r) => r.now > r.was).length);
    expect(c.rows.length + c.broke.flatMap((g) => g.rows).length + c.others.length + c.missing.length).toBe(data.countries.length);
    // Shown last with what is different, never in the count.
    expect(c.others.map((r) => r.name).sort()).toEqual(["France", "Japan"]);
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
        const room = 0.5 + c.openings.now * (off(c.openings.everyone.now) + off(c.openings.jobs.now));
        expect(Math.abs((10 * c.openings.everyone.now) / c.openings.jobs.now - c.openings.now), `${iso3} ${year}`).toBeLessThanOrEqual(room);
        const open = openingsChart(EN, data);
        const row = [...open.rows, ...open.broke.flatMap((g) => g.rows)].find((r) => r.iso === iso3)!;
        if (c.openings.through === row.through) expect(c.openings.now).toBe(row.now);
        if (c.together) expect(Math.max(c.together.now, c.together.was)).toBeLessThanOrEqual(c.max * 1.005);
        for (const n of [c.openings.everyone, c.openings.jobs]) expect(Math.max(n.now, n.was)).toBeLessThanOrEqual(c.maxAll * 1.005);
      }
    }
    expect([heads(EN, 322_484), heads(EN, 1_692_074), heads(EN, 2_500_000)]).toEqual(["322,000", "1.69 million", "2.50 million"]);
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
    expect(rateChart(EN, data, "jobless_per_1000").broke.map((g) => g.title)).toEqual(["Survey changed in 2025: shown to 2024, not counted"]);
  });

  it("names a survey change only for a country on the chart", () => {
    const names = rateChart(EN, data, "jobless_per_1000").rows.map((r) => r.iso);
    expect(surveyChanges(EN, data).length).toBeGreaterThan(0);
    for (const n of surveyChanges(EN, data)) expect(names).toContain(n);
  });

  it("says unit, scope and baseline in each subtitle, in one line", () => {
    for (const { id, age } of RATES) {
      const c = rateChart(EN, data, id);
      for (const part of ["1,000", joined(age), "2019"]) expect(c.counted).toContain(part);
      // No one year speaks for all the rows.
      expect(c.counted.match(/20\d\d/g)).toEqual(["2019"]);
      expect(c.counted.split(" ").length).toBeLessThanOrEqual(35);
    }
    const open = openingsChart(EN, data);
    expect(open.counted).toContain("for every 10 open jobs");
    expect(open.counted.match(/20\d\d/g)).toEqual(["2019"]);
    const mine = countryChart(EN, data, "DEU", 2022);
    for (const s of [mine.subtitle, mine.openingsSubtitle]) expect(s).toContain("2022 against 2019");
  });

  it("names who published what a chart draws, and the UN where its population figures fill a gap", () => {
    expect(footSources(EN, data, ["jobless_per_1000"], ["USA"])).toBe("UN labour office, UN population figures");
    expect(footSources(EN, data, ["jobless_per_1000"], ["DEU"])).toBe("UN labour office");
    expect(footSources(EN, data, ["jobless_per_1000"], ["JPN"])).toBe("Statistics Bureau of Japan, UN labour office");
  });

  it("prints whole people from ten up", () => {
    expect([per1000(EN, 87.4), per1000(EN, 9.96), per1000(EN, 4.25)]).toEqual(["87", "10.0", "4.3"]);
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
