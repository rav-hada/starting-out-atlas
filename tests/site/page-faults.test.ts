// Faults found by reading the built pages, each held in every language. The one on the job page is read in the browser.
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { LANGUAGES } from "../../src/i18n/languages";
import { pageLang, sayJob, sayPaid } from "../../src/i18n/server";
import { loadHome, loadPriceChecks, loadStep } from "../../src/lib/data";
import {
  buildBuyFlipModel,
  buildJobCountryFlipModel,
  buildJobOpeningsFlipModel,
  buildJobRateFlipModel,
  buildPayFlipModel,
  buildRentFlipModel,
} from "../../src/lib/flipCard";
import { passport } from "../../src/lib/passport";
import { packJob, packPaid, unpackJob, unpackPaid } from "../../src/lib/slim";
import { countryChart, jobCountries, openingsChart, RATES, rateChart } from "../../src/lib/step1";
import { country } from "../../src/lib/story";
import { countTone } from "../../src/lib/verdict";
import { drawer, inside } from "./invariants/render";

const job = loadStep("getting-a-job"), paid = loadStep("getting-paid"), checks = loadPriceChecks(), rawHome = loadHome();
const rated = rawHome.countries.map((c) => c.iso3);
const about = { built: "2026-12-01", notes: [], credits: [] };
const ALL = LANGUAGES.map((l) => pageLang(l.code));
const cards = (L: (typeof ALL)[number]) => passport(L, job, paid, checks, rated).countries;

let page: Awaited<ReturnType<typeof drawer>>;
beforeAll(async () => { page = await drawer(["CanIBuy", "FlipCard"]); }, 30_000);
afterAll(() => page.close());

describe("Your country card", () => {
  it("says why a country has no figure on Renting, in every language", () => {
    for (const L of ALL) {
      const lacking = cards(L).filter((c) => !c.rent).map((c) => c.iso);
      expect(lacking.length, L.code).toBeGreaterThan(0);
      for (const iso of lacking) {
        const html = page.drawFlip(L, "rent", { job, paid, checks, about, rated }, iso);
        expect(inside(html, "data-no-figure")).toBe(`${L.t.common.noFigureFor(country(L, iso).name)} ${L.t.passport.noRentSeries}`);
      }
    }
  });
});

describe("Can I buy?", () => {
  it("switches India from the pending notice to live city prices when its coverage becomes live, with no code change", () => {
    const L = pageLang("en");
    const pass = passport(L, job, paid, checks, rated);
    const sent = unpackPaid(packPaid({ data: paid, home: rawHome, checks, about, passport: pass }, sayPaid(L)));
    const draw = (home: typeof sent.home) => page.draw(L, "CanIBuy", { home, countries: sent.data.countries, about, passport: pass }, "IND");
    expect(inside(draw(sent.home), "data-soon")).toBe(L.t.flip.pills.pendingSource(L.t.publishers.nhb_residex));
    const live = {
      ...sent.home,
      countries: sent.home.countries.map((c) => c.iso3 !== "IND" ? c : { ...c, coverage: { state: "live" as const }, cities: c.cities.map((x) => ({ ...x, value: 11_500, source_id: "nhb_residex", period_label: "2025" })) }),
    };
    expect(draw(live)).not.toContain("data-soon");
  });

  it("backs every stopped pill with its year in Details", () => {
    for (const L of ALL) {
      const stoppedIsos = new Set([...job.comparison, ...paid.comparison].filter((s) => s.survey_changed).map((s) => s.country));
      const pass = passport(L, job, paid, checks, rated);
      const jobSent = unpackJob(packJob({ data: job, about, passport: pass }, sayJob(L))).data;
      const paidSent = unpackPaid(packPaid({ data: paid, home: rawHome, checks, about, passport: pass }, sayPaid(L)));
      const checkedIsos = L.code === "en" ? jobSent.countries.map((c) => c.iso3) : [...stoppedIsos];
      for (const iso of checkedIsos) {
        const models = [
          ...RATES.map((r) => buildJobRateFlipModel(L, jobSent, about, iso, r.id).model),
          buildJobOpeningsFlipModel(L, jobSent, about, iso).model,
          ...(["15-24", "25-34", "15-34"] as const).map((s) => buildJobCountryFlipModel(L, jobSent, about, iso, s).model),
          buildPayFlipModel(L, paidSent.data, paidSent.checks, about, iso).model,
          buildRentFlipModel(L, paidSent.data, paidSent.checks, about, iso).model,
          buildBuyFlipModel(L, paidSent.data, paidSent.checks, about, iso, rated, "loan").model,
          buildBuyFlipModel(L, paidSent.data, paidSent.checks, about, iso, rated, "price").model,
        ];
        for (const m of models) {
          const stoppedBadge = m.badges.find((b) => b.key === "stopped");
          if (stoppedBadge) {
            const year = /\d{4}/.exec(stoppedBadge.text)?.[0];
            expect(year && m.details.caveats.some((c) => c.includes(year)), `${L.code} ${m.id} stopped pill "${stoppedBadge.text}" missing year in Details: ${JSON.stringify(m.details.caveats)}`).toBe(true);
          }
        }
      }
    }
  });
});

describe("Counts and rates of people", () => {
  const near = (now: number, was: number) => Math.abs(now / was - 1) <= 0.01;
  const EN = pageLang("en");

  it("is grey on every head count, estimate rate or openings ratio within 1% of 2019", () => {
    let close = 0;
    for (const { iso3 } of jobCountries(job)) {
      for (const year of [9999, 2020, 2021, 2022, 2023, 2024, 2025]) {
        const c = countryChart(EN, job, iso3, year);
        for (const n of [...c.ages.map((a) => a.people), c.together, c.openings?.everyone, c.openings?.jobs]) {
          if (!n) continue;
          if (near(n.now, n.was)) { expect(n.tone, `${iso3} ${year}: ${n.was} to ${n.now}`).toBe("same"); if (n.now !== n.was) close++; }
          else expect(n.tone).not.toBe("same");
        }
      }
    }
    expect(close).toBeGreaterThan(0);
    expect([countTone(101, 100), countTone(99, 100), countTone(102, 100), countTone(102, 100, false), countTone(98, 100)]).toEqual(["same", "same", "worse", "better", "better"]);
    for (const { id } of RATES) {
      const c = rateChart(EN, job, id);
      for (const r of c.broke.flatMap((g) => g.rows)) if (near(r.now, r.was)) expect(r.tone, `${id} ${r.iso}: ${r.was} to ${r.now}`).toBe("same");
      for (const r of c.others) if (near(r.value.now, r.value.was)) expect(r.tone).toBe("same");
    }
    for (const r of openingsChart(EN, job).rows) if (r.now === r.was) expect(r.tone).toBe("same");
  });
});
