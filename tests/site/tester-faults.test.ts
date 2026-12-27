// What a fresh reader tripped over, each held in every language. What only shows once drawn is read in the browser.
import { verdictFor } from "../../src/lib/verdict";
import { round } from "../../src/i18n/format";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { LANGUAGES } from "../../src/i18n/languages";
import { pageLang } from "../../src/i18n/server";
import { loadHome, loadPriceChecks, loadStep } from "../../src/lib/data";
import { setup } from "../../src/lib/example";
import { averagePay, changeChart, costPeriod, money, payNeeded, payPeriod, payRaise, percent, rises, secondRaise } from "../../src/lib/step3";
import { drawer } from "./invariants/render";

const paid = loadStep("getting-paid"), checks = loadPriceChecks(), rated = loadHome().countries.map((c) => c.iso3);
const about = { built: "2026-12-01", notes: [], credits: [] };
const ALL = LANGUAGES.map((l) => pageLang(l.code));
const SSR_LANGS = (["en", "de", "hi"] as const).map((code) => pageLang(code));
type Lang = (typeof ALL)[number];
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

  it("never leaves one word of a label alone on a line", () => {
    for (const L of ALL) {
      expect(L.t.myPay.compare("x")).toMatch(/\u00a0\S+$/);
      for (const label of [L.t.myPay.field("2024", "€"), L.t.myPay.fieldNow("€")]) expect(label, L.code).toMatch(/\u00a0\(€\)$/);
    }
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

  it("names one period everywhere, and says \"now\" only where pay runs as far as living costs", () => {
    let older = 0;
    for (const L of SSR_LANGS) {
      const { myPay: w } = L.t;
      for (const iso of ISOS) {
        const period = payPeriod(paid, iso), behind = period !== costPeriod(paid, iso);
        older += behind ? 1 : 0;
        for (const typed of [undefined, { then: "2000", now: "2500" }]) {
          const html = drawn(L, iso, 2019, typed), where = `${L.code} ${iso}`;
          const label = clean(/data-field="now"[^>]*>(.*?)<span class="@container/.exec(html)![1]);
          const sign = /\((.*?)\)/.exec(label)![1];
          expect(label, where).toBe(behind ? w.field(L.f.when(period), sign) : w.fieldNow(sign));
          const text = html.replace(/<!--.*?-->/g, "").replace(/&#x27;/g, "'");
          for (const said of [w.compare(L.f.named(period)), w.slide(L.f.when(period)), setup(L).own(2019, L.f.named(period))]) expect(text, where).toContain(said);
          // Only a second official count may run to another period, and typed pay has none.
          if (behind && typed) expect(text, where).not.toContain(L.f.through(costPeriod(paid, iso)));
        }
      }
    }
    expect(older).toBeGreaterThan(20);
  });
});

describe("Amounts and tiles", () => {
  /** "a month", the loan as a payment, share of pay and looking for work, as each language says them. */
  const WORDS = {
    en: { month: /per month/, payment: /payment/i, pay: /of (?:monthly )?pay/, work: /for work/ },
    de: { month: /pro Monat/, payment: /Rate/, pay: /Gehalt/, work: /Arbeit|Jobsuche/ },
    es: { month: /al mes/, payment: /Cuota/, pay: /sueldo/, work: /empleo/ },
    fr: { month: /par mois/, payment: /Mensualité/, pay: /salaire/, work: /emploi/ },
    it: { month: /al mese/, payment: /Rata/, pay: /stipendio/, work: /lavoro/ },
    hi: { month: /हर महीने/, payment: /किस्त/, pay: /वेतन/, work: /काम/ },
  } as const;

  it("says under each heading that amounts are a month, and names the loan figure a payment", () => {
    for (const L of ALL) {
      const want = WORDS[L.code as keyof typeof WORDS];
      expect(L.t.setup.ownMoney, L.code).toMatch(want.month);
      for (const line of [setup(L).pay(), setup(L).rent(), setup(L).buy()]) expect(line.endsWith(L.t.setup.ownMoney), line).toBe(true);
      expect(L.t.paid.buy.costShort).toMatch(want.payment);
    }
  });

  it("says share of pay on the home card and looking for work on the job card", () => {
    for (const L of ALL) {
      const want = WORDS[L.code as keyof typeof WORDS], { subtitles } = L.t.flip;
      for (const line of [subtitles.rent("25–34"), subtitles.buyLoan("25–34")]) expect(line, L.code).toMatch(want.pay);
      expect(subtitles.jobless_per_1000("15–24"), L.code).toMatch(want.work);
    }
  });
});

describe("Each printed answer can be checked against what is printed", () => {
  /** The whole percent in a line that may say "up 34%", "+ 34 %" or "su del 34%"; a fall is below 0. */
  const percentIn = (text: string, fall: string) => (text.includes(fall) ? -1 : 1) * Number(/(\d+)\s?%/.exec(text)![1]);
  it("pairs each pay rise with its own living costs, in the heading and the chart, for every country and language", () => {
    let apart = 0;
    for (const L of SSR_LANGS) {
      // The word for a fall, which Hindi puts after the figure.
      const fall = L.t.myPay.fell("9").replace("9", "").trim().split(" ")[0];
      for (const { iso3: iso } of paid.countries) {
        const html = page.draw(L, "MyPay", { data: paid, checks, about }, iso, { "pay-from": 2019, "pay-typed": {} });
        const heading = clean(/<h2[^>]*>(.*?)<\/h2>/s.exec(html)![1]);
        // A space for each tag: where the figure leads, "2025" and "6%" would run together.
        const row = (id: string) => clean(new RegExp(`data-increase="${id}"[^>]*>(.*?)(?=data-increase="|</section>)`, "s").exec(html)![1].replace(/<[^>]*>/g, " "));
        const value = (id: string) => percentIn(row(id), fall);
        const second = secondRaise(paid, checks, iso);
        if (!html.includes('data-increase="second"')) continue;
        const own = /data-result-of="ours" data-tone="(\w+)"/.exec(html)![1], theirs = /data-result-of="other" data-tone="(\w+)"/.exec(html)![1];
        const costs = value("costs");
        const then = html.includes("data-costs-then");
        const theirCosts = then ? round(second!.costs) : costs;
        // Named apart exactly where the second count's own costs print differently.
        expect(then, `${L.code} ${iso}`).toBe(Math.round(second!.costs) !== costs);
        if (then) {
          apart++;
          expect(clean(/data-costs-then="true">(.*?)<\/span>/.exec(html)![1]), `${L.code} ${iso}`).toBe(L.t.myPay.costsThen((theirCosts < 0 ? L.t.myPay.fell : L.t.myPay.up)(percent(L, theirCosts))));
        }
        for (const [tone, pay, cost] of [[own, value("own"), costs], [theirs, value("second"), theirCosts]] as const) {
          for (const n of [pay, cost]) expect(heading, `${L.code} ${iso}: ${n} in "${heading}"`).toContain(String(Math.abs(n)));
          if (tone === "better") expect(pay, `${L.code} ${iso}`).toBeGreaterThanOrEqual(cost);
          if (tone === "worse") expect(pay, `${L.code} ${iso}`).toBeLessThanOrEqual(cost);
          // Grey is also the answer where the two counts differ, whatever each one says.
          if (tone === "same" && verdictFor(paid, checks, iso, "pay")!.status !== "split") expect(Math.abs(pay - cost), `${L.code} ${iso}`).toBeLessThanOrEqual(2);
        }
      }
    }
    expect(apart).toBeGreaterThanOrEqual(3 * SSR_LANGS.length);
  });
});

describe("A bar that ends in the compare year", () => {
  it("says there is no newer figure, with no bar and no colour, in every country, year and language", () => {
    let stale = 0;
    for (const L of SSR_LANGS) for (const { iso3: iso } of paid.countries) {
      const last = Number(payPeriod(paid, iso).slice(0, 4)) - 1;
      for (let from = 2019; from <= last; from++) {
        const things = rises(L, paid, checks, iso, from, payRaise(paid, iso, from));
        const hasStale = things.some((x) => Number(x.through.slice(0, 4)) <= from);
        for (const x of things) {
          if (Number(x.through.slice(0, 4)) <= from) {
            stale++;
            expect([x.rise, x.tone, x.split, x.level], `${L.code} ${iso} ${from} ${x.id}`).toEqual([null, "same", false, false]);
          }
        }
        if (!hasStale && from !== 2019) continue;
        const html = page.draw(L, "MyPay", { data: paid, checks, about }, iso, { "pay-from": from, "pay-typed": {} });
        for (const x of things) {
          const where = `${L.code} ${iso} ${from} ${x.id}`;
          const row = clean(new RegExp(`data-increase="${x.id}"[^>]*>(.*?)(?=data-increase="|</section>)`, "s").exec(html)![0]);
          if (Number(x.through.slice(0, 4)) <= from) {
            expect(row, where).toContain(L.t.myPay.noNewer(Number(x.through.slice(0, 4))));
            expect(row, where).not.toContain("%");
          } else expect(row, where).not.toContain(L.t.myPay.noNewer(Number(x.through.slice(0, 4))));
        }
      }
    }
    expect(stale).toBeGreaterThan(0);
  });
});

describe("A range is never parted at its dash", () => {
  it("joins every range a language prints: ages, survey years, months", () => {
    const bare = /(?<=[^\s\u2060])–(?=[^\s\u2060])/;
    for (const L of ALL) {
      for (const text of [L.f.through("2026-Q1/2026-Q3"), L.t.paid.short.young, L.t.flip.subtitles.jobless_per_1000("15–24"), L.t.job.bothAges("15–34")]) {
        expect(text, L.code).toContain("\u2060–\u2060");
        expect(text, L.code).not.toMatch(bare);
      }
      if (SSR_LANGS.some((s) => s.code === L.code)) for (const { iso3: iso } of paid.countries) {
        const html = page.draw(L, "MyPay", { data: paid, checks, about }, iso, { "pay-from": 2019, "pay-typed": {} });
        expect(clean(html).match(new RegExp(`.{0,20}${bare.source}.{0,20}`)), `${L.code} ${iso}`).toBeNull();
      }
    }
  });
});

describe("Headings with two counts of countries", () => {
  it("part them with a comma or semicolon, whichever country is chosen", () => {
    for (const L of ALL) for (const id of ["pay", "rent"] as const) for (const iso of [undefined, "DEU", "CHN", "IND"]) {
      const { heading } = changeChart(L, paid, id, checks, iso, rated);
      expect(heading, `${L.code} ${id} ${iso ?? "none"}`).toMatch(/[,;] /);
    }
  });
});
