/** The checks on the Pay, Renting and Buying charts, as lists of faults, so that a damaged input can be shown to raise some. */
import { pageLang } from "../../../src/i18n/server";
import type { LangCode } from "../../../src/i18n/languages";
import type { PriceChecks, StepFile } from "../../../src/lib/data";
import { changeChart } from "../../../src/lib/step3";

import { CITY_HOMES, CITY_RENT, ISOS, M, PAY_BREAKS, RAW, ageOf, annuity, at, counted, lastYearIn, nameOfPoint, tab, type Tab, RATED } from "./oracle";
import { broken } from "./strings";

export const LANGS: LangCode[] = ["en", "de", "hi"];
const digits = (s: string | null | undefined) => (s ?? "").replace(/\D/g, "");
const numbers = (s: string) => (s.match(/\d+/g) ?? []).map(Number).sort((a, b) => a - b);

/** The file's own payment figures, redone from its loan-rate and home-price rows; and nothing past a survey break. */
export function identities(data: StepFile): string[] {
  const out: string[] = [];
  for (const iso of ISOS) {
    const get = (m: string, y: number) => at(data, m, iso, y);
    /** The sums hold where all their parts cover one period. */
    const period = (m: string, y: number) => {
      const p = data.comparison.find((s) => s.measure === m && s.country === iso)?.points.find((p) => p.year === y);
      return p ? nameOfPoint(p) : undefined;
    };
    for (let y = 2019; y <= lastYearIn(data); y++) {
      const [index, house, rate, house19, rate19] = [get(M.payment, y), get(M.house, y), get(M.rate, y), get(M.house, 2019), get(M.rate, 2019)];
      if (index != null && period(M.house, y) === period(M.payment, y) && period(M.rate, y) === period(M.payment, y)) {
        const mine = house != null && rate != null && rate19 != null ? (100 * house * annuity(1, rate, 30)) / (house19! * annuity(1, rate19, 30)) : NaN;
        // The file's rates are rounded to two decimals.
        if (!(Math.abs(mine / index - 1) < 0.006)) out.push(`${iso} ${y}: payment index ${index}, from price and rate ${mine.toFixed(2)}`);
      }
      const [squeeze, pay] = [get(M.paymentSqueeze, y), get(M.pay, y)];
      const together = period(M.pay, y) === period(M.paymentSqueeze, y) && period(M.payment, y) === period(M.paymentSqueeze, y);
      if (squeeze != null && together && !(Math.abs((100 * index!) / pay! - squeeze) < 0.06)) out.push(`${iso} ${y}: payment squeeze ${squeeze}`);
    }
    if (PAY_BREAKS[iso]) {
      for (const s of data.comparison.filter((s) => s.country === iso && /pay|squeeze/.test(s.measure))) {
        const late = s.points.filter((p) => p.year >= PAY_BREAKS[iso]);
        if (late.length) out.push(`${iso} ${s.measure}: used past the ${PAY_BREAKS[iso]} break (${late.map((p) => p.year)})`);
      }
    }
  }
  return out;
}

/** What one chart prints, against the sums done again. */
export function chartFaults(code: LangCode, id: Tab, data: StepFile, checks: PriceChecks, mine?: string): string[] {
  const L = pageLang(code);
  const out: string[] = [];
  const say = (m: string) => out.push(`${code} ${id}${mine ? ` (${mine})` : ""}: ${m}`);
  const chart = changeChart(L, data, id, checks, mine, RATED);
  const want = tab(id);
  broken(code, { ...chart, bar: undefined }).forEach(say);

  const home = new Map(Object.entries(want.groups).flatMap(([g, rows]) => rows.map((r) => [r.iso, g] as const)));
  const seen = new Map<string, string>();
  for (const g of chart.groups) {
    for (const r of g.rows) {
      const group = g.id === "mine" ? home.get(r.iso)! : g.id;
      if (g.id === "mine" && r.iso !== mine) say(`${r.iso} in the reader's group`);
      if (!r.second && seen.has(r.iso)) say(`${r.iso} appears twice`);
      if (!r.second) seen.set(r.iso, group);
      const w = want.groups[group]?.find((x) => x.iso === r.iso && x.second === r.second);
      if (!w) {
        say(`${r.iso} second=${r.second} in group ${group}, expected ${home.get(r.iso)}`);
        continue;
      }
      const got = [r.year, r.through, r.pay, r.cost, r.priceOnly ? "" : digits(r.result), r.tone, r.price?.now ?? null];
      const exp = [w.year, w.through, w.pay, w.cost, w.result == null ? "" : String(w.result), w.tone, w.price];
      // "nothing left" carries no figure.
      if (w.result === 0 && id === "pay" && got[4] === "") exp[4] = "";
      if (JSON.stringify(got) !== JSON.stringify(exp)) say(`${r.iso} row ${JSON.stringify(got)}, expected ${JSON.stringify(exp)}`);
      // Colour follows the group.
      const tone = id === "pay" ? { up: "better", down: "worse", same: "same" } : { up: "worse", down: "better", same: "same" };
      const must = tone[group as keyof typeof tone];
      if (must && !r.second && r.tone !== must) say(`${r.iso} is ${r.tone} in group ${group}`);
      // Whose pay: the ages of the series, and no ages where it counts everyone.
      const ages = ageOf(r.iso)?.match(/\d+/g) ?? [];
      const who = (r.who ?? "").split(" · ")[0];
      if (!r.second && (ages.length ? !ages.every((a) => who.includes(a)) : /\d/.test(who))) say(`${r.iso} says "${who}" for age "${ageOf(r.iso)}"`);
      if (!r.second && PAY_BREAKS[r.iso] && !r.who!.includes(String(r.year))) say(`${r.iso} stops at ${r.year} and does not say so`);
      const urban = (id === "rent" && CITY_RENT.includes(r.iso)) || (!!r.priceOnly && CITY_HOMES.includes(r.iso));
      if (!r.second && urban !== !!r.who?.includes(L.t.paid.urbanOnly)) say(`${r.iso} urban mark is ${!urban}`);
      if (id === "buy" && (r.iso === "JPN" || r.iso === "IND") && !(r.priceOnly && r.cost === null && r.result === "" && r.price)) say(`${r.iso} shows a payment figure`);
      if (["up", "down", "same", "split"].includes(group) && !counted(r.iso)) say(`${r.iso} is uncounted but in the headline group ${group}`);
      if (r.year > lastYearIn(data) || +r.through.slice(0, 4) > lastYearIn(data)) say(`${r.iso} prints ${r.through}, later than the data`);
    }
  }
  for (const iso of ISOS) if (!seen.has(iso) && !want.missing.includes(iso)) say(`${iso} vanished`);
  for (const iso of want.missing) {
    if (seen.has(iso)) say(`${iso} has a row without a figure`);
    if (!chart.note.includes(L.t.countries[iso as "CHN"].name) && mine !== iso) say(`${iso} missing but not named: ${chart.note}`);
  }

  // The heading's numbers are the sizes of the groups.
  const size = (g: string) => new Set((want.groups[g] ?? []).map((r) => r.iso)).size;
  const [up, down, same, split] = [size("up"), size("down"), size("same"), size("split")];
  const total = up + down + same + split;
  const expected = { pay: [up, total, down, same + split], rent: [2019, up, down, total], buy: [2019, up, total] }[id].sort((a, b) => a - b);
  if (JSON.stringify(numbers(chart.heading)) !== JSON.stringify(expected)) say(`heading "${chart.heading}", expected ${expected}`);
  if (mine === undefined) {
    for (const g of chart.groups) {
      const n = new Set(g.rows.map((r) => r.iso)).size;
      if (n !== size(g.id)) say(`group ${g.id} has ${n} countries, expected ${size(g.id)}`);
    }
  }
  return out;
}

export const RAW_PAID = RAW.paid as StepFile;
export const RAW_CHECKS = RAW.checks as PriceChecks;
