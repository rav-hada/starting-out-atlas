// Faults found by reading the built pages, each held in every language. The one on the job page is read in the browser.
import { joined } from "../../src/i18n/format";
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
import { countryChart, heads, jobCountries, openingsChart, RATES, rateChart } from "../../src/lib/step1";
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
  it("does not say \"left\" twice on Pay", () => {
    for (const L of ALL) {
      // The word the short figure already says: every word of "82 left".
      const said = L.t.paid.left("82").replace("82", "").trim().split(/\s+/);
      const long = L.t.flip.subtitles.pay("EUR", "25–34").toLowerCase();
      for (const word of said) expect(long.split(/[^\p{L}]+/u), `${L.code}: ${long}`).not.toContain(word.toLowerCase());
    }
  });

  it("says why China has no figure on Renting, and no other country lacks one", () => {
    for (const L of ALL) {
      expect(cards(L).filter((c) => !c.rent).map((c) => c.iso)).toEqual(["CHN"]);
      const html = page.drawFlip(L, "rent", { job, paid, checks, about, rated }, "CHN");
      expect(inside(html, "data-no-figure")).toBe(`${L.t.common.noFigureFor(country(L, "CHN").name)} ${L.t.passport.noRentSeries}`);
    }
  });

  it("renders short inline badges and job tab age-group scope wording in every language", () => {
    const wordsOf = (s: string) => s.trim().split(/\s+/).length;
    for (const L of ALL) {
      const pass = passport(L, job, paid, checks, rated);
      const indBuy = page.drawFlip(L, "buy", { job, paid, checks, about, rated }, "IND");
      expect(indBuy, `${L.code} IND buy urban`).toContain(L.t.flip.pills.urbanOnly);
      expect(indBuy, `${L.code} IND buy priceOnly`).toContain(L.t.flip.pills.priceOnly);

      const gbrPay = page.drawFlip(L, "pay", { job, paid, checks, about, rated }, "GBR");
      expect(gbrPay, `${L.code} GBR pay provisional`).toContain("data-provisional");
      const gbrPayFig = pass.countries.find((c) => c.iso === "GBR")!.pay!;
      if (gbrPayFig.differ) expect(gbrPay, `${L.code} GBR pay split`).toContain(L.t.flip.pills.splitCounts);

      expect(L.t.flip.subtitles.jobless_per_1000("15–24").trim().length, `${L.code} job subtitle`).toBeGreaterThan(10);
      for (const [label, line] of [
        ["openingsLine", L.t.job.openingsLine("10")],
        ["countryLine", L.t.job.countryLine("in 2026")],
        ["openingsCountryLine", L.t.job.openingsCountryLine("in 2026")],
      ] as const) {
        expect(line.trim().length, `${L.code} ${label}`).toBeGreaterThan(10);
        expect(wordsOf(line), `${L.code} ${label} <= 35 words`).toBeLessThanOrEqual(35);
      }
    }
  });
});

describe("Words", () => {
  it("says \"only\" once on urban price-only home headings", () => {
    const only: Record<string, RegExp> = { en: /\bonly\b/g, de: /\bnur\b/g, es: /\bsolo\b/g, fr: /\bseul(ement)?\b/g, it: /\bsolo\b/g };
    for (const L of ALL) {
      const re = only[L.code];
      if (!re) continue;
      for (const note of [L.t.paid.group.yourCountryPriceOnlyUrban, L.t.paid.group.yourCountryNoRateUrban]) {
        expect(note.match(re), `${L.code}: ${note}`).toHaveLength(1);
      }
    }
  });

  it("writes a period as a person would, for every kind of period", () => {
    const EN = pageLang("en");
    const periods = ["2025", "2026-Q3", "2026-Q1/2026-Q3", "2026-04"];
    expect(periods.map((p) => EN.t.passport.secondPeriod(EN.f.named(p)))).toEqual(["2025", "the year to Sep 2026", "Jan–Sep 2026", "April 2026"].map((p) => joined(`The second pay count covers ${p}.`)));
    expect(EN.t.myPay.compare(EN.f.named("2026-Q3"))).toBe("Compare the year to Sep 2026\u00a0with");
    expect(EN.t.period.baseIs("Japan", EN.f.named("2019-Q2"))).toContain("“2019” means the year to Jun 2019.");
    expect(EN.t.period.baseIs("Japan", EN.f.named("2019-04"))).toContain("“2019” means April 2019.");
    expect(EN.t.setup.own("1,000", 2019, EN.f.named("2025-Q2"))).toContain("which covers the year to Jun 2025.");
    // Four quarters are a thing with its own article in every language; a sentence never puts the bare label after its verb.
    const article: Record<string, RegExp> = { en: /^the /, de: /^das /, es: /^el /, fr: /^les /, it: /^l’/, hi: /तक का साल$/ };
    for (const L of ALL) {
      const named = L.f.named("2026-Q3");
      expect(named, L.code).toMatch(article[L.code]);
      for (const said of [L.t.passport.secondPeriod(named), L.t.setup.own("1", 2019, named)]) expect(said, L.code).toContain(named);
      // A figure in a sentence takes its preposition: "61 in the year to Sep 2026".
      const when = L.f.when("2026-Q3");
      expect(L.t.job.bar("X", "54", "61", when), L.code).toContain(L.code === "hi" ? `${when} 61` : `61 ${when}`);
    }
    expect(pageLang("de").t.myPay.compare(pageLang("de").f.named("2026-Q3"))).toBe("Das Jahr bis Sep 2026 vergleichen\u00a0mit");
  });
});

describe("Can I buy?", () => {
  it("names a country without city prices with its article", () => {
    for (const L of ALL) {
      for (const { iso3 } of paid.countries) {
        const line = L.t.buy.noCity(country(L, iso3), "X");
        // German lists the name after a colon; its form there is the same.
        expect(line, `${L.code} ${iso3}`).toContain(country(L, iso3).object);
      }
    }
    expect(pageLang("en").t.buy.noCity(country(pageLang("en"), "NLD"), "X")).toContain("for the Netherlands");
  });

  it("switches India from pending NHB notice to live city prices when coverage becomes live, with zero code edits", () => {
    for (const L of ALL) {
      const pass = passport(L, job, paid, checks, rated);
      const sent = unpackPaid(packPaid({ data: paid, home: rawHome, checks, about, passport: pass }, sayPaid(L)));
      const pendingHtml = page.draw(L, "CanIBuy", { home: sent.home, countries: sent.data.countries, about, passport: pass }, "IND");
      expect(inside(pendingHtml, "data-soon"), `${L.code} pending pill`).toBe(L.t.flip.pills.pendingSource(L.t.publishers.nhb_residex));

      const liveHome = {
        ...sent.home,
        countries: sent.home.countries.map((c) =>
          c.iso3 !== "IND"
            ? c
            : {
                ...c,
                coverage: { state: "live" as const },
                cities: c.cities.map((x) => ({ ...x, value: 11_500, source_id: "nhb_residex", period_label: "2025" })),
              },
        ),
      };
      const liveHtml = page.draw(L, "CanIBuy", { home: liveHome, countries: sent.data.countries, about, passport: pass }, "IND");
      expect(liveHtml, `${L.code} live removes pending pill`).not.toContain("data-soon");
      expect(liveHtml, `${L.code} live updates priced count to 5`).toContain(L.t.buy.cityCoverage(L.f.num(5), L.f.num(sent.data.countries.length)));
      expect(L.pages.paidNotes.canIBuy(true).text, `${L.code} pending note`).not.toBe(L.pages.paidNotes.canIBuy(false).text);
    }
  });

  it("keeps rollout and coverage lines within 12 words in every language and backs every stopped pill in Details", () => {
    const countWords = (s: string) => s.replace(/[·→():]/g, " ").trim().split(/\s+/).filter(Boolean).length;
    const homeIsos = new Set(rawHome.countries.map((c) => c.iso3));
    const unpricedIsos = paid.countries.map((c) => c.iso3).filter((iso) => !homeIsos.has(iso));
    for (const L of ALL) {
      const total = L.f.num(paid.countries.length);
      const seeAll = L.t.buy.seeHomePrices(total);
      const bengaluru = (L.t.cities as Record<string, string>).Bengaluru ?? "Bengaluru";
      const berlin = (L.t.cities as Record<string, string>).Berlin ?? "Berlin";
      expect(countWords(L.t.buy.pendingPrices("NHB", bengaluru)), `${L.code} pendingPrices`).toBeLessThanOrEqual(12);
      expect(countWords(`${L.t.buy.cityCoverage(L.f.num(4), total)} · ${seeAll}`), `${L.code} cityCoverage`).toBeLessThanOrEqual(12);
      for (const iso3 of unpricedIsos) {
        const line = `${L.t.buy.noCity(country(L, iso3), berlin)} · ${seeAll}`;
        expect(countWords(line), `${L.code} noCity ${iso3}: ${line}`).toBeLessThanOrEqual(12);
      }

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

  it("prints every count of a million or more with two decimals", () => {
    for (const L of ALL) {
      // Hindi counts in lakh and crore: "73.1 लाख".
      for (const n of [1_000_000, 1_700_000, 6_000_000, 7_310_000]) expect(heads(L, n), L.code).toMatch(L.f.lakhs ? /^\d+(\.\d{1,2})? (लाख|करोड़)$/ : /^\d+[.,]\d{2}(?!\d)/);
    }
  });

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
