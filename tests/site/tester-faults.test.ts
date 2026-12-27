// What a fresh reader tripped over: the gap My pay prints is the printed pay less the printed cost, and typed pay equal to the example gives the example.
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { pageLang } from "../../src/i18n/server";
import { loadPriceChecks, loadStep } from "../../src/lib/data";
import { averagePay, money, payNeeded, payPeriod } from "../../src/lib/step3";
import { drawer } from "./invariants/render";

const paid = loadStep("getting-paid"), checks = loadPriceChecks();
const about = { built: "2026-12-01", notes: [], credits: [] };
const SSR_LANGS = (["en", "hi"] as const).map((code) => pageLang(code));
type Lang = (typeof SSR_LANGS)[number];
const ISOS = paid.countries.map((c) => c.iso3);

let page: Awaited<ReturnType<typeof drawer>>;
beforeAll(async () => { page = await drawer(["MyPay"]); }, 30_000);
afterAll(() => page.close());

const myPay = (L: Lang, iso: string, typed?: { then?: string; now?: string }) =>
  page.draw(L, "MyPay", { data: paid, checks, about }, iso, typed ? { "pay-typed": { [iso]: typed } } : {});
/** The amounts a line prints in bold, as numbers. */
const bold = (html: string) => [...html.replace(/<!--.*?-->/g, "").matchAll(/<(?:b|strong)\b[^>]*>([^<]*)</g)].map((m) => Number(m[1].replace(/\D/g, "")));
/** The answer a printed pay and a printed cost make. */
const answers = (L: Lang, iso: string, pay: number, cost: number) => {
  const sum = money(L, iso, Math.abs(pay - cost)), w = L.t.myPay;
  return pay === cost ? [w.exactly] : pay > cost ? [w.spare(sum), w.justAbout(sum, true)] : [w.missing(sum), w.justAbout(sum, false)];
};
const clean = (html: string) => html.replace(/<!--.*?-->/g, "").replace(/<[^>]*>/g, "").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").trim();

describe("My pay", () => {
  it("prints pay, cost and a gap that is one minus the other, for every answer in every country", () => {
    let two = 0;
    for (const L of SSR_LANGS) {
      for (const iso of ISOS) {
        for (const typed of [undefined, { then: "2000" }, { then: "2000", now: "2500" }]) {
          const html = myPay(L, iso, typed);
          const blocks = html.split("data-result-of=").slice(1);
          if (blocks.length) {
            two += 1;
            for (const block of blocks) {
              const big = clean(/<p[^>]*data-big[^>]*>(.*?)<\/p>/.exec(block)![1]);
              const small = /<p class="text-note[^>]*>(.*?)<\/p>/.exec(block)![1];
              const [pay, cost] = bold(small);
              // A count of other years has neither a pay nor a cost to set it against.
              if (pay === undefined) continue;
              expect(cost, `${L.code} ${iso}: ${clean(small)}`).toBeDefined();
              expect(answers(L, iso, pay, cost), `${L.code} ${iso}: ${clean(small)}`).toContain(big.replace(/^.*?: (?=\S)/, (m) => (answers(L, iso, pay, cost).includes(big) ? m : "")));
            }
            // The shared line states no cost of its own.
            expect(bold(/data-needed[^>]*>(.*?)<\/p>/.exec(html)![1]), `${L.code} ${iso}`).toEqual([]);
          } else {
            const [cost, pay] = bold(/data-needed[^>]*>(.*?)<\/p>/.exec(html)![1]);
            const big = clean(/<p[^>]*data-big[^>]*>(.*?)<\/p>/.exec(html)![1]);
            expect(answers(L, iso, pay, cost).some((a) => big === a || big === L.t.myPay.example(a)), `${L.code} ${iso}: ${big} beside ${pay} and ${cost}`).toBe(true);
          }
        }
      }
    }
    expect(two).toBeGreaterThan(20);
  });
});

/** "Your pay" as markup from the answer box down: answers, headline, every row with its colour, and the footer. */
const below = (html: string) => html.slice(html.indexOf('class="verdict"'));
const rowsOf = (html: string) => Object.fromEntries(html.split('data-increase="').slice(1).map((r) => [r.slice(0, r.indexOf('"')), clean("<" + r.slice(r.indexOf('"') + 1).split('<div role="listitem"')[0].split("<footer")[0].split("data-footer")[0])]));

describe("Typed pay and the example are one calculation", () => {
  const drawn = (L: Lang, iso: string, from: number, typed?: { then?: string; now?: string; slid?: string }) =>
    page.draw(L, "MyPay", { data: paid, checks, about }, iso, { "pay-from": from, ...(typed ? { "pay-typed": { [iso]: typed } } : {}) });
  const years = (L: Lang, iso: string) => (L.code === "en" ? [2019, 2021] : [2019]).filter((y) => y < Number(payPeriod(paid, iso).slice(0, 4)));

  it("typing the example's amounts, or a first pay and its own average raise, changes nothing below the boxes", () => {
    for (const L of SSR_LANGS) {
      for (const iso of ISOS) {
        for (const from of years(L, iso)) {
          const usual = (then: number) => String(averagePay(paid, iso, from, then));
          const where = `${L.code} ${iso} ${from}`;
          const example = below(drawn(L, iso, from));
          expect(below(drawn(L, iso, from, { then: "1000", now: usual(1000) })), where).toBe(example);
          expect(below(drawn(L, iso, from, { now: usual(1000), slid: "1" })), where).toBe(example);
          expect(below(drawn(L, iso, from, { then: "2000", now: usual(2000) })), where).toBe(below(drawn(L, iso, from, { then: "2000" })));
        }
      }
    }
  });

  it("one unit more or less gets one answer, against the same cost and the same rises", () => {
    for (const L of SSR_LANGS) {
      for (const iso of ISOS) {
        for (const from of years(L, iso)) {
          const usual = averagePay(paid, iso, from, 1000), cost = payNeeded(paid, iso, from, 1000);
          const example = drawn(L, iso, from);
          for (const by of [-1, 1]) {
            const html = drawn(L, iso, from, { then: "1000", now: String(usual + by) });
            const where = `${L.code} ${iso} ${from} ${by}`;
            expect(html, where).not.toContain("data-result-of=");
            expect(bold(/data-needed[^>]*>(.*?)<\/p>/.exec(html)![1]), where).toEqual([cost, usual + by]);
            const big = clean(/<p[^>]*data-big[^>]*>(.*?)<\/p>/.exec(html)![1]);
            expect(answers(L, iso, usual + by, cost), where).toContain(big);
            // Living costs, rent and homes rose what they rose; only the reader's pay is another.
            // (Only the note that two counts differ goes, with the second count.)
            for (const id of ["costs", "rent", "homes"]) expect(rowsOf(html)[id], `${where} ${id}`).toBe(rowsOf(example)[id].replace(L.t.myPay.splitNote, ""));
          }
        }
      }
    }
  });
});
