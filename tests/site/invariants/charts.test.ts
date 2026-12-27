// Pay, Renting, Buying, the country card and what the charts are sent, against sums done again from the raw files.
import { describe, expect, it } from "vitest";

import { pageLang } from "../../../src/i18n/server";
import { loadHome, loadPriceChecks, loadStep, type StepFile } from "../../../src/lib/data";
import { passport } from "../../../src/lib/passport";
import { packPaid, unpackPaid } from "../../../src/lib/slim";
import * as step3 from "../../../src/lib/step3";

import { RAW_CHECKS, RAW_PAID, chartFaults, identities } from "./charts";
import { ISOS, M, RAW, at, half, nameOfPoint, periodOf, rose, tab, unlinked, value, yearOf, type Tab, RATIO_OF, pairRise, RATED } from "./oracle";
import { EN } from "../../en";
import { broken } from "./strings";

const paid = loadStep("getting-paid");
const job = loadStep("getting-a-job");
const checks = loadPriceChecks();
const TABS: Tab[] = ["pay", "rent", "buy"];
const digits = (s: string | null | undefined) => (s ?? "").replace(/\D/g, "");
const sentEn = unpackPaid(packPaid({ data: paid, home: loadHome(), checks, about: { built: "", notes: [], credits: [] }, passport: passport(EN, job, paid, checks) }));

describe("comparability", () => {
  it("derives payments from price and rate, and stops at a break", () => expect(identities(paid)).toEqual([]));

  // The checks are only worth something if a damaged input fails them.
  const faults = (change: (data: StepFile) => void) => {
    const data = structuredClone(RAW_PAID);
    change(data);
    try {
      return [...identities(data), ...TABS.flatMap((id) => chartFaults("en", id, data, RAW_CHECKS))];
    } catch (e) {
      return [String(e)];
    }
  };
  it("fail on India's 2025 pay added across the break", () => {
    expect(faults((d) => { for (const s of d.comparison.filter((x) => x.country === "IND" && /pay|squeeze/.test(x.measure))) s.points.push({ year: 2025, value: s.points.at(-1)!.value * 1.05 }); }).length).toBeGreaterThan(0);
  });
  it("fail on one pay index half as high again", () => {
    expect(faults((d) => { for (const p of d.comparison.find((s) => s.measure === M.pay && s.country === "USA")!.points) if (p.year > 2019) p.value *= 1.5; }).length).toBeGreaterThan(0);
  });
});

describe.each(TABS)("the %s chart", (id) => {
  it("with no country chosen", () => expect(chartFaults("en", id, paid, checks)).toEqual([]));
  it("with each country chosen", () => {
    for (const iso of ISOS) expect(chartFaults("en", id, paid, checks, iso)).toEqual([]);
  });
  it("from what the page is sent", () => {
    expect(chartFaults("en", id, sentEn.data, sentEn.checks)).toEqual([]);
  });
});

describe("a row adds up, from the two parts its ratio divides", () => {
  it.each(TABS)("%s: printed pay less printed cost, or the share of pay", (id) => {
    const measure = { pay: M.real, rent: M.rentSqueeze, buy: M.paymentSqueeze }[id];
    const chart = step3.changeChart(EN, paid, id, checks, undefined, RATED);
    let seen = 0;
    for (const r of chart.groups.flatMap((g) => g.rows)) {
      if (r.second || r.cost === null) continue;
      const point = RAW.paid.comparison.find((s: any) => s.measure === measure && s.country === r.iso)?.points.find((p: any) => nameOfPoint(p) === r.through);
      if (!point) continue;
      seen++;
      expect([r.pay, r.cost], r.iso).toEqual([half(10 * point.pay_index), half((id === "pay" ? 10 : 3) * point.cost_index)]);
      if (id === "pay") expect(Number(r.result.replace(/\D/g, "")), r.iso).toBe(Math.abs(r.pay! - r.cost));
      else expect(r.result, r.iso).toBe(`${half((30 * point.cost_index) / point.pay_index)}%`);
    }
    expect(seen).toBeGreaterThan(10);
  });
});

describe("Inflation and My pay", () => {
  const [code, L] = ["en" as const, pageLang("en")];
  it("prices every year from every year", () => {
    for (const iso of ISOS) {
      const points: { year: number; value: number; through?: string }[] = RAW.paid.comparison.find((s: any) => s.measure === M.cpi && s.country === iso).points;
      const years = points.map((p) => p.year).filter((y) => y >= 2019);
      expect(step3.priceYears(paid, iso)).toEqual(years);
      const cpi = (y: number) => at(RAW.paid, M.cpi, iso, y)!;
      const whole = (y: number) => nameOfPoint(points.find((p) => p.year === y)!) === String(y);
      for (const from of years.slice(0, -1)) {
        const steps = step3.priceSteps(EN, paid, iso, from, years.at(-1)!);
        steps.forEach((s, i) => {
          expect([s.year, s.cost, s.more], `${iso} ${from}`).toEqual([from + i, half((1000 * cpi(s.year)) / cpi(from)), half((1000 * cpi(s.year)) / cpi(from)) - 1000]);
          expect(s.through).toBe(nameOfPoint(points.find((p) => p.year === s.year)!));
          // Four quarters that overlap the year before are not a year's rise.
          if (i) expect(s.rise, `${iso} ${s.year}`).toBe(whole(s.year) && whole(s.year - 1) ? half(1000 * (cpi(s.year) / cpi(s.year - 1) - 1)) / 10 : null);
          // Within 1% of the first year, exactly 1% included, is about the same.
          expect(s.tone).toBe(s.more > 10 ? "worse" : s.more < -10 ? "better" : "same");
          expect(broken(code, step3.signed(L, s.rise ?? 0))).toEqual([]);
        });
        const yearly = steps.filter((s) => whole(s.year));
        if (yearly.length > 1 && whole(from)) {
          const grown = yearly.slice(1).reduce((v, s) => v * (1 + s.rise! / 100), 1);
          expect(Math.abs(100 * (grown - 1) - step3.inflation(paid, iso, yearly.at(-1)!.year, from)!), `${iso} ${from}`).toBeLessThan(0.5);
        }
      }
    }
  });
  it("works out the raise, what was needed, and the three rises over one period", () => {
    for (const iso of ISOS) {
      for (let from = 2019; from < yearOf(iso); from++) {
        const period = periodOf(iso);
        const where = `${iso} ${from}`;
        const living = pairRise(M.cpi, iso, from, period)!;
        const [pay, cpi] = [100 + living.pay, 100 + living.cost];
        expect(step3.averagePay(paid, iso, from, 1234), where).toBe(half(1234 * (pay / 100)));
        const needed = half(1234 * (cpi / 100));
        expect(step3.keptUp(paid, iso, from, 1234, 1500), where).toEqual({ needed, gap: 1500 - needed, raise: half(100 * (1500 / 1234 - 1)) });
        const rows = step3.rises(L, paid, checks, iso, from, living.pay);
        // Homes are the loan payment, as on Buying; the price where there is none.
        const homes = pairRise(M.payment, iso, from, periodOf(iso, "buy")) ? M.payment : M.house;
        for (const [i, m] of [M.cpi, M.rent, homes].entries()) {
          // From the ratio that sets it against pay, to its newest window where it has none of this one.
          const ratios = RAW.paid.comparison.find((s: any) => s.measure === RATIO_OF[m] && s.country === iso);
          const mine = !ratios || ratios.points.some((p: any) => nameOfPoint(p) === period) ? period : nameOfPoint(ratios.points.at(-1));
          const pair = pairRise(m, iso, from, mine);
          const want = pair ? { exact: pair.cost, period: mine } : rose(m, iso, from);
          // Figures that end in the compare year or before it are not set against it.
          const stale = !!want && Number(want.period.slice(0, 4)) <= from;
          expect([rows[i].rise, rows[i].through], `${where} ${m}`).toEqual([want && !stale ? half(want.exact) : null, want?.period ?? period]);
        }
        // From another year there is one count of pay, so the pay rule alone; from 2019 the two counts decide.
        if (from > 2019) expect(rows[0].tone, where).toBe(Math.abs((100 * pay) / cpi - 100) <= 1 ? "same" : cpi > pay ? "worse" : "better");
        expect(broken(code, rows)).toEqual([]);
      }
      const check = RAW.checks.countries.find((c: any) => c.iso3 === iso).pay_check;
      const costs = value(RAW.paid, M.cpi, iso, nameOfPoint({ year: 0, ...check }));
      const second = check.from_year === "2019" && costs !== null ? (100 * costs * check.real_pay_index) / (100 * at(RAW.paid, M.cpi, iso, 2019)!) - 100 : null;
      const got = step3.secondRaise(paid, checks, iso);
      if (second === null) expect(got, iso).toBeNull();
      else expect(got!.raise, iso).toBeCloseTo(second, 9);
      const rows = (tab("pay").groups.broke ?? []).concat(...Object.values(tab("pay").groups)).filter((r) => r.iso === iso && r.second);
      expect(step3.secondAnswer(L, paid, checks, iso, 2000) === null, iso).toBe(!rows.length);
    }
  });
});

/** Ages in the file the handoff passport takes its job figure from. */
const jobless = (iso: string, year: number) => at(RAW.job, "jobless_per_1000", iso, year);

describe("handoff passport and survey breaks", () => {
  it("carries every country once with matching values, periods and no broken text", () => {
    for (const code of ["en" as const]) {
      const card = passport(pageLang(code), job, paid, checks);
      expect(card.countries.map((c) => c.iso), code).toEqual(ISOS);
      expect(broken(code, card), code).toEqual([]);
      for (const c of card.countries) {
        if (c.job) expect([digits(c.job.value), digits(c.job.was)], `${code} ${c.iso} job`).toEqual([String(Math.round(jobless(c.iso, c.job.year)!)), String(Math.round(jobless(c.iso, 2019)!))]);
      }
    }
    const card = passport(EN, job, paid, checks);
    for (const id of TABS) {
      const want = tab(id);
      for (const c of card.countries) {
        const rows = Object.values(want.groups).flat().filter((r) => r.iso === c.iso && r.pay !== null);
        const got = c[id];
        expect(!!got, `${id} ${c.iso}`).toBe(rows.length > 0);
        if (!got) continue;
        expect([got.year, got.through], `${id} ${c.iso}`).toEqual([yearOf(c.iso, id), periodOf(c.iso, id)]);
        const [first, second] = rows;
        const say = (r: typeof first) => (r.result === null ? r.price!.toFixed(1).replace(".", "") : id === "pay" && r.result === 0 ? "" : String(r.result));
        const printed = !second || say(first) === say(second) ? say(first) : say(first) + say(second);
        expect(digits(got.value), `${id} ${c.iso} ${got.value}`).toBe(printed);
      }
    }
  });

  it("never sets the job figure against 2019 across an unlinked survey break", () => {
    const card = passport(EN, job, paid, checks);
    for (const [iso, year] of Object.entries(unlinked("ilo_unemployed"))) {
      const shown = card.countries.find((c) => c.iso === iso)!.job;
      if (shown) expect(shown.year, `${iso}: card shows ${shown.year} against 2019 (${shown.was} -> ${shown.value}), survey changed ${year}`).toBeLessThan(year);
    }
  });
});
