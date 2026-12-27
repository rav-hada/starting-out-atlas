// The islands are sent less than the files hold: every chart must still give exactly the answers the full files give.
import { EN } from "../en";
import { describe, expect, it } from "vitest";

import { loadHome, loadPriceChecks, loadStep, type Coverage } from "../../src/lib/data";
import * as home from "../../src/lib/home";
import { passport } from "../../src/lib/passport";
import { pack, packJob, packPaid, unpack, unpackJob, unpackPaid } from "../../src/lib/slim";
import * as step1 from "../../src/lib/step1";
import * as step3 from "../../src/lib/step3";
import * as story from "../../src/lib/story";
import { pageLang, sayPaid } from "../../src/i18n/server";
import { cn } from "../../src/lib/utils";

const job = loadStep("getting-a-job");
const paid = loadStep("getting-paid");
const homes = loadHome();
const checks = loadPriceChecks();
const about = { built: "2026-12-01", notes: [{ label: 'A "quoted" ~ note', text: "It's <b> & more", tabs: ["pay"] }], credits: [] };

const card = passport(EN, job, paid, checks);
const jobSent = packJob({ data: job, about, passport: card });
const paidSent = packPaid({ data: paid, home: homes, checks, about, passport: card });
const smallJob = unpackJob(jobSent);
const small = unpackPaid(paidSent);

/** The same call on the full file and on the cut one. A call that refuses must refuse both ways. */
const answer = <T>(f: () => T) => {
  try {
    return { value: f() };
  } catch (e) {
    return { error: String(e) };
  }
};
function same<D>(full: D, cut: D, f: (data: D) => unknown, what: string) {
  expect(answer(() => f(cut)), what).toStrictEqual(answer(() => f(full)));
}
const cleanCoverage = (c?: Coverage) =>
  c && {
    state: c.state,
    ...(c.reason ? { reason: c.reason } : {}),
    ...(c.source ? { source: c.source } : {}),
    ...(c.until != null ? { until: c.until } : {}),
  };

const LAST = Math.max(...paid.comparison.flatMap((s) => s.points.map((p) => p.year)));
const YEARS = Array.from({ length: LAST - 2018 }, (_, i) => 2019 + i);
const isos = paid.countries.map((c) => c.iso3);

describe("packing", () => {
  it("gives back what went in", () => {
    const value = { rows: [{ a: 1, note: "x" }, { a: 2 }, { b: null, a: 3 }], text: 'say "~" \\ ^', nothing: [], two: [{ a: 1 }, { a: 2 }] };
    expect(unpack(pack(value))).toStrictEqual(value);
    expect(smallJob.about).toStrictEqual(about);
    expect(small.about).toStrictEqual(about);
    expect(smallJob.passport).toStrictEqual(card);
    expect(small.passport).toStrictEqual(card);
  });
});

describe("Getting a job from the cut data", () => {
  const measures = [...step1.RATES.map((r) => r.id), step1.OPENINGS, "jobless_people", "jobless_people_25_34", "jobless_people_all_ages", "job_openings"];
  it("draws the same charts", () => {
    same(job, smallJob.data, (d) => d.countries, "countries");
    same(job, smallJob.data, (d) => step1.openingsChart(EN, d), "openings");
    same(job, smallJob.data, step1.jobCountries, "job countries");
    for (const { id } of step1.RATES) {
      same(job, smallJob.data, (d) => step1.rateChart(EN, d, id), id);
      same(job, smallJob.data, (d) => step1.surveyChanges(EN, d, id), `changes ${id}`);
    }
    for (const iso of job.countries.map((c) => c.iso3)) {
      same(job, smallJob.data, () => story.nameOf(EN, iso), iso);
      for (const year of YEARS) same(job, smallJob.data, (d) => step1.countryChart(EN, d, iso, year), `${iso} ${year}`);
      for (const m of measures) {
        same(job, smallJob.data, (d) => step1.footSources(EN, d, [m], [iso]), `${m} ${iso}`);
        same(job, smallJob.data, (d) => story.publishers(EN, d, [m], [iso]), `${m} ${iso}`);
        same(job, smallJob.data, (d) => story.seriesFor(d, m, iso)?.comparable, `${m} ${iso}`);
        same(job, smallJob.data, (d) => cleanCoverage(story.seriesFor(d, m, iso)?.coverage), `${m} ${iso}`);
        same(job, smallJob.data, (d) => story.seriesFor(d, m, iso)?.min_age ?? null, `${m} ${iso}`);
        same(job, smallJob.data, (d) => !!story.seriesFor(d, m, iso)?.uses_un_population, `${m} ${iso}`);
        for (const year of YEARS) same(job, smallJob.data, (d) => [story.valueAt(story.seriesFor(d, m, iso), year), story.breaksSince2019(story.seriesFor(d, m, iso), year)], `${m} ${iso} ${year}`);
      }
    }
  });
});

describe("Getting paid from the cut data", () => {
  it("draws the same charts for every country and year", () => {
    same(paid, small.data, (d) => d.countries, "countries");
    for (const iso of isos) {
      same(paid, small.data, (d) => [step3.priceYears(d, iso), step3.payPeriod(d, iso), step3.costPeriod(d, iso), step3.payCut(d, iso), ...(["pay", "rent", "buy"] as const).map((id) => step3.periodFor(d, iso, id))], `periods ${iso}`);
    }
    same(paid, small.data, step3.countedCountries, "counted");
    same(paid, small.data, (d) => step3.sourceChanges(EN, d), "changes");
    for (const id of ["pay", "rent", "buy"] as const) {
      for (const iso of [undefined, ...isos]) {
        const cut = step3.changeChart(EN, small.data, id, small.checks, iso);
        const full = step3.changeChart(EN, paid, id, checks, iso);
        expect({ ...cut, bar: undefined }).toStrictEqual({ ...full, bar: undefined });
        for (const r of full.groups.flatMap((g) => g.rows)) expect(cut.bar(r)).toStrictEqual(full.bar(r));
      }
    }
    for (const m of Object.values(step3.MEASURE)) {
      for (const iso of isos) {
        same(paid, small.data, (d) => story.publishers(EN, d, [m], [iso]), `${m} ${iso}`);
        same(paid, small.data, (d) => story.seriesFor(d, m, iso)?.extra_source_ids ?? null, `${m} ${iso}`);
        same(paid, small.data, (d) => cleanCoverage(story.seriesFor(d, m, iso)?.coverage), `${m} ${iso}`);
        same(paid, small.data, (d) => story.seriesFor(d, m, iso)?.geo_scope ?? null, `${m} ${iso}`);
        same(paid, small.data, (d) => step3.whoseOurs(EN, d, iso), iso);
      }
    }
    for (const from of YEARS) {
      same(paid, small.data, (d) => step3.riseScale(d, from), `scale ${from}`);
      for (const iso of isos) {
        same(paid, small.data, (d) => step3.rises(EN, d, checks, iso, from, 12.3), `rises ${iso} ${from}`);
        same(paid, small.data, (d) => step3.payRaise(d, iso, from), `raise ${iso} ${from}`);
        same(paid, small.data, (d) => step3.keptUp(d, iso, from, 1000, 1100), `kept ${iso} ${from}`);
        same(paid, small.data, (d) => step3.averagePay(d, iso, from, 1000), `pay ${iso} ${from}`);
        for (const to of step3.priceYears(paid, iso).filter((y) => y >= from)) same(paid, small.data, (d) => step3.priceSteps(EN, d, iso, from, to), `steps ${iso} ${from}-${to}`);
      }
    }
    for (const iso of isos) {
      expect(step3.secondRaise(small.data, small.checks, iso)).toStrictEqual(step3.secondRaise(paid, checks, iso));
      expect(step3.secondAnswer(EN, small.data, small.checks, iso, 1000)).toStrictEqual(step3.secondAnswer(EN, paid, checks, iso, 1000));
    }
  });

  it("says the same about what inflation counts", () => {
    expect(small.checks.countries).toHaveLength(checks.countries.length);
    checks.countries.forEach((c, i) => {
      const cut = small.checks.countries[i];
      expect([cut.iso3, cut.office]).toEqual([c.iso3, c.office]);
      expect(step3.basket(EN, cut)).toStrictEqual(step3.basket(EN, c));
    });
  });

  it("answers Can I buy? the same in every city", () => {
    expect(small.home.countries.map((c) => c.iso3)).toEqual(homes.countries.map((c) => c.iso3));
    homes.countries.forEach((full, i) => {
      const cut = small.home.countries[i];
      expect(cut.name).toBe(full.name);
      // Field by field, what is kept is unchanged.
      expect(cut.rules_checked).toBe(full.rules_checked);
      for (const key of ["rate", "typical_pay", "tax_bands", "take_home", "savings_returns", "rules", "cities"] as const) expect(full[key], key).toMatchObject(cut[key]);
      expect([cut.rules.length, cut.cities.length, cut.tax_bands.length, cut.take_home.length]).toEqual([full.rules.length, full.cities.length, full.tax_bands.length, full.take_home.length]);
      same(full, cut, (c) => home.exampleBuyer(EN, c), full.iso3);
      same(full, cut, home.payRule, full.iso3);
      same(full, cut, (c) => home.rateMarks(EN, c), full.iso3);
      const sampledCities = [...new Map([full.cities[0], full.cities[Math.floor(full.cities.length / 2)], full.cities.at(-1)!].map((x) => [x.name, x])).values()];
      for (const { name } of sampledCities) {
        // Both ways a pay can start, with and without a student loan; a city without a price is asked about one typed.
        for (const choice of ["city", "young"] as const) for (const plan of full.iso3 === "GBR" ? [undefined, "plan2", "plan4", "plan5"] as const : [undefined]) {
          same(full, cut, (c) => {
            const city = c.cities.find((x) => x.name === name)!;
            const start = home.exampleBuyer(EN, c, { city, choice, plan });
            const read = (t: string) => EN.f.read(t, true)!;
            const input = { city, pay: read(start.pay), savings: read(start.savings), monthly: read(start.monthly), plan };
            const price = home.cityStart(city).price || 8_000_000;
            const a = home.assess(c, { ...input, price });
            const rent = home.typicalRent(city, price);
            const earns = rent && (["fund", "account"] as const).map((kind) => home.yearsToWin(c, price, a, rent, undefined, kind));
            return [start, a, home.verdict(EN, c.iso3, a, true), home.ownership(c, price, a.loan, a.rate).half, home.afterRise(c, price, a), earns, home.nearbyCities(EN, c, input), home.homePublishers(EN, c, [city], plan)];
          }, `${full.iso3} ${name} ${choice} ${plan}`);
        }
      }
    });
    // Every source a figure names is still there to be linked.
    for (const s of small.home.meta.sources) expect(homes.meta.sources).toContainEqual(s);
    const named = homes.countries.flatMap((c) => [c.rate.source_id, c.typical_pay.source_id, ...c.savings_returns.map((r) => r.source_id), ...c.cities.flatMap((x) => [x.source_id, x.pay?.source_id].filter(Boolean))]);
    expect(small.home.meta.sources.map((s) => s.id)).toEqual(expect.arrayContaining(named));
  });
});

/** Bytes the string takes inside the island's attribute. */
const sent = (text: string) => Buffer.byteLength(JSON.stringify(text).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#39;").replace(/</g, "&lt;").replace(/>/g, "&gt;"));

describe("size of what the islands are sent", () => {
  it("stays small", () => {
    // Without the notes and credits, which are the pages' own words and are sent whole.
    const bare = sent(pack(about));
    // As the pages send it: `sayPaid` has put the home figures' metrics into their period labels.
    const paidSent = packPaid({ data: paid, home: homes, checks, about, passport: card }, sayPaid(pageLang("en")));
    // Eighteen countries; the bounds were 25,000 and 60,000 for eleven. "Can I buy?" now also reads take-home pay by
    // state and canton, pay by US and UK city, Scotland's tax, student loans and India's 50 cities: about 20,000 more.
    // Each job figure that is not a calendar year names its quarter, and the series run a quarter or two further: 8,000 more.
    // The card says what pay and living costs came to, and "points" in full: under 1,000 more on each page.
    expect(sent(jobSent) - bare).toBeLessThan(51_500); // 1 KB of it says which figures are estimates or provisional
    expect(sent(paidSent) - bare).toBeLessThan(129_500); // 3 KB of it: the marks, and the period of each bar
  });
});

describe("class names", () => {
  it("keeps a text size beside a text colour", () => {
    for (const size of ["title", "result", "row", "note", "foot"]) expect(cn(`text-${size} text-ink-muted`)).toBe(`text-${size} text-ink-muted`);
  });
});
