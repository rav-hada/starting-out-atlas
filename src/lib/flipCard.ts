/**
 * Shared typed data engine for the Flip Card, Top Fact-Check banner, Precision Line Graph,
 * Details (i) panel, and Report an Error card.
 *
 * Designed so Phase 1 (01 Get a job) and Phase 2 (02 Pay & living, 03 Own a home) plug straight
 * into the same components with full support for:
 * - all existing units (per_1000, per_100_openings, people, index_2019, %, pp, years of pay, currency)
 * - polarity ("higher_is_worse" | "higher_is_better")
 * - honest scale modes ("zero" | "anchored")
 * - automatic estimate / provisional / caveat badges from typed Shown metadata
 * - missing countries, interior missing years (line breaks), and survey method breaks
 */
import { joined, round } from "../i18n/format";
import type { Lang } from "../i18n/lang";
import type { LangCode } from "../i18n/languages";
import type { StepFile } from "./data";
import { PERSON } from "./example";
import type { Place } from "./feedback";
import { metricOf, readMetric, together, type Shown } from "./metric";
import { stepOf } from "./scale";
import { shareCountryTicket, type Delivery, type TicketExtra } from "./shareTicket";
import {
  OPENINGS,
  RATES,
  changeText,
  firstAge,
  headCount,
  heads,
  newSurvey,
  openingsChart,
  perJob,
  FEW_VACANCIES,
  per1000,
  rateChart,
  type RateMeasure,
} from "./step1";
import { breaksSince2019, country, latest, nameOf, periodOf, seriesFor, valueAt, type About, type Comparison, type Tone } from "./story";
import { countTone } from "./verdict";

export type Polarity = "higher_is_worse" | "higher_is_better";
export type ScaleMode = "zero" | "anchored";

export interface SliceOption<T extends string = string> {
  id: T;
  label: string;
  ariaLabel?: string;
}

export interface FactCheckSegment {
  kind: "plain" | "bold" | "italic";
  text: string;
}

export interface FlipCardPoint {
  year: number;
  period: string;
  axisLabel: string;
  readoutPeriod: string;
  value: number | null;
  formattedValue: string | null;
  deltaLabel: string | null;
  tone: Tone;
  isProvisional?: boolean;
  hasBreak?: boolean;
}

export interface FlipCardBadge {
  key: string;
  text: string;
  kind: "estimate" | "provisional" | "caveat";
}

export interface FlipCardDetailRow {
  label: string;
  value: string;
}

export interface FlipCardSourceLink {
  name: string;
  url: string;
  subtitle?: string;
  lang?: LangCode;
}

export interface FlipCardDetailsData {
  eyebrow: string;
  sources: FlipCardSourceLink[];
  methodology: string;
  caveats: string[];
  rows: FlipCardDetailRow[];
  footerContext: string;
}

export interface FlipCardReportData {
  countryIso: string;
  countryName: string;
  place: Place;
  contextLabel: string;
  periodLabel?: string;
}

export interface FlipCardMetricModel {
  id: string;
  countryIso: string;
  countryName: string;
  metric: Shown | null;
  polarity: Polarity;
  scaleMode: ScaleMode;
  tone: Tone;
  heroValue: string | null;
  /** The unit written right beside the hero figure ("per 1,000"), so it never stands bare. Money carries its sign in heroValue. */
  heroUnit?: string;
  /** The card's own line under a hero that carries its unit; `subtitle` stays the full phrase for sentences and the ticket. */
  cardSubtitle?: string;
  deltaPill: string | null;
  subtitle: string;
  periodLine: string;
  periodLatest?: string;
  periodWas?: string;
  secondaryLine?: string;
  missingReason?: string;
  badges: FlipCardBadge[];
  baselineYear: number;
  baselineValue: number | null;
  baselineFormatted: string | null;
  /** The 2019 baseline is our example person's (30% of pay, five years' pay), not a measured figure. */
  baselineExample?: boolean;
  /** Said once, in Details: why every country starts from the same 2019 figure. */
  exampleNote?: string;
  /** The year the front's second figure is from: 2019, or 1995 in the long view. */
  wasYear?: number;
  /** Always on the card, under its figures: what the figure is and is not (the long view's scope). */
  scopeLine?: string;
  /** Where the card has no figure in this view: one tap back to the view that has one. */
  back?: { label: string; go: () => void };
  spanLabel: string;
  chartUnitCaption: string;
  formatAxisTick: (v: number) => string;
  /** The least height of an anchored scale, so a small move around a baseline of 0 is not drawn as a cliff. */
  minSpread?: number;
  formatCompactValue?: (v: number) => string;
  points: FlipCardPoint[];
  details: FlipCardDetailsData;
  report: FlipCardReportData;
  onShare?: (extra?: TicketExtra) => Promise<Delivery>;
}

/** Parse lightweight **bold** and _italic_ markers into React-safe segments (no HTML injection). */
export function parseFactText(text: string): FactCheckSegment[] {
  const out: FactCheckSegment[] = [];
  const re = /(\*\*[^*]+\*\*|_[^_]+_)/g;
  let last = 0;
  for (const match of text.matchAll(re)) {
    const start = match.index ?? 0;
    if (start > last) out.push({ kind: "plain", text: text.slice(last, start) });
    const raw = match[0];
    if (raw.startsWith("**")) out.push({ kind: "bold", text: raw.slice(2, -2) });
    else out.push({ kind: "italic", text: raw.slice(1, -1) });
    last = start + raw.length;
  }
  if (last < text.length) out.push({ kind: "plain", text: text.slice(last) });
  return out;
}

export const capitalizeFirst = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

/** Map a comparison against baseline through the series polarity so Phase 1 and Phase 2 share one rule. */
export function polarityTone(now: number, was: number, polarity: Polarity, printedSame = now === was): Tone {
  return countTone(now, was, polarity === "higher_is_worse", printedSame);
}

/** Return every unique fact-check sentence across resting and all valid scrubbed years so neither flipping nor scrubbing ever shifts vertical layout. */
export function factReserveTexts(factFor: (idx: number | null) => string, points: FlipCardPoint[]): string[] {
  const valid = points.flatMap((p, i) => (p.value !== null ? [i] : []));
  if (valid.length < 2) return [];
  const seen = new Set<string>([factFor(null)]);
  for (const i of valid) seen.add(factFor(i));
  return [...seen];
}

export interface BuildSeriesPointsInput {
  L: Lang;
  baselineYear?: number;
  baselineValue: number;
  latestYear: number;
  polarity: Polarity;
  places: 0 | 1;
  byYear: ReadonlyMap<number, { value: number; period: string; provisional?: boolean }>;
  breakYears?: ReadonlySet<number>;
  formatValue: (v: number) => string;
  formatAbsDiff?: (abs: number) => string;
  isSame?: (now: number, base: number, formattedNow: string, formattedBase: string) => boolean;
}

/** Build a dense annual FlipCardPoint sequence (with null breaks for missing interior years) reusable across all chapters. */
export function buildSeriesPoints({
  L,
  baselineYear = PERSON.year,
  baselineValue,
  latestYear,
  polarity,
  places,
  byYear,
  breakYears,
  formatValue,
  formatAbsDiff,
  isSame,
}: BuildSeriesPointsInput): FlipCardPoint[] {
  const baseFormatted = formatValue(baselineValue);
  const baseRounded = places ? Number(baselineValue.toFixed(places)) : round(baselineValue);
  const out: FlipCardPoint[] = [];
  for (let y = baselineYear; y <= latestYear; y++) {
    const entry = byYear.get(y);
    if (!entry) {
      out.push({
        year: y,
        period: String(y),
        axisLabel: String(y),
        readoutPeriod: String(y),
        value: null,
        formattedValue: null,
        deltaLabel: null,
        tone: "same",
      });
      continue;
    }
    const formatted = formatValue(entry.value);
    const rounded = places ? Number(entry.value.toFixed(places)) : round(entry.value);
    const same = isSame ? isSame(entry.value, baselineValue, formatted, baseFormatted) : Math.abs(rounded - baseRounded) < (places ? 0.05 : 0.5);
    const isBase = y === baselineYear;
    const ptTone = isBase ? "same" : polarityTone(entry.value, baselineValue, polarity, same);
    out.push({
      year: y,
      period: entry.period,
      axisLabel: shortAxisPeriod(L, entry.period),
      readoutPeriod: capitalizeFirst(L.f.through(entry.period)),
      value: entry.value,
      formattedValue: formatted,
      deltaLabel: formatPointDelta(L, rounded, baseRounded, places, ptTone, isBase, formatAbsDiff),
      tone: ptTone,
      isProvisional: !!entry.provisional,
      hasBreak: breakYears?.has(y) ?? false,
    });
  }
  return out;
}

/** Compact X-axis tick label ("2019", "2021", "Sep ’26", "Jun ’26", "सितंबर ’26", "2025"). */
export function shortAxisPeriod(L: Lang, period: string): string {
  if (/^\d{4}$/.test(period)) return period;
  const q = /^(\d{4})-Q([1-4])$/.exec(period);
  if (q) {
    const yr = q[1];
    const m = 3 * Number(q[2]);
    if (L.code === "hi") {
      const hiMon = new Intl.DateTimeFormat("hi-IN", { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(Number(yr), m - 1, 15)));
      return `${hiMon} ’${yr.slice(2)}`;
    }
    const mon = new Intl.DateTimeFormat(L.code === "en" ? "en-GB" : `${L.code}-${L.code.toUpperCase()}`, { month: "short", timeZone: "UTC" })
      .format(new Date(Date.UTC(Number(yr), m - 1, 15)))
      .replace(/^Sept\.?$/i, "Sep")
      .replace(/\.$/, "");
    return `${capitalizeFirst(mon)} ’${yr.slice(2)}`;
  }
  const mo = /^(\d{4})-(\d\d)$/.exec(period);
  if (mo) {
    if (L.code === "hi") {
      const hiMon = new Intl.DateTimeFormat("hi-IN", { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(Number(mo[1]), Number(mo[2]) - 1, 15)));
      return `${hiMon} ’${mo[1].slice(2)}`;
    }
    const mon = new Intl.DateTimeFormat(L.code === "en" ? "en-GB" : `${L.code}-${L.code.toUpperCase()}`, { month: "short", timeZone: "UTC" })
      .format(new Date(Date.UTC(Number(mo[1]), Number(mo[2]) - 1, 15)))
      .replace(/^Sept\.?$/i, "Sep")
      .replace(/\.$/, "");
    return `${capitalizeFirst(mon)} ’${mo[1].slice(2)}`;
  }
  return L.f.brief(period);
}

/**
 * Clean front-card delta wording: replaces awkward "vs 2019" with localized "since 2019"
 * and pairs with plain verdict ("Easier" / "Harder").
 */
/** "↑ 11" → "↑ 11 per 1,000": a plain signed count takes the figure's unit; words, money and sentinels pass unchanged. */
export function deltaWithUnit(delta: string | null, unit: string): string | null {
  if (!delta) return delta;
  const bare = delta.replace(/\s?(million|millionen|millones|millions|milioni|लाख|करोड़).*$/i, "").trim();
  return /^[↑↓]\u00a0?[\d.,\u202f\s]+$/.test(bare) ? `${delta} ${unit}` : delta;
}

/** The card's chip: the change alone. Its word (Harder, Easier) stands on the front beside the earlier figure. */
export function chipOf(L: Lang, pill: string | null, tone: Tone): string | null {
  if (!pill || tone === "same") return pill;
  const word = `\u00a0·\u00a0${L.t.passport.verdict[tone]}`;
  return pill.endsWith(word) ? pill.slice(0, -word.length) : pill;
}

export function formatDeltaPill(L: Lang, delta: string | null, tone: Tone): string | null {
  if (!delta) return null;
  if (delta === L.t.common.noChange) return L.t.common.sameAs2019;
  if (delta === L.t.common.aboutSame) return delta;
  const base = L.t.flip.withSince(delta, L.t.common.since2019);
  return tone === "same" ? base : `${base}\u00a0·\u00a0${L.t.passport.verdict[tone]}`;
}

/** Clean back-card readout delta pill for any scrubbed or resting point. */
export function formatPointDelta(
  L: Lang,
  nowVal: number,
  wasVal: number,
  places: 0 | 1,
  tone: Tone,
  isBase: boolean,
  formatAbsDiff?: (abs: number) => string,
): string {
  if (isBase) return L.t.flip.baselineTag(PERSON.year);
  const diff = Math.abs(nowVal - wasVal);
  if (diff < (places ? 0.05 : 0.5)) return L.t.common.sameAs2019;
  if (tone === "same") return L.t.common.aboutSame;
  const size = formatAbsDiff ? formatAbsDiff(diff) : places ? L.f.fixed(diff, 1) : L.f.num(round(diff));
  return L.t.flip.withSince(`${nowVal > wasVal ? "↑" : "↓"}\u00a0${size}`, L.t.common.since2019);
}

/**
 * Honest Y-axis domain and clean ticks for TrendLineGraph.
 * - "zero": always anchored at 0 (rates, counts, ratios).
 * - "anchored": enforces a minimum spread around the baseline so small index moves never look like cliffs.
 */
export function computeTrendScale(
  points: FlipCardPoint[],
  baselineValue: number | null,
  scaleMode: ScaleMode,
  isLevel: boolean,
  minSpread = 0,
): { yMin: number; yMax: number; ticks: number[] } {
  const vals = points.map((p) => p.value).filter((v): v is number => v !== null && Number.isFinite(v));
  if (baselineValue !== null && Number.isFinite(baselineValue)) vals.push(baselineValue);
  if (!vals.length) return { yMin: 0, yMax: 100, ticks: [0, 50, 100] };

  if (scaleMode === "zero") {
    const hiRaw = Math.max(...vals, 0);
    if (hiRaw <= 0) return { yMin: 0, yMax: 1, ticks: [0, 1] };
    const step = stepOf(hiRaw, hiRaw >= 20 ? 3 : 3);
    let yMax = Math.ceil(hiRaw / step - 1e-9) * step;
    if (yMax <= hiRaw * 0.999) yMax += step;
    const ticks: number[] = [];
    for (let v = 0; v <= yMax + step * 0.01; v += step) ticks.push(Number(v.toPrecision(12)));
    // Keep right-aligned Y-axis calm (3 to 4 ticks max).
    if (ticks.length > 4) {
      const wideStep = stepOf(hiRaw, 2);
      const wideMax = Math.ceil(hiRaw / wideStep - 1e-9) * wideStep;
      const sparse: number[] = [];
      for (let v = 0; v <= wideMax + wideStep * 0.01; v += wideStep) sparse.push(Number(v.toPrecision(12)));
      if (sparse.length >= 3 && sparse.length <= 5) return { yMin: 0, yMax: wideMax, ticks: sparse };
    }
    return { yMin: 0, yMax, ticks };
  }

  // Anchored mode for Phase 2 index / pay series (baseline 100 or 1,000).
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const base = baselineValue ?? vals[0];
  const last = vals.at(-1) ?? base;
  const spread = Math.max(hi - lo, 0.2 * Math.max(Math.abs(hi), 1), minSpread, isLevel ? Math.abs(last - base) * 4.5 : 0);
  const pad = (spread - (hi - lo)) / 2;
  const rawMin = lo - pad;
  const rawMax = hi + pad;
  const step = stepOf(rawMax - rawMin, 3);
  const yMin = Math.floor(rawMin / step + 1e-9) * step;
  const yMax = Math.ceil(rawMax / step - 1e-9) * step;
  const ticks: number[] = [];
  for (let v = yMin; v <= yMax + step * 0.01; v += step) ticks.push(Number(v.toPrecision(12)));
  return { yMin, yMax: Math.max(yMax, yMin + step), ticks };
}

/** Compact people tick formatter ("0", "500k", "1m", or lakh/crore in Hindi). */
function shortPeopleTick(L: Lang, v: number): string {
  if (v === 0) return "0";
  if (L.f.lakhs) {
    if (v >= 10_000_000) return `${L.f.num(Number((v / 10_000_000).toFixed(1)))}${L.t.units.short.crore}`;
    if (v >= 100_000) return `${L.f.num(Number((v / 100_000).toFixed(1)))}${L.t.units.short.lakh}`;
    return L.f.num(round(v));
  }
  if (v >= 1_000_000) {
    const m = v / 1_000_000;
    return `${L.f.num(Number(m.toFixed(m >= 10 || Math.abs(m - round(m)) < 0.01 ? 0 : 1)))}${L.t.units.short.million}`;
  }
  if (v >= 1_000) return `${L.f.num(round(v / 1_000))}${L.t.units.short.thousand}`;
  return L.f.num(round(v));
}

export function sourceLinksFor(
  L: Lang,
  data: StepFile,
  about: About,
  series: readonly (Comparison | undefined)[],
  officialSubtitle: string,
): FlipCardSourceLink[] {
  const active = series.filter((s): s is Comparison => !!s);
  if (!active.length) return [];
  const usedIds = new Set(active.flatMap((s) => [...s.source_ids, ...(s.extra_source_ids ?? [])]));
  const usesUnPop = active.some((s) => s.uses_un_population);
  const catalog = new Map<string, { id: string; name: string; url: string }>();
  for (const s of data.meta.sources) catalog.set(s.id, s);
  for (const s of about.sources ?? []) if (!catalog.has(s.id)) catalog.set(s.id, s);

  const out: FlipCardSourceLink[] = [];
  const seen = new Set<string>();
  const add = (item: FlipCardSourceLink) => {
    const key = `${item.name}|${item.url}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push(item);
  };

  for (const id of usedIds) {
    const src = catalog.get(id);
    if (src) {
      add({ name: src.name, url: src.url, subtitle: officialSubtitle, lang: L.code === "en" ? undefined : "en" });
    }
  }
  if (usesUnPop) {
    add({ name: L.t.unPopulationFull, url: "https://population.un.org/wpp/", subtitle: officialSubtitle });
  }
  return out;
}

export function spanText(firstYear: number, lastYear: number): string {
  return joined(firstYear === lastYear ? String(firstYear) : `${firstYear}–${lastYear}`);
}

const ticketSentence = (L: Lang, s: string) => (/[.!?।]$/.test(s) ? s : `${s}${L.f.stop}`);

export function buildTicketLine(L: Lang, parts: readonly (string | false | null | undefined)[]): string {
  return parts
    .filter((s): s is string => !!s)
    .map((s) => ticketSentence(L, s))
    .join(" ");
}

export function periodFieldsWithBaseline(
  L: Lang,
  periodLabel: string,
  baselineVal: string | null,
  /** The 2019 figure is our example person's, not a measured one: the line says so. */
  example?: "rent" | "buyLoan" | "buyPrice",
): { periodLine: string; periodLatest: string; periodWas?: string; exampleNote?: string } {
  const periodLatest = capitalizeFirst(periodLabel);
  // The front says the 2019 figure plainly; that it is our example's starting point is said once, in Details.
  const periodWas = !baselineVal ? undefined : L.t.flip.baselineShort(PERSON.year, baselineVal);
  return {
    periodLine: periodWas ? `${periodLatest}\u00a0·\u00a0${periodWas}` : periodLatest,
    periodLatest,
    ...(periodWas ? { periodWas } : {}),
    ...(example && baselineVal ? { exampleNote: L.t.flip.exampleWas[example](PERSON.year, baselineVal) } : {}),
  };
}

export function periodLineWithBaseline(L: Lang, periodLabel: string, baselineVal: string | null): string {
  return periodFieldsWithBaseline(L, periodLabel, baselineVal).periodLine;
}

/** Determine 1-based printed value & decimal precision for a rate series. */
function formatRateValue(L: Lang, v: number, useOneDecimal: boolean): { printed: number; text: string } {
  if (useOneDecimal) return { printed: Number(v.toFixed(1)), text: L.f.fixed(v, 1) };
  const s = per1000(L, v);
  return { printed: v >= 10 ? round(v) : Number(v.toFixed(1)), text: s };
}

/** Build a direction phrase ("up from 47", "down from 76", "unchanged at 35") where the baseline year is already stated. */
/** "Unchanged" only where the printed figures are equal: 29% beside 30% is never called unchanged, whatever the verdict word. */
export function dirPhrase(L: Lang, nowPrinted: number, wasPrinted: number, wasText: string, _tone: Tone): string {
  if (Math.abs(nowPrinted - wasPrinted) < 0.05) return L.t.flip.dirPhrase("same", wasText);
  return L.t.flip.dirPhrase(nowPrinted > wasPrinted ? "up" : "down", wasText);
}

/** Build a direction phrase that integrates the baseline year idiomatically for scrubbed sentences. */
export function dirFromBase(L: Lang, nowPrinted: number, wasPrinted: number, wasText: string, _tone: Tone): string {
  if (Math.abs(nowPrinted - wasPrinted) < 0.05) return L.t.flip.dirFromBase("same", wasText, PERSON.year);
  return L.t.flip.dirFromBase(nowPrinted > wasPrinted ? "up" : "down", wasText, PERSON.year);
}

/** Build model + synced Fact-Check text generator for "Looking for work" (4 slices). */
export function buildJobRateFlipModel(
  L: Lang,
  data: StepFile,
  about: About,
  iso: string,
  measure: RateMeasure,
): { model: FlipCardMetricModel; factFor: (scrubbedIdx: number | null) => string } {
  const rateMeta = RATES.find((r) => r.id === measure)!;
  const chart = rateChart(L, data, measure);
  const name = nameOf(L, iso);
  const forms = country(L, iso);
  const s = seriesFor(data, measure, iso);
  const row = chart.rows.find((r) => r.iso === iso) ?? chart.broke.flatMap((g) => g.rows).find((r) => r.iso === iso);
  const apart = chart.others.find((o) => o.iso === iso);
  const agesRaw = (s?.age ?? rateMeta.age).replace("-", "–");
  const ages = joined(agesRaw);
  const subtitle = L.t.flip.subtitles[measure](ages);
  const coverage = measure === "neet_per_1000" ? L.t.flip.studentsExcluded : L.t.flip.studentsIncluded;
  const rateWords = L.t.job.rates[measure];

  const hasData = !!(s && (row || apart));
  if (!hasData) {
    const missingReason = L.t.common.noFigureFor(name);
    const model: FlipCardMetricModel = {
      id: `job:${measure}:${iso}`,
      countryIso: iso,
      countryName: name,
      metric: null,
      polarity: "higher_is_worse",
      scaleMode: "zero",
      tone: "same",
      heroValue: null,
      deltaPill: null,
      subtitle,
      periodLine: "",
      missingReason,
      badges: [],
      baselineYear: PERSON.year,
      baselineValue: null,
      baselineFormatted: null,
      spanLabel: String(PERSON.year),
      chartUnitCaption: L.t.flip.chartUnits.per1000(ages),
      formatAxisTick: (v) => L.f.num(round(v)),
      points: [],
      details: {
        eyebrow: `${name} · ${L.t.flip.metaLabels.ageGroup} ${ages}`,
        sources: [],
        methodology: chart.counted,
        caveats: [missingReason],
        rows: [
          { label: L.t.flip.metaLabels.ageGroup, value: ages },
          { label: L.t.flip.metaLabels.coverage, value: coverage },
          { label: L.t.flip.metaLabels.updated, value: about.built ? L.f.date(about.built) : "—" },
        ],
        footerContext: `${name} · ${rateWords.label} · ${ages}`,
      },
      report: {
        countryIso: iso,
        countryName: name,
        place: "job-hunting",
        contextLabel: `${rateWords.label} · ${ages}`,
      },
    };
    return {
      model,
      factFor: () => L.t.flip.fact.rateMissing({ worse: L.f.num(chart.worse), total: L.f.num(chart.rows.length), more: rateWords.more, country: forms.subject }),
    };
  }
  const sources = sourceLinksFor(L, data, about, [s], L.t.flip.officialSources);

  const polarity: Polarity = "higher_is_worse";
  const latestPt = latest(s)!;
  const newestMetric = row ? row.metric : apart!.metric;
  const wasRaw = valueAt(s, PERSON.year)!;
  const heroText = row ? row.nowText : apart!.now;
  const wasText = row ? row.wasText : apart!.was;
  const changeRaw = row ? row.change : apart!.change;
  const tone: Tone = row ? row.tone : apart!.tone;
  const rawPts = s.points.filter((p) => p.year >= PERSON.year);
  const useOneDecimal = rawPts.some((p) => p.value < 9.95);
  const places: 0 | 1 = useOneDecimal ? 1 : 0;
  const baseFmt = useOneDecimal ? { printed: Number(wasRaw.toFixed(1)), text: wasText } : formatRateValue(L, wasRaw, false);
  const breakYears = new Set(breaksSince2019(s, latestPt.year));
  const from16 = rateMeta.age === "15–24" && firstAge(data, measure, iso) === 16;
  const stopped = !!row?.stopped;
  const restarted = newSurvey(L, data, measure, iso);

  // Build dense annual sequence from 2019 to latest year so missing interior years remain explicit null breaks.
  const ptsByYear = new Map(rawPts.map((p) => [p.year, p]));
  const points: FlipCardPoint[] = [];
  for (let y = PERSON.year; y <= latestPt.year; y++) {
    const p = ptsByYear.get(y);
    if (!p) {
      points.push({
        year: y,
        period: String(y),
        axisLabel: String(y),
        readoutPeriod: String(y),
        value: null,
        formattedValue: null,
        deltaLabel: null,
        tone: "same",
      });
      continue;
    }
    const period = periodOf(p);
    const fmt = formatRateValue(L, p.value, useOneDecimal);
    const ptTone = y === latestPt.year ? tone : polarityTone(p.value, wasRaw, polarity, Math.abs(fmt.printed - baseFmt.printed) < 0.05);
    const isBase = y === PERSON.year;
    points.push({
      year: y,
      period,
      axisLabel: shortAxisPeriod(L, period),
      readoutPeriod: capitalizeFirst(L.f.through(period)),
      value: p.value,
      formattedValue: fmt.text,
      deltaLabel: formatPointDelta(L, fmt.printed, baseFmt.printed, places, ptTone, isBase, (d) => `${places ? L.f.fixed(d, 1) : L.f.num(round(d))} ${L.t.flip.units.per1000(L.f.num(1000))}`),
      tone: isBase ? "same" : ptTone,
      isProvisional: !!p.provisional,
      hasBreak: breakYears.has(y),
    });
  }

  const badges: FlipCardBadge[] = [];
  if (newestMetric.is_estimate) badges.push({ key: "estimate", text: L.t.job.estimated, kind: "estimate" });
  if (newestMetric.is_provisional) badges.push({ key: "provisional", text: L.t.paid.provisional, kind: "provisional" });
  if (from16) badges.push({ key: "from16", text: L.t.passport.badges.from16, kind: "caveat" });
  if (stopped) badges.push({ key: "stopped", text: L.t.flip.pills.shownTo(latestPt.year), kind: "caveat" });
  if (apart) badges.push({ key: "not-counted", text: s.coverage.reason === "modelled_estimate" ? L.t.flip.pills.iloEstimate : L.t.flip.pills.differentRule, kind: "caveat" });

  const caveats: string[] = [];
  if (newestMetric.is_estimate) caveats.push(L.t.passport.jobEstimate);
  if (apart) caveats.push(apart.why);
  if (from16) caveats.push(L.t.job.fifteen);
  if (breakYears.size > 0) caveats.push(L.t.job.surveyChangedHere(forms.in));
  if (stopped && s.survey_changed) caveats.push(L.t.paid.group.yourCountryBroke(s.survey_changed, latestPt.year));
  if (restarted) caveats.push(restarted);
  if (newestMetric.is_provisional) caveats.push(L.t.flip.provisionalNote);

  const deltaPill = formatDeltaPill(L, deltaWithUnit(changeRaw, L.t.flip.units.per1000(L.f.num(1000))), tone);
  const nowPrinted = useOneDecimal ? Number(latestPt.value.toFixed(1)) : formatRateValue(L, latestPt.value, false).printed;
  const spanLabel = spanText(PERSON.year, latestPt.year);
  const lastPeriodLabel = capitalizeFirst(newestMetric.period_label);
  const latestFormatted = `${heroText} ${L.t.flip.chartUnits.per1000(ages).split(" · ")[0].toLowerCase()}`;

  const model: FlipCardMetricModel = {
    id: `job:${measure}:${iso}`,
    countryIso: iso,
    countryName: name,
    metric: newestMetric,
    polarity,
    scaleMode: "zero",
    tone,
    heroValue: heroText,
    heroUnit: L.t.flip.units.inEvery(L.f.num(1000)),
    cardSubtitle: L.t.flip.heroWho[measure](ages),
    deltaPill,
    subtitle,
    ...periodFieldsWithBaseline(L, newestMetric.period_label, `${wasText} ${L.t.flip.units.per1000(L.f.num(1000))}`),
    badges,
    baselineYear: PERSON.year,
    baselineValue: wasRaw,
    baselineFormatted: wasText,
    spanLabel,
    chartUnitCaption: L.t.flip.chartUnits.per1000(ages),
    formatAxisTick: (v) => (useOneDecimal && v > 0 && v < 10 ? L.f.fixed(v, 1) : L.f.num(round(v))),
    points,
    details: {
      eyebrow: `${name} · ${ages}`,
      sources,
      methodology: chart.counted,
      caveats,
      rows: [
        { label: L.t.flip.metaLabels.ageGroup, value: ages },
        { label: L.t.flip.metaLabels.coverage, value: coverage },
        { label: L.t.flip.metaLabels.baseline, value: `${wasText} / ${L.f.num(1000)}` },
        { label: lastPeriodLabel, value: `${heroText} / ${L.f.num(1000)}` },
        { label: L.t.flip.metaLabels.status, value: newestMetric.is_estimate ? capitalizeFirst(L.t.job.estimated) : newestMetric.is_provisional ? capitalizeFirst(L.t.paid.provisional) : L.t.flip.statusOfficial },
        { label: L.t.flip.metaLabels.updated, value: about.built ? L.f.date(about.built) : newestMetric.period_label },
      ],
      footerContext: `${name} · ${rateWords.label} · ${ages}`,
    },
    report: {
      countryIso: iso,
      countryName: name,
      place: "job-hunting",
      contextLabel: `${rateWords.label} · ${ages}`,
      periodLabel: lastPeriodLabel,
    },
    onShare: async (extra) =>
      shareCountryTicket(extra, {
        kicker: `01 ${L.t.pages.job}`,
        badge: `${L.f.through(periodOf(latestPt))} ${L.t.common.since2019}`,
        country: name,
        value: heroText,
        delta: deltaPill ?? "",
        line: buildTicketLine(L, [
          `${heroText} ${subtitle}`,
          L.t.passport.was.job(wasText),
          apart ? L.t.passport.ticket.estimate : newestMetric.is_estimate && L.t.passport.jobEstimate,
          from16 && L.t.job.fifteen,
          stopped && L.t.passport.ticket.broke(latestPt.year),
          newestMetric.is_provisional && L.t.flip.provisionalNote,
        ]),
        caption: L.t.passport.paths.job(ages),
        tone,
        scaleMode: "zero",
        startYear: PERSON.year,
        endYear: L.f.through(periodOf(latestPt)),
        years: points.map((p) => p.value),
        level: tone === "same",
        printValue: (v) => formatRateValue(L, v, useOneDecimal).text,
        tiles: [
          { name: L.t.flip.metaLabels.baseline, value: wasText, line: String(PERSON.year) },
          { name: L.t.flip.metaLabels.ageGroup, value: ages, line: coverage },
          { name: L.t.flip.metaLabels.latest, value: shortAxisPeriod(L, periodOf(latestPt)), line: lastPeriodLabel },
        ],
        brand: L.t.site.name,
        footer: `${L.t.site.line(L.f.num(data.countries.length))} · ${latestFormatted}`,
      }),
  };

  const factFor = (scrubbedIdx: number | null): string => {
    if (scrubbedIdx !== null) {
      const pt = points[scrubbedIdx];
      if (pt && pt.value !== null && pt.formattedValue !== null) {
        const printed = useOneDecimal ? Number(pt.value.toFixed(1)) : formatRateValue(L, pt.value, false).printed;
        return L.t.flip.fact.rateScrubbed({
          when: L.f.when(pt.period),
          value: pt.formattedValue,
          subtitle,
          inCountry: forms.in,
          dir: dirFromBase(L, printed, baseFmt.printed, wasText, pt.tone),
          isBase: pt.year === PERSON.year,
        });
      }
    }
    const caveat = newestMetric.is_estimate ? L.t.job.estimated : stopped ? L.t.paid.shownTo(latestPt.year) : undefined;
    return L.t.flip.fact.rateHeadline({
      worse: L.f.num(chart.worse),
      total: L.f.num(chart.rows.length),
      more: rateWords.more,
      inCountry: forms.in,
      value: heroText,
      per: L.f.num(1000),
      dir: dirPhrase(L, nowPrinted, baseFmt.printed, wasText, tone),
      caveat,
    });
  };

  return { model, factFor };
}

/** Build model + synced Fact-Check text generator for "Open jobs" (single slice -> selector auto-hides). */
export function buildJobOpeningsFlipModel(
  L: Lang,
  data: StepFile,
  about: About,
  iso: string,
): { model: FlipCardMetricModel; factFor: (scrubbedIdx: number | null) => string } {
  const chart = openingsChart(L, data);
  const name = nameOf(L, iso);
  const forms = country(L, iso);
  const s = seriesFor(data, OPENINGS, iso);
  const row = chart.rows.find((r) => r.iso === iso) ?? chart.broke.flatMap((g) => g.rows).find((r) => r.iso === iso);
  const apart = chart.others.find((o) => o.iso === iso);
  const ten = L.f.num(10);
  const subtitle = L.t.flip.subtitles.openings(ten);

  if (!s || (!row && !apart)) {
    const missingReason = L.t.job.openMissing(forms.in);
    const model: FlipCardMetricModel = {
      id: `job:openings:${iso}`,
      countryIso: iso,
      countryName: name,
      metric: null,
      polarity: "higher_is_worse",
      scaleMode: "zero",
      tone: "same",
      heroValue: null,
      deltaPill: null,
      subtitle,
      periodLine: "",
      missingReason,
      badges: [],
      baselineYear: PERSON.year,
      baselineValue: null,
      baselineFormatted: null,
      spanLabel: String(PERSON.year),
      chartUnitCaption: L.t.flip.chartUnits.openings(ten),
      formatAxisTick: (v) => (Number.isInteger(v) ? L.f.num(v) : L.f.fixed(v, 1)),
      points: [],
      details: {
        eyebrow: `${name} · ${L.t.job.tabs.openings}`,
        sources: [],
        methodology: chart.counted,
        caveats: [missingReason],
        rows: [
          { label: L.t.flip.metaLabels.coverage, value: L.t.flip.allAgesCoverage },
          { label: L.t.flip.metaLabels.updated, value: about.built ? L.f.date(about.built) : "—" },
        ],
        footerContext: `${name} · ${L.t.job.tabs.openings}`,
      },
      report: {
        countryIso: iso,
        countryName: name,
        place: "open-jobs",
        contextLabel: L.t.job.tabs.openings,
      },
    };
    return {
      model,
      factFor: () =>
        L.t.flip.fact.openingsMissing({
          rose: L.f.num(chart.rose),
          total: L.f.num(chart.rows.length),
          all: chart.rose === chart.rows.length,
          ten,
          country: forms.subject,
        }),
    };
  }
  const sources = sourceLinksFor(L, data, about, [s, seriesFor(data, "jobless_people_all_ages", iso)], L.t.flip.officialSources);

  const polarity: Polarity = "higher_is_worse";
  const latestPt = latest(s)!;
  const newestMetric = row ? row.metric : apart!.metric;
  const wasVal = valueAt(s, PERSON.year)! / 100;
  const nowRounded = perJob(latestPt.value);
  const wasRounded = perJob(valueAt(s, PERSON.year)!);
  const heroText = row ? L.f.fixed(row.now, 1) : apart!.now;
  const wasText = row ? L.f.fixed(row.was, 1) : apart!.was;
  const unitOf = (printed: string) => L.t.flip.units.perJobs(printed);
  const changeRaw = row ? row.change : apart!.change;
  const tone: Tone = row ? row.tone : apart!.tone;
  const breakYears = new Set(breaksSince2019(s, latestPt.year));
  const stopped = !!row?.stopped;

  // Build dense annual sequence from 2019 to latestPt.year so missing interior years (e.g. CAN, FRA 2020) break cleanly.
  const ptsByYear = new Map(s.points.filter((p) => p.year >= PERSON.year).map((p) => [p.year, p]));
  const points: FlipCardPoint[] = [];
  for (let y = PERSON.year; y <= latestPt.year; y++) {
    const p = ptsByYear.get(y);
    if (!p) {
      points.push({
        year: y,
        period: String(y),
        axisLabel: String(y),
        readoutPeriod: String(y),
        value: null,
        formattedValue: null,
        deltaLabel: null,
        tone: "same",
      });
      continue;
    }
    const val = p.value / 100;
    const rounded = perJob(p.value);
    const period = periodOf(p);
    const isBase = y === PERSON.year;
    const ptTone = y === latestPt.year ? tone : polarityTone(p.value, valueAt(s, PERSON.year)!, polarity, rounded === wasRounded);
    points.push({
      year: y,
      period,
      axisLabel: shortAxisPeriod(L, period),
      readoutPeriod: capitalizeFirst(L.f.through(period)),
      value: val,
      formattedValue: L.f.fixed(rounded, 1),
      deltaLabel: formatPointDelta(L, rounded, wasRounded, 1, ptTone, isBase, (d) => `${L.f.fixed(d, 1)} ${unitOf(L.f.fixed(d, 1))}`),
      tone: isBase ? "same" : ptTone,
      isProvisional: !!p.provisional,
      hasBreak: breakYears.has(y),
    });
  }

  const badges: FlipCardBadge[] = [];
  if (newestMetric.is_estimate) badges.push({ key: "estimate", text: L.t.job.estimated, kind: "estimate" });
  if (newestMetric.is_provisional) badges.push({ key: "provisional", text: L.t.paid.provisional, kind: "provisional" });
  if (stopped) badges.push({ key: "stopped", text: L.t.flip.pills.shownTo(latestPt.year), kind: "caveat" });
  if (apart) badges.push({ key: "other-way", text: L.t.flip.pills.differentRule, kind: "caveat" });
  if (FEW_VACANCIES.has(iso)) badges.push({ key: "few-vacancies", text: L.t.job.fewVacancies, kind: "caveat" });

  const caveats: string[] = [];
  if (apart) caveats.push(apart.why);
  if (newestMetric.is_provisional) caveats.push(L.t.flip.provisionalNote);
  if (breakYears.size > 0) caveats.push(L.t.job.surveyChangedHere(forms.in));
  if (stopped) caveats.push(L.t.paid.group.yourCountryBroke(s.survey_changed!, latestPt.year));

  const deltaPill = formatDeltaPill(L, deltaWithUnit(changeRaw, unitOf("")), tone);
  const spanLabel = spanText(PERSON.year, latestPt.year);
  const lastPeriodLabel = capitalizeFirst(newestMetric.period_label);
  const statusLabel = newestMetric.is_provisional
    ? capitalizeFirst(L.t.paid.provisional)
    : s.source_ids.includes("mhlw_openings")
      ? L.t.flip.statusJobCentres
      : L.t.flip.statusOfficial;

  const model: FlipCardMetricModel = {
    id: `job:openings:${iso}`,
    countryIso: iso,
    countryName: name,
    metric: newestMetric,
    polarity,
    scaleMode: "zero",
    tone,
    heroValue: heroText,
    heroUnit: unitOf(heroText),
    cardSubtitle: L.t.flip.heroWho.openings,
    deltaPill,
    subtitle,
    ...periodFieldsWithBaseline(L, newestMetric.period_label, `${wasText} ${unitOf(wasText)}`),
    badges,
    baselineYear: PERSON.year,
    baselineValue: wasVal,
    baselineFormatted: wasText,
    spanLabel,
    chartUnitCaption: L.t.flip.chartUnits.openings(ten),
    formatAxisTick: (v) => (Number.isInteger(v) ? L.f.num(v) : L.f.fixed(v, 1)),
    points,
    details: {
      eyebrow: `${name} · ${L.t.job.tabs.openings}`,
      sources,
      methodology: chart.counted,
      caveats,
      rows: [
        { label: L.t.flip.metaLabels.coverage, value: L.t.flip.allAgesCoverage },
        { label: L.t.flip.metaLabels.baseline, value: `${wasText} ${unitOf(wasText)}` },
        { label: lastPeriodLabel, value: `${heroText} ${unitOf(heroText)}` },
        { label: L.t.flip.metaLabels.status, value: statusLabel },
        { label: L.t.flip.metaLabels.updated, value: about.built ? L.f.date(about.built) : newestMetric.period_label },
      ],
      footerContext: `${name} · ${L.t.job.tabs.openings}`,
    },
    report: {
      countryIso: iso,
      countryName: name,
      place: "open-jobs",
      contextLabel: L.t.job.tabs.openings,
      periodLabel: lastPeriodLabel,
    },
    onShare: async (extra) =>
      shareCountryTicket(extra, {
        kicker: `01 ${L.t.pages.job}`,
        badge: `${L.f.through(periodOf(latestPt))} ${L.t.common.since2019}`,
        country: name,
        value: heroText,
        delta: deltaPill ?? "",
        line: buildTicketLine(L, [
          `${heroText} ${subtitle}`,
          L.t.flip.baselineShort(PERSON.year, wasText),
          apart?.why,
          newestMetric.is_estimate && L.t.passport.jobEstimate,
          stopped && L.t.passport.ticket.broke(latestPt.year),
          newestMetric.is_provisional && L.t.flip.provisionalNote,
        ]),
        caption: L.t.flip.chartUnits.openings(ten),
        tone,
        scaleMode: "zero",
        startYear: PERSON.year,
        endYear: L.f.through(periodOf(latestPt)),
        years: points.map((p) => p.value),
        level: tone === "same",
        printValue: (v) => L.f.fixed(v, 1),
        tiles: [
          { name: L.t.flip.metaLabels.baseline, value: wasText, line: String(PERSON.year) },
          { name: L.t.flip.metaLabels.status, value: statusLabel, line: L.t.flip.allAgesCoverage },
          { name: L.t.flip.metaLabels.latest, value: shortAxisPeriod(L, periodOf(latestPt)), line: lastPeriodLabel },
        ],
        brand: L.t.site.name,
        footer: L.t.site.line(L.f.num(data.countries.length)),
      }),
  };

  const factFor = (scrubbedIdx: number | null): string => {
    if (scrubbedIdx !== null) {
      const pt = points[scrubbedIdx];
      if (pt && pt.value !== null && pt.formattedValue !== null) {
        return L.t.flip.fact.openingsScrubbed({
          when: L.f.when(pt.period),
          value: pt.formattedValue,
          ten,
          inCountry: forms.in,
          dir: dirFromBase(L, round(pt.value), wasRounded, wasText, pt.tone),
          isBase: pt.year === PERSON.year,
        });
      }
    }
    const caveat = newestMetric.is_provisional ? L.t.paid.provisional : stopped ? L.t.paid.shownTo(latestPt.year) : undefined;
    return L.t.flip.fact.openingsHeadline({
      rose: L.f.num(chart.rose),
      total: L.f.num(chart.rows.length),
      all: chart.rose === chart.rows.length,
      ten,
      inCountry: forms.in,
      value: heroText,
      dir: dirPhrase(L, nowRounded, wasRounded, wasText, tone),
      caveat,
    });
  };

  return { model, factFor };
}

export type CountryAgeSlice = "15-24" | "25-34" | "15-34";

/** Build model + synced Fact-Check text generator for "Jobs in your country" head-count slices. */
export function buildJobCountryFlipModel(
  L: Lang,
  data: StepFile,
  about: About,
  iso: string,
  slice: CountryAgeSlice,
): { model: FlipCardMetricModel; factFor: (scrubbedIdx: number | null) => string } {
  const polarity: Polarity = "higher_is_worse";
  const name = nameOf(L, iso);
  const forms = country(L, iso);
  const first = firstAge(data, "jobless_per_1000", iso);
  const youngSeries = seriesFor(data, "jobless_people", iso);
  const olderSeries = seriesFor(data, "jobless_people_25_34", iso);
  const agesRaw = slice === "15-24" ? `${first}–24` : slice === "25-34" ? "25–34" : `${first}–34`;
  const ages = joined(agesRaw);
  const subtitle = L.t.flip.subtitles.heads(ages);

  // Build same-period yearly points using comparable series only (matching countryChart rules).
  const sYoung = youngSeries?.comparable ? youngSeries : undefined;
  const sOlder = olderSeries?.comparable ? olderSeries : undefined;
  const activeSeries = slice === "15-24" ? [sYoung] : slice === "25-34" ? [sOlder] : [sYoung, sOlder];
  const validSeries = activeSeries.filter((x): x is NonNullable<typeof x> => !!x);
  const hasFull = slice === "15-34" ? !!(sYoung && sOlder) : validSeries.length === 1;
  const maxYear = hasFull ? Math.max(...validSeries.flatMap((s) => s.points.map((p) => p.year))) : PERSON.year;

  const points: FlipCardPoint[] = [];
  if (hasFull) {
    const youngMap = new Map((sYoung?.points ?? []).map((p) => [p.year, p]));
    const olderMap = new Map((sOlder?.points ?? []).map((p) => [p.year, p]));
    const baseY = slice === "15-24" ? youngMap.get(PERSON.year) : slice === "25-34" ? olderMap.get(PERSON.year) : youngMap.get(PERSON.year) && olderMap.get(PERSON.year) && periodOf(youngMap.get(PERSON.year)!) === periodOf(olderMap.get(PERSON.year)!) ? youngMap.get(PERSON.year) : undefined;
    const baseVal =
      slice === "15-24"
        ? baseY ? headCount(baseY.value) : null
        : slice === "25-34"
          ? baseY ? headCount(baseY.value) : null
          : youngMap.get(PERSON.year) && olderMap.get(PERSON.year) && periodOf(youngMap.get(PERSON.year)!) === periodOf(olderMap.get(PERSON.year)!)
            ? headCount(youngMap.get(PERSON.year)!.value) + headCount(olderMap.get(PERSON.year)!.value)
            : null;
    if (baseVal !== null) {
      const breaks = new Set(validSeries.flatMap((s) => breaksSince2019(s, maxYear)));
      for (let y = PERSON.year; y <= maxYear; y++) {
        const py = youngMap.get(y);
        const po = olderMap.get(y);
        let value: number | null = null;
        let period = String(y);
        let provisional = false;
        if (slice === "15-24" && py) {
          value = headCount(py.value);
          period = periodOf(py);
          provisional = !!py.provisional;
        } else if (slice === "25-34" && po) {
          value = headCount(po.value);
          period = periodOf(po);
          provisional = !!po.provisional;
        } else if (slice === "15-34" && py && po && periodOf(py) === periodOf(po)) {
          value = headCount(py.value) + headCount(po.value);
          period = periodOf(py);
          provisional = !!(py.provisional || po.provisional);
        }
        if (value === null) {
          points.push({ year: y, period: String(y), axisLabel: String(y), readoutPeriod: String(y), value: null, formattedValue: null, deltaLabel: null, tone: "same" });
          continue;
        }
        const isBase = y === PERSON.year;
        const ptTone = polarityTone(value, baseVal, polarity, value === baseVal);
        points.push({
          year: y,
          period,
          axisLabel: shortAxisPeriod(L, period),
          readoutPeriod: capitalizeFirst(L.f.through(period)),
          value,
          formattedValue: heads(L, value),
          deltaLabel: formatPointDelta(L, value, baseVal, 0, ptTone, isBase, (d) => `${heads(L, d)} ${L.t.flip.units.people}`),
          tone: isBase ? "same" : ptTone,
          isProvisional: provisional,
          hasBreak: breaks.has(y),
        });
      }
    }
  }

  const validPoints = points.filter((p) => p.value !== null);
  const lastValid = validPoints.at(-1);
  const baseValid = points[0]?.value !== null ? points[0] : undefined;

  if (!lastValid || !baseValid || baseValid.value === null || lastValid.value === null) {
    const missingReason = L.t.job.noCountHeading(forms.object);
    const model: FlipCardMetricModel = {
      id: `job:country:${slice}:${iso}`,
      countryIso: iso,
      countryName: name,
      metric: null,
      polarity: "higher_is_worse",
      scaleMode: "zero",
      tone: "same",
      heroValue: null,
      deltaPill: null,
      subtitle,
      periodLine: "",
      missingReason,
      badges: [],
      baselineYear: PERSON.year,
      baselineValue: null,
      baselineFormatted: null,
      spanLabel: String(PERSON.year),
      chartUnitCaption: L.t.flip.chartUnits.people(ages),
      formatAxisTick: (v) => shortPeopleTick(L, v),
      formatCompactValue: (v) => shortPeopleTick(L, v),
      points: [],
      details: {
        eyebrow: `${name} · ${ages}`,
        sources: [],
        methodology: L.t.job.countryLine(L.f.when(String(PERSON.year))),
        caveats: [L.t.job.noCountEstimate(name)],
        rows: [
          { label: L.t.flip.metaLabels.ageGroup, value: ages },
          { label: L.t.flip.metaLabels.coverage, value: L.t.flip.studentsIncluded },
          { label: L.t.flip.metaLabels.updated, value: about.built ? L.f.date(about.built) : "—" },
        ],
        footerContext: `${name} · ${L.t.job.tabs.yourCountry} · ${ages}`,
      },
      report: {
        countryIso: iso,
        countryName: name,
        place: "jobs-your-country",
        contextLabel: `${L.t.job.tabs.yourCountry} · ${ages}`,
      },
    };
    return {
      model,
      factFor: () => L.t.flip.fact.countryMissing({ country: forms.subject, ages }),
    };
  }
  const sources = sourceLinksFor(L, data, about, validSeries, L.t.flip.officialSources);

  const newestMetric: Shown =
    slice === "15-24"
      ? metricOf(L, sYoung!, sYoung!.points.find((p) => p.year === lastValid.year)!)
      : slice === "25-34"
        ? metricOf(L, sOlder!, sOlder!.points.find((p) => p.year === lastValid.year)!)
        : together(
            L,
            metricOf(L, sYoung!, sYoung!.points.find((p) => p.year === lastValid.year)!),
            metricOf(L, sOlder!, sOlder!.points.find((p) => p.year === lastValid.year)!),
          );

  const heroText = lastValid.formattedValue!;
  const wasText = baseValid.formattedValue!;
  const changeRaw = changeText(
    L,
    { value: lastValid.value, places: 0, text: heroText },
    { value: baseValid.value, places: 0, text: wasText },
  );
  const gap = Math.abs(lastValid.value - baseValid.value);
  const deltaText = !gap ? L.t.common.noChange : lastValid.tone === "same" ? L.t.common.aboutSame : `${lastValid.value > baseValid.value ? "↑" : "↓"}\u00a0${heads(L, gap)}`;
  const deltaPill = formatDeltaPill(L, deltaWithUnit(deltaText || changeRaw, L.t.flip.units.people), lastValid.tone);
  const from16 = slice !== "25-34" && first === 16;
  const stopped = validSeries.some((s) => s.survey_changed);
  const badges: FlipCardBadge[] = [];
  if (newestMetric.is_estimate) badges.push({ key: "estimate", text: L.t.job.estimated, kind: "estimate" });
  if (newestMetric.is_provisional) badges.push({ key: "provisional", text: L.t.paid.provisional, kind: "provisional" });
  if (from16) badges.push({ key: "from16", text: L.t.passport.badges.from16, kind: "caveat" });
  if (stopped) badges.push({ key: "stopped", text: L.t.flip.pills.shownTo(lastValid.year), kind: "caveat" });

  const caveats: string[] = [];
  if (from16) caveats.push(L.t.job.fifteen);
  const stoppedSeries = validSeries.find((s) => s.survey_changed);
  if (stoppedSeries?.survey_changed) caveats.push(L.t.paid.group.yourCountryBroke(stoppedSeries.survey_changed, lastValid.year));
  if (stopped && validSeries.some((s) => s.coverage.source === "MoSPI")) caveats.push(L.t.job.indiaNote);
  if (newestMetric.is_estimate) caveats.push(L.t.passport.jobEstimate);
  if (newestMetric.is_provisional) caveats.push(L.t.flip.provisionalNote);

  const spanLabel = spanText(PERSON.year, lastValid.year);
  const lastPeriodLabel = capitalizeFirst(newestMetric.period_label);

  const model: FlipCardMetricModel = {
    id: `job:country:${slice}:${iso}`,
    countryIso: iso,
    countryName: name,
    metric: newestMetric,
    polarity,
    scaleMode: "zero",
    tone: lastValid.tone,
    heroValue: heroText,
    heroUnit: L.t.flip.units.people,
    cardSubtitle: L.t.flip.heroWho.heads(ages),
    deltaPill,
    subtitle,
    ...periodFieldsWithBaseline(L, newestMetric.period_label, `${wasText} ${L.t.flip.units.people}`),
    badges,
    baselineYear: PERSON.year,
    baselineValue: baseValid.value,
    baselineFormatted: wasText,
    spanLabel,
    chartUnitCaption: L.t.flip.chartUnits.people(ages),
    formatAxisTick: (v) => shortPeopleTick(L, v),
    formatCompactValue: (v) => shortPeopleTick(L, v),
    points,
    details: {
      eyebrow: `${name} · ${ages}`,
      sources,
      methodology: L.t.job.countryLine(L.f.when(lastValid.period)),
      caveats,
      rows: [
        { label: L.t.flip.metaLabels.ageGroup, value: ages },
        { label: L.t.flip.metaLabels.coverage, value: L.t.flip.studentsIncluded },
        { label: L.t.flip.metaLabels.baseline, value: wasText },
        { label: lastPeriodLabel, value: heroText },
        { label: L.t.flip.metaLabels.status, value: newestMetric.is_estimate ? capitalizeFirst(L.t.job.estimated) : newestMetric.is_provisional ? capitalizeFirst(L.t.paid.provisional) : L.t.flip.statusOfficial },
        { label: L.t.flip.metaLabels.updated, value: about.built ? L.f.date(about.built) : newestMetric.period_label },
      ],
      footerContext: `${name} · ${L.t.job.tabs.yourCountry} · ${ages}`,
    },
    report: {
      countryIso: iso,
      countryName: name,
      place: "jobs-your-country",
      contextLabel: `${L.t.job.tabs.yourCountry} · ${ages}`,
      periodLabel: lastPeriodLabel,
    },
    onShare: async (extra) =>
      shareCountryTicket(extra, {
        kicker: `01 ${L.t.pages.job}`,
        badge: `${L.f.through(lastValid.period)} ${L.t.common.since2019}`,
        country: name,
        value: heroText,
        delta: deltaPill ?? "",
        line: buildTicketLine(L, [
          `${heroText} ${subtitle}`,
          L.t.flip.baselineShort(PERSON.year, wasText),
          newestMetric.is_estimate && L.t.passport.jobEstimate,
          from16 && L.t.job.fifteen,
          stopped && L.t.passport.ticket.broke(lastValid.year),
          newestMetric.is_provisional && L.t.flip.provisionalNote,
        ]),
        caption: L.t.flip.chartUnits.people(ages),
        tone: lastValid.tone,
        scaleMode: "zero",
        startYear: PERSON.year,
        endYear: L.f.through(lastValid.period),
        years: points.map((p) => p.value),
        level: lastValid.tone === "same",
        printValue: (v) => heads(L, v),
        tiles: [
          { name: L.t.flip.metaLabels.baseline, value: wasText, line: String(PERSON.year) },
          { name: L.t.flip.metaLabels.ageGroup, value: ages, line: L.t.flip.studentsIncluded },
          { name: L.t.flip.metaLabels.latest, value: shortAxisPeriod(L, lastValid.period), line: lastPeriodLabel },
        ],
        brand: L.t.site.name,
        footer: L.t.site.line(L.f.num(data.countries.length)),
      }),
  };

  const factFor = (scrubbedIdx: number | null): string => {
    const pt = scrubbedIdx !== null && points[scrubbedIdx]?.value !== null ? points[scrubbedIdx] : lastValid;
    const isBase = pt.year === PERSON.year;
    return L.t.flip.fact.countryHeadline({
      inCountry: forms.in,
      value: pt.formattedValue!,
      ages,
      when: L.f.when(pt.period),
      dir: dirFromBase(L, pt.value!, baseValid.value!, wasText, pt.tone),
      isBase,
    });
  };

  return { model, factFor };
}

/** Check `readMetric` re-export convenience for Phase 2 builders. */
export { readMetric };

export * from "./flipCardPaid";
