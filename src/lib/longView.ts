/**
 * Buying, Home price, "Since 1995": a home's price in years of average pay, against the same in 1995. Rows say "5 → 4.1 years",
 * so the 1995 example is never read as the card's own figure, whose example starts in 2019. Only countries whose
 * two official series both reach back to 1995 get a figure; the others are named with the year their series starts.
 * Every figure is the pipeline's (public/data/getting-paid.json, long_view); nothing here is typed or filled in.
 */
import type { Lang } from "../i18n/lang";
import type { StepFile } from "./data";
import { PERSON } from "./example";
import { buildTicketLine, spanText, type FlipCardMetricModel, type FlipCardPoint } from "./flipCard";
import { readMetric, shown, type Shown } from "./metric";
import { roundEnd } from "./scale";
import { shareCountryTicket } from "./shareTicket";
import { country, nameOf, type About } from "./story";
import type { Tone } from "./story";

export interface LongRow {
  iso: string;
  name: string;
  /** Years of pay the example home takes now; null where a series starts later. */
  now: number | null;
  tone: Tone;
  metric: Shown | null;
  result: string;
  change: string | null;
  /** Why there is no figure: the year home prices start, and whether there is any average-pay series. */
  why?: string;
}

/** Within 1% either way is no change, as everywhere on the site. */
const toneOf = (ratio: number): Tone => (Math.abs(ratio - 1) <= 0.01 ? "same" : ratio > 1 ? "worse" : "better");

export function longViewChart(L: Lang, data: StepFile, mine?: string) {
  const w = L.t.longView;
  const entries = data.long_view ?? [];
  const from = entries[0]?.from_year ?? 1995;
  const groups: Record<"more" | "less" | "same" | "later", LongRow[]> = { more: [], less: [], same: [], later: [] };
  for (const e of entries) {
    const name = nameOf(L, e.country);
    if (e.ratio === undefined || e.to_year === undefined || !e.metric) {
      const why = [e.homes_from ? (e.homes_from > from ? w.homesFrom(e.homes_from) : null) : w.homesNone, e.pay_from ? null : w.payNone].filter(Boolean).join(L.code === "fr" ? "\u00a0; " : "; ");
      groups.later.push({ iso: e.country, name, now: null, tone: "same", metric: null, result: w.noFigure, change: null, why });
      continue;
    }
    const now = Number((PERSON.homeYears * e.ratio).toFixed(1));
    const tone = toneOf(e.ratio);
    const moved = Number((now - PERSON.homeYears).toFixed(1));
    const change = tone === "same" ? L.t.common.aboutSame : `${moved > 0 ? "↑" : "↓"}\u00a0${L.t.paid.shortYears(L.f.fixed(Math.abs(moved), 1), Math.abs(Math.abs(moved) - 1) < 0.05)}`;
    const row: LongRow = { iso: e.country, name, now, tone, metric: shown(L, String(e.to_year), readMetric(e.metric, `${e.country} long view`)), result: w.fromTo(L.f.num(PERSON.homeYears), L.f.fixed(now, 1)), change };
    groups[tone === "worse" ? "more" : tone === "better" ? "less" : "same"].push(row);
  }
  for (const g of [groups.more, groups.less, groups.same]) g.sort((a, b) => b.now! - a.now!);
  const counted = groups.more.length + groups.less.length + groups.same.length;
  const titled = [
    { id: "more", title: w.more(from), rows: groups.more },
    { id: "less", title: w.less(from), rows: groups.less },
    { id: "same", title: w.same(from), rows: groups.same },
    { id: "later", title: w.later(from), rows: groups.later },
  ];
  const pinned = titled.flatMap((g) => g.rows.filter((r) => r.iso === mine));
  const own = titled.find((g) => g.rows.some((r) => r.iso === mine));
  const rest = titled.map((g) => ({
    ...g,
    // The reader's own group keeps its words, said of the other countries.
    title: g.id === own?.id && g.id !== "later" ? `${L.t.common.otherCountries}${L.f.colon} ${g.title.charAt(0).toLowerCase()}${g.title.slice(1)}` : g.title,
    rows: g.rows.filter((r) => r.iso !== mine),
  }));
  const shownRows = titled.flatMap((g) => g.rows).filter((r) => r.now !== null);
  return {
    from,
    groups: [...(pinned.length ? [{ id: "mine", title: own?.id === "later" ? w.later(from) : L.t.common.yourCountry, rows: pinned }] : []), ...rest.filter((g) => g.rows.length)],
    title: w.title(L.f.num(groups.more.length), L.f.num(counted), from),
    max: roundEnd(Math.max(PERSON.homeYears, ...shownRows.map((r) => r.now!))),
    line: PERSON.homeYears,
    metrics: shownRows.map((r) => r.metric!),
  };
}

/**
 * The Home price card in the long view: the same figures as the chart's row, so one country has one value on the screen.
 * Average pay of all workers, never young people's: the card's scope line says so, and so does its ticket.
 */
export function longViewCard(L: Lang, data: StepFile, iso: string, about: About, back: () => void): { model: FlipCardMetricModel; factFor: (idx: number | null) => string } {
  const w = L.t.longView;
  const e = data.long_view?.find((x) => x.country === iso);
  const name = nameOf(L, iso);
  const forms = country(L, iso);
  const from = e?.from_year ?? 1995;
  const base = PERSON.homeYears;
  const baseText = L.t.paid.yearsOfPay(L.f.num(base));
  const years = (v: number) => L.t.paid.yearsOfPay(L.f.fixed(v, 1));
  const diffText = (abs: number) => L.t.paid.shortYears(L.f.fixed(abs, 1), Math.abs(abs - 1) < 0.05);
  const sources = (e?.source_ids ?? ["bis_rpp", "oecd_wages"]).map((id) => (about.sources ?? []).find((s) => s.id === id)).filter((s): s is NonNullable<typeof s> => !!s)
    .map((s) => ({ name: s.name, url: s.url, subtitle: L.t.flip.officialSources, lang: L.code === "en" ? undefined : ("en" as const) }));
  const report = { countryIso: iso, countryName: name, place: "buying" as const, contextLabel: `${L.t.paid.tabs.buying} · ${w.since(from)}` };
  const common = {
    id: `paid:buy:long:${iso}`,
    countryIso: iso,
    countryName: name,
    polarity: "higher_is_worse" as const,
    scaleMode: "zero" as const,
    subtitle: w.cardLine,
    cardSubtitle: w.cardLine,
    scopeLine: w.scopeLine,
    baselineYear: from,
    baselineValue: base,
    baselineFormatted: baseText,
    baselineExample: true,
    wasYear: from,
    chartUnitCaption: w.cardLine,
    formatAxisTick: (v: number) => (Number.isInteger(v) ? L.f.num(v) : L.f.fixed(v, 1)),
    report,
  };
  if (!e || e.ratio === undefined || e.to_year === undefined || !e.metric || !e.trend) {
    const reason = e?.homes_from && e.homes_from > from ? w.noFigureCard(from, e.homes_from, !e.pay_from) : w.noFigureNone(from, !!e?.homes_from);
    return {
      model: {
        ...common,
        subtitle: "",
        metric: null,
        tone: "same",
        heroValue: null,
        deltaPill: null,
        periodLine: "",
        missingReason: reason,
        back: { label: w.backTo(PERSON.year), go: back },
        badges: [],
        spanLabel: String(from),
        points: [],
        details: {
          eyebrow: `${name} · ${w.allWorkers}`,
          sources,
          methodology: w.whose(from),
          caveats: [reason],
          rows: [{ label: L.t.flip.metaLabels.updated, value: about.built ? L.f.date(about.built) : "—" }],
          footerContext: `${name} · ${L.t.paid.tabs.buying}`,
        },
      },
      factFor: () => reason,
    };
  }
  const metric = readMetric(e.metric, `${iso} long view`);
  const shownMetric = shown(L, String(e.to_year), metric);
  const now = Number((base * e.ratio).toFixed(1));
  const tone = toneOf(e.ratio);
  const sinceText = w.sinceLower(from);
  const deltaOf = (v: number, t: Tone, isBase: boolean) => {
    if (isBase) return L.t.flip.baselineTag(from);
    const diff = Math.abs(v - base);
    if (diff < 0.05 || t === "same") return L.t.common.aboutSame;
    return L.t.flip.withSince(`${v > base ? "↑" : "↓"}\u00a0${diffText(diff)}`, sinceText);
  };
  const points: FlipCardPoint[] = e.trend.map((r, i) => {
    const year = from + i;
    if (r === null) return { year, period: String(year), axisLabel: String(year), readoutPeriod: String(year), value: null, formattedValue: null, deltaLabel: null, tone: "same" };
    const v = Number(((base * r) / 1000).toFixed(1));
    const t = i === 0 ? "same" : toneOf(r / 1000);
    return { year, period: String(year), axisLabel: String(year), readoutPeriod: String(year), value: v, formattedValue: years(v), deltaLabel: deltaOf(v, t, i === 0), tone: t };
  });
  const heroValue = years(now);
  const deltaPill = tone === "same" ? L.t.common.aboutSame : L.t.flip.withSince(`${now > base ? "↑" : "↓"}\u00a0${diffText(Math.abs(now - base))}`, sinceText);
  const periodLatest = String(e.to_year);
  const periodWas = L.t.flip.baselineShort(from, baseText);
  const chart = longViewChart(L, data);
  const total = chart.groups.filter((g) => g.id !== "later").reduce((n, g) => n + g.rows.length, 0);
  const more = chart.groups.find((g) => g.id === "more")?.rows.length ?? 0;
  const model: FlipCardMetricModel = {
    ...common,
    metric: shownMetric,
    tone,
    heroValue,
    deltaPill,
    periodLine: `${periodLatest}\u00a0·\u00a0${periodWas}`,
    periodLatest,
    periodWas,
    exampleNote: w.exampleNote(L.f.num(base), from),
    badges: [{ key: "estimate", text: L.t.job.estimated, kind: "estimate" }],
    spanLabel: spanText(from, e.to_year),
    points,
    details: {
      eyebrow: `${name} · ${w.allWorkers}`,
      sources,
      methodology: w.whose(from),
      caveats: [w.scopeLine],
      rows: [
        { label: L.t.flip.metaLabels.payGroup, value: w.allWorkers },
        { label: L.t.flip.metaLabels.baseline, value: `${from}: ${baseText}` },
        { label: periodLatest, value: heroValue },
        { label: L.t.flip.metaLabels.updated, value: about.built ? L.f.date(about.built) : periodLatest },
      ],
      footerContext: `${name} · ${L.t.paid.tabs.buying}`,
    },
    onShare: async (extra) =>
      shareCountryTicket(extra, {
        kicker: `03 ${L.t.pages.home}`,
        badge: `${e.to_year} ${sinceText}`,
        country: name,
        value: heroValue,
        delta: deltaPill,
        line: buildTicketLine(L, [`${heroValue} ${w.cardLine}`, periodWas, w.scopeLine]),
        caption: w.cardLine,
        tone,
        scaleMode: "zero",
        startYear: from,
        endYear: String(e.to_year),
        years: points.map((p) => p.value),
        level: tone === "same",
        printValue: (v) => diffText(v),
        tiles: [
          { name: L.t.flip.metaLabels.baseline, value: baseText, line: String(from) },
          { name: L.t.flip.metaLabels.payGroup, value: w.allWorkers, line: String(from) },
          { name: L.t.flip.metaLabels.latest, value: String(e.to_year), line: String(e.to_year) },
        ],
        brand: L.t.site.name,
        footer: L.t.site.line(L.f.num(data.countries.length)),
      }),
  };
  const factFor = (idx: number | null) => {
    const pt = idx === null ? null : points[idx];
    if (pt && pt.formattedValue) return w.factYear(forms.in, pt.year, pt.formattedValue);
    return w.fact(w.title(L.f.num(more), L.f.num(total), from), forms.in, heroValue, baseText, from);
  };
  return { model, factFor };
}
