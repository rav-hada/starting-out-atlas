// The components themselves, drawn for every country and language: the printed figures, and no broken text anywhere.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { currency } from "../../../src/lib/step3";

import { pageLang, sayPaid } from "../../../src/i18n/server";
import { loadHome, loadPriceChecks, loadStep } from "../../../src/lib/data";
import { passport } from "../../../src/lib/passport";
import { packPaid, unpackPaid } from "../../../src/lib/slim";

import { LANGS } from "./charts";
import { HOME, answer, typicalPrice } from "./home-oracle";
import { ISOS, M, RAW, at, half, periodOf, tab, pairRise } from "./oracle";
import { drawer, inside, texts } from "./render";
import { brokenText } from "./strings";

let page: Awaited<ReturnType<typeof drawer>>;
beforeAll(async () => { page = await drawer(); }, 30_000);
afterAll(() => page.close());

const digits = (s: string | null) => (s ?? "").replace(/\D/g, "");
const paid = loadStep("getting-paid");
const jobData = loadStep("getting-a-job");
const rawHome = loadHome();
const rawChecks = loadPriceChecks();
const about = { built: "2026-12-01", notes: [], credits: [] };

describe.each(LANGS)("drawn in %s", (code) => {
  const L = pageLang(code);
  const bundle = unpackPaid(packPaid({ data: paid, home: rawHome, checks: rawChecks, about, passport: passport(L, jobData, paid, rawChecks) }, sayPaid(L)));
  /** A box label with the currency in brackets and no period: a sign without a figure, as meant. */
  const labels = new Set(paid.countries.map((c) => L.t.myPay.fieldNow(currency(L, c.iso3))));
  const clean = (html: string, where: string) => expect(texts(html).filter((t) => !labels.has(t) && brokenText(code, t)), where).toEqual([]);

  it("Can I buy? prints our own sums in every city", () => {
    const { home, data, passport: card } = bundle;
    for (const c of HOME) {
      for (const city of c.cities.slice(0, 4)) {
        const price = c.iso3 === "IND" ? 25_000_000 : typicalPrice(city);
        const [pay, savings, debts] = [c.iso3 === "IND" ? 200_000 : 6_000, half(price * 0.3), 100];
        const html = page.draw(L, "CanIBuy", { home, countries: data.countries, about, passport: card }, c.iso3, {
          "buy-typed": { [c.iso3]: { city: city.name, price: String(price), pay: String(pay), savings: String(savings), debts: String(debts) } },
        });
        const a = answer(c, { city, price, pay, second: 0, debts, savings });
        const where = `${c.iso3} ${city.name}`;
        clean(html, where);
        const big = (id: string) => digits(inside(inside2(html, `data-answer="${id}"`), "data-big"));
        const shown = a.loan === 0 ? null : half(c.iso3 === "CHE" ? a.payment : a.counted);
        if (shown !== null) expect(big("pay"), where).toBe(String(shown));
        expect(big("cash"), where).toBe(String(half(a.short || (a.loan === 0 ? price + a.costs : a.need))));
        expect(big("left"), where).toBe(String(Math.abs(a.left)));
      }
      // An empty page for this country, as it first arrives.
      clean(page.draw(L, "CanIBuy", { home, countries: data.countries, about, passport: card }, c.iso3), c.iso3);
    }
  });

  it("Inflation prints each year's cost for each country", () => {
    const { data, checks } = bundle;
    for (const iso of ISOS) {
      for (const view of ["costs", "countries"]) {
        const html = page.draw(L, "Inflation", { data, checks, view, setView: () => {}, about }, iso);
        clean(html, iso);
        if (view !== "costs") continue;
        const costs = [...html.matchAll(/data-cost="[^"]*"/g)].map((m) => digits(inside(html.slice(html.lastIndexOf("<", m.index)), "data-cost")!.split(" ")[0]));
        const cpi = (y: number) => at(RAW.paid, M.cpi, iso, y)!;
        expect(costs, iso).toEqual(RAW.paid.comparison.find((s: any) => s.measure === M.cpi && s.country === iso).points.filter((p: any) => p.year >= 2019).map((p: any) => String(half((1000 * cpi(p.year)) / cpi(2019)))));
      }
    }
  });

  it("My pay prints what was needed, and no broken text", () => {
    const { data, checks } = bundle;
    for (const iso of ISOS) {
      clean(page.draw(L, "MyPay", { data, checks, about }, iso), iso);
      const html = page.draw(L, "MyPay", { data, checks, about }, iso, { "pay-typed": { [iso]: { then: "2000", now: "2500" } } });
      clean(html, iso);
      // Typed pay is judged over the pay period, like the example, and the sentence names it.
      const period = periodOf(iso);
      const needed = half(2000 * (1 + pairRise(M.cpi, iso, 2019, period)!.cost / 100));
      const line = inside(html, "data-needed")!;
      expect(digits(line).includes(String(needed)) && digits(line).includes("2500") && [L.f.through(period), L.f.when(period)].some((said) => line.includes(said)), `${iso}: ${line}, needed ${needed} in ${period}`).toBe(true);
    }
  });

  it("the Flip Card prints the chart's figure, no future year and no broken text for each country", () => {
    const { data, checks, home } = bundle;
    const rated = home.countries.map((c) => c.iso3);
    const later = Math.max(...RAW.paid.comparison.flatMap((s: any) => s.points.map((p: any) => p.year)));
    for (const iso of ISOS) {
      for (const lead of ["pay", "rent", "buy", "job"] as const) {
        const html = page.drawFlip(L, lead, { job: jobData, paid: data, checks, about, rated }, iso);
        clean(html, `${iso} ${lead}`);
        if (lead === "job") continue;
        for (const t of texts(html)) for (const y of t.match(/\b20\d\d\b/g) ?? []) expect(+y, `${iso} ${lead}: ${t}`).toBeLessThanOrEqual(later);
        const rows = Object.values(tab(lead).groups).flat().filter((r) => r.iso === iso && r.pay !== null);
        if (!rows.length) expect(html).toContain("data-no-figure");
        else if (rows[0].result) expect(digits(inside(html, "data-flip-hero")), `${iso} ${lead}`).toContain(String(rows[0].result));
      }
    }
  });
});

/** The whole element carrying the attribute, so that a second look can be taken inside it. */
function inside2(html: string, attribute: string): string {
  const open = html.lastIndexOf("<", html.indexOf(attribute));
  const next = html.indexOf('data-answer="', html.indexOf(attribute) + attribute.length);
  return html.slice(open, next < 0 ? undefined : next);
}
