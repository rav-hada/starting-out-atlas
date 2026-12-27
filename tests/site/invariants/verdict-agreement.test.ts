// One country, one colour: the Pay, Renting and Buying rows, the country card and the My pay rows wear the same colour for the same pair.
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { LANGUAGES } from "../../../src/i18n/languages";
import { pageLang } from "../../../src/i18n/server";
import { loadHome, loadPriceChecks, loadStep, type PriceChecks } from "../../../src/lib/data";
import { buildBuyFlipModel, buildPayFlipModel, buildRentFlipModel } from "../../../src/lib/flipCard";
import { changeChart, costPeriod, payPeriod } from "../../../src/lib/step3";
import { verdictFor } from "../../../src/lib/verdict";

import { ISOS, M, RAW, at, half, newest, periodOf, sides, type Tab } from "./oracle";
import { drawer } from "./render";

type Tone = "better" | "worse" | "same";
const L = pageLang("en");
const paid = loadStep("getting-paid");
const checks = loadPriceChecks();
const about = { built: "2026-12-01", notes: [], credits: [] };
const TABS: Tab[] = ["pay", "rent", "buy"];
const ROW = { pay: "costs", rent: "rent", buy: "homes" } as const;

let page: Awaited<ReturnType<typeof drawer>>;
beforeAll(async () => { page = await drawer(["MyPay", "FlipCard"]); }, 30_000);
afterAll(() => page.close());

const RATED_HERE = loadHome().countries.map((c) => c.iso3);
const job = loadStep("getting-a-job");
const chart = (tab: Tab, tones: PriceChecks) => changeChart(L, paid, tab, tones).groups.flatMap((g) => g.rows);
const toneIn = (html: string, mark: string) => {
  const at_ = html.indexOf(mark);
  if (at_ < 0) return null;
  return /data-(?:card-)?tone="(\w+)"/.exec(html.slice(html.lastIndexOf("<", at_), html.indexOf(">", at_) + 1))![1] as Tone;
};
const myPay = (iso: string, tones: PriceChecks, typed?: { then: string; now?: string }) =>
  page.draw(L, "MyPay", { data: paid, checks: tones, about }, iso, typed ? { "pay-typed": { [iso]: typed } } : {});
const CARD = (iso: string, tab: Tab | "buyPrice", tones: PriceChecks) =>
  page.drawFlip(L, tab, { job, paid, checks: tones, about, rated: RATED_HERE }, iso);

/** The three places, each as it is drawn, for one country and chart. */
function places(iso: string, tab: Tab, tones: PriceChecks) {
  const rows = chart(tab, tones).filter((r) => r.iso === iso);
  if (!rows.length) return null;
  const status = verdictFor(paid, tones, iso, tab)!.status;
  return {
    status,
    rows,
    // One country, one colour: every row wears it, a second count included.
    row: new Set(rows.map((r) => r.tone)).size === 1 ? rows[0].tone : ("two colours" as const),
    card: toneIn(CARD(iso, tab, tones), "data-card-tone"),
    mine: toneIn(myPay(iso, tones), `data-increase="${ROW[tab]}"`),
  };
}

describe("one country, one colour", () => {
  it.each(TABS)("%s: row, card and My pay agree, for the example pay", (tab) => {
    const faults: string[] = [];
    for (const iso of ISOS) {
      const got = places(iso, tab, checks);
      if (got && (got.row !== got.card || got.row !== got.mine)) faults.push(`${iso}: row ${got.row}, card ${got.card}, My pay ${got.mine}`);
    }
    expect(faults).toEqual([]);
  });

  it("My pay's two answers are the Pay tab's two rows", () => {
    const faults: string[] = [];
    for (const iso of ISOS) {
      const answers = [...myPay(iso, checks).matchAll(/data-result-of="\w+" data-tone="(\w+)"/g)].map((m) => m[1]);
      const rows = chart("pay", checks).filter((r) => r.iso === iso).map((r) => r.tone);
      if (answers.length && String(answers) !== String(rows)) faults.push(`${iso}: My pay answers ${answers}, Pay rows ${rows}`);
    }
    expect(faults).toEqual([]);
  });

  /** A second official count of pay, made up for one country to give each status. */
  const withSecond = (iso: string, real: number): PriceChecks => ({ ...checks, countries: checks.countries.map((c) => (c.iso3 === iso ? { ...c, pay_check: { ...c.pay_check, from_year: "2019", real_pay_index: real } } : c)) });

  it("the three places still agree when a second count says the same, the other thing, or pay just kept up", () => {
    const iso = "DEU";
    const real = at(RAW.paid, M.real, iso, newest(RAW.paid, iso, "pay")!.year)!;
    for (const second of [real, real > 100 ? 80 : 130, 100]) {
      const made = withSecond(iso, second);
      for (const tab of TABS) {
        const got = places(iso, tab, made)!;
        expect([got.row, got.card, got.mine], `${tab} with a second count of ${second}`).toEqual([got.row, got.row, got.row]);
      }
    }
  });

  it("grey means no direction: no arrow beside a neutral row or Flip Card, in every language", () => {
    const faults: string[] = [];
    for (const lang of LANGUAGES) {
      const l = pageLang(lang.code);
      const flat: (string | null)[] = [null, l.t.common.noChange, l.t.common.aboutSame];
      for (const tab of TABS) for (const r of changeChart(l, paid, tab, checks, undefined, RATED_HERE).groups.flatMap((g) => g.rows)) {
        if (r.tone === "same" && !flat.includes(r.change)) faults.push(`${lang.code} ${tab} ${r.iso} row: ${r.change}`);
      }
      for (const iso of ISOS) {
        const models = [
          buildPayFlipModel(l, paid, checks, about, iso, "pay").model,
          buildRentFlipModel(l, paid, checks, about, iso).model,
          buildBuyFlipModel(l, paid, checks, about, iso, RATED_HERE, "loan", "buying").model,
        ];
        for (const m of models) if (m.tone === "same" && m.heroValue !== null && m.deltaPill && /[↑↓]/.test(m.deltaPill)) faults.push(`${lang.code} ${m.id} flip: ${m.deltaPill}`);
      }
    }
    expect(faults).toEqual([]);
  });

  it("typed pay equal to the example's amounts gives the example's colours, over the same period and with one count", () => {
    const faults: string[] = [];
    for (const iso of ISOS) {
      // The same period: pay and living costs both end there. With two official counts the typed pay is one more count.
      if (payPeriod(paid, iso) !== costPeriod(paid, iso) || chart("pay", checks).filter((r) => r.iso === iso).length > 1) continue;
      const now = half((1000 * sides(RAW.paid, M.cpi, iso, payPeriod(paid, iso))!.pay) / 100);
      const [example, typed] = [myPay(iso, checks), myPay(iso, checks, { then: "1,000", now: L.f.num(now) })];
      for (const tab of TABS) {
        const [a, b] = [example, typed].map((html) => toneIn(html, `data-increase="${ROW[tab]}"`));
        // Homes and rent may end at another period than the typed pay, and a level country has a second count weighed in.
        if (verdictFor(paid, checks, iso, tab)?.status !== "clear" || periodOf(iso, tab) !== payPeriod(paid, iso)) continue;
        if (a !== b) faults.push(`${iso} ${tab}: example ${a}, typed ${b}`);
      }
      if (toneIn(typed, "data-verdict") !== toneIn(typed, 'data-increase="costs"')) faults.push(`${iso}: the card and its costs bar differ`);
    }
    expect(faults).toEqual([]);
  });
});
