/**
 * Phase 2 Flip Card builders for Pay & living (Pay, Inflation, Renting, My pay) and Own a home
 * (Buying loan/price slices, Can I buy?), plus the 18-country home-price comparison chart.
 */
import { joined } from "../i18n/format";
import type { Lang } from "../i18n/lang";
import type { PriceChecks, StepFile } from "./data";
import { PERSON } from "./example";
import type { Place } from "./feedback";
import { cityHomes } from "./figures";
import {
  buildTicketLine,
  capitalizeFirst,
  dirFromBase,
  dirPhrase,
  formatDeltaPill,
  formatPointDelta,
  periodFieldsWithBaseline,
  readMetric,
  shortAxisPeriod,
  sourceLinksFor,
  spanText,
  type FlipCardBadge,
  type FlipCardMetricModel,
  type FlipCardPoint,
  type FlipCardSourceLink,
  type Polarity,
} from "./flipCard";
import { metricAt, shown, together, type Shown } from "./metric";
import { roundEnd } from "./scale";
import { shareCountryTicket } from "./shareTicket";
import {
  MEASURE,
  basket,
  changeChart,
  code,
  inWords,
  payCut,
  periodFor,
  plain,
  priceSteps,
  priceTone,
  priceYears,
  priceYearsOfPay,
  sides,
  sum,
  urbanPay,
  whoseShort,
  type ChangeRow,
} from "./step3";
import { breaksSince2019, country, nameOf, periodOf, pointAt, round, seriesFor, type About, type Comparison, type Tone } from "./story";
import { direction, pairTone, shareNow, verdictFor, type Basis, type Group } from "./verdict";

export type BuySlice = "loan" | "price";

export interface BuyPriceChartResult {
  groups: { id: string; title: string; rows: ChangeRow[] }[];
  bar: (r: ChangeRow) => { now: number; was: number };
  max: number;
  line: number;
  total: number;
  up: number;
  missing: string[];
  note: string;
  whose: string;
}

const rangeText = (a: number, b: number, say: (v: number) => string) => {
  const [low, high] = [Math.min(a, b), Math.max(a, b)].map(say);
  return low === high ? low : joined(`${low}–${high}`);
};

const shortYearsDelta = (L: Lang, moved: number): string =>
  `${moved > 0 ? "↑" : "↓"}\u00a0${L.t.paid.shortYears(L.f.fixed(Math.abs(moved), 1), Math.abs(Math.abs(moved) - 1) < 0.05)}`;

const priceChangeLabel = (L: Lang, nowYrs: number, tone: Tone): string => {
  const moved = Number((nowYrs - PERSON.homeYears).toFixed(1));
  if (!moved) return L.t.common.noChange;
  if (tone === "same") return L.t.common.aboutSame;
  return shortYearsDelta(L, moved);
};

function paidSourceLinks(
  L: Lang,
  data: StepFile,
  about: About,
  series: readonly (Comparison | undefined)[],
  opts: { secondPayIso?: string; officeIso?: string } = {},
): FlipCardSourceLink[] {
  const out = sourceLinksFor(L, data, about, series, L.t.flip.officialSources);
  const seen = new Set(out.map((item) => `${item.name}|${item.url}`));
  const add = (item: FlipCardSourceLink) => {
    const key = `${item.name}|${item.url}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push(item);
  };
  if (opts.secondPayIso) {
    const second = about.secondPaySources?.[opts.secondPayIso];
    if (second) add({ name: second.name, url: second.url, subtitle: L.t.flip.officialSources, lang: L.code === "en" ? undefined : "en" });
  }
  if (opts.officeIso) {
    const office = about.officeSources?.[opts.officeIso];
    if (office) add({ name: office.name, url: office.url, subtitle: L.t.flip.officialSources });
  }
  return out
    ;
}

function statusLabelFor(L: Lang, metric: Shown): string {
  return metric.is_estimate ? capitalizeFirst(L.t.job.estimated) : metric.is_provisional ? capitalizeFirst(L.t.paid.provisional) : L.t.flip.statusOfficial;
}

function buildYearPoints(opts: {
  L: Lang;
  baselineValue: number;
  latestYear: number;
  places: 0 | 1;
  byYear: ReadonlyMap<number, { value: number; period: string; tone: Tone; provisional?: boolean }>;
  breakYears: ReadonlySet<number>;
  formatValue: (v: number) => string;
  formatAbsDiff?: (abs: number) => string;
}): FlipCardPoint[] {
  const { L, baselineValue, latestYear, places, byYear, breakYears, formatValue, formatAbsDiff } = opts;
  const baseRounded = places ? Number(baselineValue.toFixed(places)) : round(baselineValue);
  const out: FlipCardPoint[] = [];
  for (let y = PERSON.year; y <= latestYear; y++) {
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
    const isBase = y === PERSON.year;
    const rounded = places ? Number(entry.value.toFixed(places)) : round(entry.value);
    const ptTone: Tone = isBase ? "same" : entry.tone;
    out.push({
      year: y,
      period: entry.period,
      axisLabel: shortAxisPeriod(L, entry.period),
      readoutPeriod: capitalizeFirst(L.f.through(entry.period)),
      value: entry.value,
      formattedValue: formatValue(entry.value),
      deltaLabel: formatPointDelta(L, rounded, baseRounded, places, ptTone, isBase, formatAbsDiff),
      tone: ptTone,
      isProvisional: !!entry.provisional,
      hasBreak: breakYears.has(y),
    });
  }
  return out;
}

function countUnpinnedPaid(L: Lang, data: StepFile, id: "pay" | "rent" | "buy", checks: PriceChecks, rated: string[] = []) {
  const chart = changeChart(L, data, id, checks, undefined, rated);
  const rowsIn = (groupId: string) => chart.groups.find((g) => g.id === groupId)?.rows.filter((r) => !r.second).length ?? 0;
  return { up: rowsIn("up"), down: rowsIn("down"), total: chart.total };
}

function paidBadges(
  L: Lang,
  opts: {
    metric: Shown;
    isSplit: boolean;
    isUrban: boolean;
    isStopped: boolean;
    year: number;
    isPriceOnly?: boolean;
    secondThrough?: string;
    hasOtherCount: boolean;
  },
): FlipCardBadge[] {
  const badges: FlipCardBadge[] = [];
  if (opts.metric.is_estimate) badges.push({ key: "estimate", text: L.t.job.estimated, kind: "estimate" });
  if (opts.metric.is_provisional) badges.push({ key: "provisional", text: L.t.paid.provisional, kind: "provisional" });
  if (opts.isSplit) badges.push({ key: "split", text: L.t.flip.pills.splitCounts, kind: "caveat" });
  if (opts.isUrban) badges.push({ key: "urban", text: L.t.flip.pills.urbanOnly, kind: "caveat" });
  if (opts.isStopped) badges.push({ key: "stopped", text: L.t.flip.pills.shownTo(opts.year), kind: "caveat" });
  if (opts.isPriceOnly) badges.push({ key: "priceOnly", text: L.t.flip.pills.priceOnly, kind: "caveat" });
  if (opts.secondThrough) badges.push({ key: "secondPeriod", text: L.t.passport.badges.secondPeriod(L.f.brief(opts.secondThrough)), kind: "caveat" });
  if (opts.hasOtherCount) badges.push({ key: "otherCount", text: L.t.passport.badges.otherCount, kind: "caveat" });
  return badges;
}

function paidCaveats(
  L: Lang,
  opts: {
    note?: string;
    metric: Shown;
    otherResult?: string;
    secondThrough?: string;
    breakYears: ReadonlySet<number>;
    countryName: string;
    /** "in Spain": a survey change is said of this country, in a sentence. */
    countryIn: string;
    extra?: readonly string[];
  },
): string[] {
  const out: string[] = [];
  if (opts.note) out.push(opts.note);
  if (opts.metric.is_estimate) out.push(L.t.passport.jobEstimate);
  if (opts.otherResult) out.push(L.t.passport.otherCount(opts.otherResult));
  if (opts.secondThrough) out.push(L.t.passport.secondPeriod(L.f.named(opts.secondThrough)));
  if (opts.breakYears.size > 0) out.push(L.t.job.surveyChangedHere(opts.countryIn));
  if (opts.metric.is_provisional) out.push(L.t.paid.provisionalNote);
  if (opts.extra) out.push(...opts.extra);
  return out;
}

function urbanPriceTitle(L: Lang, title: string): string {
  const { group } = L.t.paid;
  return title === group.yourCountryPriceOnly
    ? group.yourCountryPriceOnlyUrban
    : title === group.yourCountryNoRate
      ? group.yourCountryNoRateUrban
      : `${title} · ${L.t.paid.urbanOnly}`;
}

function mineSummary(L: Lang, data: StepFile, id: "pay" | "rent" | "buy", checks: PriceChecks, iso: string, rated: string[] = []) {
  const mine = changeChart(L, data, id, checks, iso, rated).groups.find((g) => g.id === "mine");
  const allMineRows = mine?.rows ?? [];
  const rows = allMineRows.filter((r) => r.pay !== null);
  const other = allMineRows.find((r) => r.pay === null);
  if (!mine || !rows.length) return null;
  const [first, second] = rows;
  const verdict = verdictFor(data, checks, iso, id, rated);
  if (!verdict) return null;
  const plainTitle = mine.title === L.t.common.yourCountry;
  const isUrban = !!first.urban;
  const isStopped = !!first.stopped;
  const isSplit = verdict.status === "split" || !!first.differ;
  const same = first.priceOnly ? verdict.status !== "split" : !second || first.result === second.result;
  const secondThrough = !same && second && second.through !== first.through ? second.through : undefined;
  const metric = !same && second ? together(L, first.metric, second.metric) : first.metric;
  const baseNote = plainTitle ? undefined : isUrban && first.priceOnly ? urbanPriceTitle(L, mine.title) : mine.title;
  const cut = isStopped ? payCut(data, iso) : null;
  const note =
    isStopped && first.priceOnly && cut !== null
      ? [baseNote, L.t.paid.group.broke(cut, first.year)].filter(Boolean).join(" · ")
      : baseNote;
  return {
    mine,
    first,
    second,
    other,
    hasSecondRow: allMineRows.some((r) => r.second),
    verdict,
    isUrban,
    isStopped,
    isSplit,
    same,
    secondThrough,
    metric,
    note,
    firstWho: first.who?.split(" · ")[0] ?? whoseShort(L, data, iso),
  };
}

/** Build Flip Card model + synced Fact-Check text for "Pay" (and "My pay"). */
export function buildPayFlipModel(
  L: Lang,
  data: StepFile,
  checks: PriceChecks,
  about: About,
  iso: string,
  place: Place = "pay",
): { model: FlipCardMetricModel; factFor: (scrubbedIdx: number | null) => string } {
  const polarity: Polarity = "higher_is_better";
  const name = nameOf(L, iso);
  const forms = country(L, iso);
  const currencyCode = code(iso);
  const info = mineSummary(L, data, "pay", checks, iso);
  const counts = countUnpinnedPaid(L, data, "pay", checks);

  if (!info) {
    const missingReason = L.t.common.noFigureFor(name);
    const who = whoseShort(L, data, iso);
    return {
      model: {
        id: `paid:pay:${iso}:${place}`,
        countryIso: iso,
        countryName: name,
        metric: null,
        polarity,
        scaleMode: "anchored",
        tone: "same",
        heroValue: null,
        deltaPill: null,
        subtitle: L.t.flip.subtitles.pay(sum(L, iso, PERSON.pay), who),
        periodLine: "",
        missingReason,
        badges: [],
        baselineYear: PERSON.year,
        baselineValue: PERSON.pay,
        baselineFormatted: plain(L, PERSON.pay),
        spanLabel: String(PERSON.year),
        chartUnitCaption: L.t.flip.chartUnits.pay(currencyCode, who),
        formatAxisTick: (v) => L.f.num(round(v)),
        points: [],
        details: {
          eyebrow: `${name} · ${currencyCode} · ${who}`,
          sources: [],
          methodology: L.t.passport.meaning.pay,
          caveats: [missingReason],
          rows: [
            { label: L.t.flip.metaLabels.currency, value: currencyCode },
            { label: L.t.flip.metaLabels.payGroup, value: who },
            { label: L.t.flip.metaLabels.updated, value: about.built ? L.f.date(about.built) : "—" },
          ],
          footerContext: `${name} · ${L.t.paid.tabs.pay}`,
        },
        report: { countryIso: iso, countryName: name, place, contextLabel: L.t.paid.tabs.pay },
      },
      factFor: () => missingReason,
    };
  }

  const { first, second, other, hasSecondRow, verdict, isUrban, isStopped, isSplit, same, secondThrough, metric, note, firstWho } = info;
  const heroRaw = !same && second ? L.t.passport.either(first.result, second.result) : first.result;
  const heroValue = capitalizeFirst(heroRaw);
  /** "€12 left", "€49 short", "nothing left": the same words as the front and the rows. */
  const leftText = (v: number) => (round(v) === 0 ? L.t.paid.nothingLeft : (v > 0 ? L.t.paid.left : L.t.paid.short_)(sum(L, iso, Math.abs(round(v)))));
  const subtitle = L.t.flip.subtitles.pay(sum(L, iso, PERSON.pay), firstWho);
  const latestSides = sides(data, MEASURE.cpi, iso, verdict.period);
  const cpiPct = latestSides ? Math.round(latestSides.cost - 100) : null;
  const cpiLabel = !isSplit && cpiPct !== null && cpiPct >= 10 ? L.f.percentOf(L.f.int(cpiPct)) : null;
  const deltaPill = isSplit
    ? L.t.flip.pills.splitCounts
    : cpiLabel && verdict.tone === "same"
      ? L.t.flip.keptPaceHighInflation(cpiLabel)
      : !same
        ? null
        : verdict.tone === "same"
          ? first.off === 0
            ? L.t.common.sameAs2019
            : L.t.common.aboutSame
          : (() => {
              const realPct = latestSides ? round((100 * latestSides.pay) / latestSides.cost - 100) : round((100 * first.off) / PERSON.pay);
              // Says what rose: "Pay up 21% after prices · Easier", never a bare percentage.
              return formatDeltaPill(L, capitalizeFirst(L.t.paid.payAfterPrices(realPct > 0, L.f.percentOf(L.f.int(Math.abs(realPct))))), verdict.tone);
            })();
  const secondaryLine =
    same && first.pay !== null && first.cost !== null
      ? `${L.t.paid.earns} ${sum(L, iso, first.pay)} · ${L.t.paid.pay.costShort} ${sum(L, iso, first.cost)}`
      : undefined;

  const paySeries = seriesFor(data, MEASURE.pay, iso);
  const cpiSeries = seriesFor(data, MEASURE.cpi, iso);
  const ratioSeries = seriesFor(data, MEASURE.real, iso);
  const breakYears = new Set([...breaksSince2019(paySeries, verdict.year), ...breaksSince2019(cpiSeries, verdict.year)]);
  const byYear = new Map<number, { value: number; period: string; tone: Tone; provisional?: boolean }>();
  for (let y = PERSON.year; y <= verdict.year; y++) {
    const period = y === verdict.year ? verdict.period : periodFor(data, iso, "pay", y)?.period;
    if (!period || !period.startsWith(String(y))) continue;
    const beside = sides(data, MEASURE.cpi, iso, period);
    if (!beside) continue;
    // Money left after the same living costs, as the front says it: rounded pay less rounded costs, 0 in 2019.
    const value = round((PERSON.pay * beside.pay) / 100) - round((PERSON.pay * beside.cost) / 100);
    const provisional = !!(pointAt(ratioSeries, period)?.provisional || pointAt(paySeries, period)?.provisional || pointAt(cpiSeries, period)?.provisional);
    byYear.set(y, { value, period, tone: y === verdict.year ? verdict.tone : pairTone("costs", beside.cost, beside.pay), provisional });
  }
  const points = buildYearPoints({
    L,
    baselineValue: 0,
    latestYear: verdict.year,
    places: 0,
    byYear,
    breakYears,
    formatValue: leftText,
    formatAbsDiff: (d) => sum(L, iso, d),
  });

  const badges = paidBadges(L, { metric, isSplit: deltaPill === L.t.flip.pills.splitCounts ? false : isSplit, isUrban, isStopped, year: first.year, secondThrough, hasOtherCount: !!other });
  const caveats = paidCaveats(L, { note, metric, otherResult: other?.result, secondThrough, breakYears, countryName: name, countryIn: country(L, iso).in });
  const sources = paidSourceLinks(L, data, about, [paySeries, cpiSeries], {
    secondPayIso: hasSecondRow ? iso : undefined,
  });

  const spanLabel = spanText(PERSON.year, verdict.year);
  const lastPeriodLabel = capitalizeFirst(metric.period_label);
  const baselineFormatted = leftText(0);
  // In 2019 the example's pay just covered its bills: said so, never "unchanged from nothing left".
  const coveredIn2019 = L.t.flip.baselineShort(PERSON.year, L.t.paid.justCovered(sum(L, iso, PERSON.pay)));
  // Euro-area pay follows the official index of pay per hour worked: the example keeps the same hours.
  const hourly = !!paySeries?.source_ids.includes("eurostat_lci");
  if (hourly) caveats.push(L.t.paid.hourlyIndex);
  const shortPeriod = shortAxisPeriod(L, verdict.period);
  // The card's own line, as a worked example: "Imagine you earned €1,000 a month in 2019. Today that pay leaves €12 more…".
  const cardSubtitle = same && !isSplit && first.pay !== null && first.cost !== null ? `${L.t.flip.worked.pay(sum(L, iso, PERSON.pay), sum(L, iso, Math.abs(round(first.off))), Math.sign(round(first.off)) as -1 | 0 | 1, hourly).replace(/[.।]$/, "")} · ${firstWho}` : undefined;

  const model: FlipCardMetricModel = {
    id: `paid:pay:${iso}:${place}`,
    countryIso: iso,
    countryName: name,
    metric,
    polarity,
    scaleMode: "anchored",
    tone: verdict.tone,
    heroValue,
    cardSubtitle,
    deltaPill,
    subtitle,
    ...periodFieldsWithBaseline(L, metric.period_label, L.t.paid.justCovered(sum(L, iso, PERSON.pay))),
    secondaryLine,
    badges,
    baselineYear: PERSON.year,
    baselineValue: 0,
    baselineFormatted,
    spanLabel,
    chartUnitCaption: `${L.t.paid.pay.right} · ${firstWho}`,
    minSpread: 200,
    formatAxisTick: (v) => L.f.num(round(v)),
    points,
    details: {
      eyebrow: `${name} · ${currencyCode} · ${firstWho}`,
      sources,
      methodology: L.t.passport.meaning.pay,
      caveats,
      rows: [
        { label: L.t.flip.metaLabels.currency, value: currencyCode },
        { label: L.t.flip.metaLabels.payGroup, value: firstWho },
        { label: L.t.flip.metaLabels.baseline, value: L.t.paid.justCovered(sum(L, iso, PERSON.pay)) },
        { label: lastPeriodLabel, value: heroValue },
        { label: L.t.flip.metaLabels.status, value: statusLabelFor(L, metric) },
        { label: L.t.flip.metaLabels.updated, value: about.built ? L.f.date(about.built) : lastPeriodLabel },
      ],
      footerContext: `${name} · ${L.t.paid.tabs.pay}`,
    },
    report: { countryIso: iso, countryName: name, place, contextLabel: L.t.paid.tabs.pay, periodLabel: lastPeriodLabel },
    onShare: async (extra) =>
      shareCountryTicket(extra, {
        kicker: `02 ${L.t.pages.pay}`,
        badge: `${L.f.through(verdict.period)} ${L.t.common.since2019}`,
        country: name,
        value: heroValue,
        delta: deltaPill ?? "",
        line: buildTicketLine(L, [`${heroValue} ${subtitle}`, L.t.passport.was.pay(baselineFormatted), secondaryLine, ...caveats]),
        caption: L.t.flip.chartUnits.pay(currencyCode, firstWho),
        tone: verdict.tone,
        scaleMode: "anchored",
        startYear: PERSON.year,
        endYear: L.f.through(verdict.period),
        years: points.map((p) => p.value),
        level: verdict.tone === "same",
        printValue: leftText,
        tiles: [
          { name: L.t.flip.metaLabels.baseline, value: baselineFormatted, line: String(PERSON.year) },
          { name: L.t.flip.metaLabels.payGroup, value: firstWho, line: currencyCode },
          { name: L.t.flip.metaLabels.latest, value: shortPeriod, line: lastPeriodLabel },
        ],
        brand: L.t.site.name,
        footer: L.t.site.line(L.f.num(data.countries.length)),
      }),
  };

  const factFor = (scrubbedIdx: number | null): string => {
    if (scrubbedIdx !== null) {
      const pt = points[scrubbedIdx];
      if (pt && pt.value !== null && pt.formattedValue !== null) {
        return L.t.flip.fact.payScrubbed({
          when: L.f.when(pt.period),
          value: pt.formattedValue,
          currency: currencyCode,
          inCountry: forms.in,
          dir: coveredIn2019,
          isBase: pt.year === PERSON.year,
        });
      }
    }
    const caveat = isSplit ? L.t.flip.pills.splitCounts : isStopped ? L.t.paid.shownTo(first.year) : isUrban ? L.t.paid.urbanOnly : metric.is_provisional ? L.t.paid.provisional : undefined;
    return L.t.flip.fact.payHeadline({
      up: L.f.num(counts.up),
      down: L.f.num(counts.down),
      total: L.f.num(counts.total),
      inCountry: forms.in,
      base: inWords(L, iso, PERSON.pay),
      // What the example's pay leaves after the same living costs, when there is one answer in money.
      gap: same && first.pay !== null && first.cost !== null ? { sign: Math.sign(first.off) as -1 | 0 | 1, amount: inWords(L, iso, Math.abs(first.off)) } : null,
      result: heroRaw,
      currency: currencyCode,
      caveat,
      cpiPct: cpiLabel,
      tone: verdict.tone,
    });
  };

  return { model, factFor };
}

/** Build Flip Card model + synced Fact-Check text for "Renting". */
export function buildRentFlipModel(
  L: Lang,
  data: StepFile,
  checks: PriceChecks,
  about: About,
  iso: string,
): { model: FlipCardMetricModel; factFor: (scrubbedIdx: number | null) => string } {
  const polarity: Polarity = "higher_is_worse";
  const name = nameOf(L, iso);
  const forms = country(L, iso);
  const counts = countUnpinnedPaid(L, data, "rent", checks);
  const more = counts.down <= counts.up;
  const leadCount = more ? counts.up : counts.down;
  const info = mineSummary(L, data, "rent", checks, iso);
  const baseFormatted = L.f.percentOf(L.f.num(PERSON.rentShare));

  if (!info) {
    const who = whoseShort(L, data, iso);
    const missingReason = `${L.t.common.noFigureFor(name)} ${L.t.passport.noRentSeries}`;
    return {
      model: {
        id: `paid:rent:${iso}`,
        countryIso: iso,
        countryName: name,
        metric: null,
        polarity,
        scaleMode: "zero",
        tone: "same",
        heroValue: null,
        deltaPill: null,
        subtitle: L.t.flip.subtitles.rent(who),
        periodLine: "",
        missingReason,
        badges: [],
        baselineYear: PERSON.year,
        baselineValue: PERSON.rentShare,
        baselineFormatted: baseFormatted,
        baselineExample: true,
        spanLabel: String(PERSON.year),
        chartUnitCaption: L.t.flip.chartUnits.rent(who),
        formatAxisTick: (v) => L.f.percentOf(L.f.num(round(v))),
        points: [],
        details: {
          eyebrow: `${name} · ${L.t.paid.tabs.renting}`,
          sources: [],
          methodology: L.t.passport.meaning.rent,
          caveats: [missingReason],
          rows: [
            { label: L.t.flip.metaLabels.currency, value: code(iso) },
            { label: L.t.flip.metaLabels.payGroup, value: who },
            { label: L.t.flip.metaLabels.updated, value: about.built ? L.f.date(about.built) : "—" },
          ],
          footerContext: `${name} · ${L.t.paid.tabs.renting}`,
        },
        report: { countryIso: iso, countryName: name, place: "renting", contextLabel: L.t.paid.tabs.renting },
      },
      factFor: () =>
        L.t.flip.fact.rentMissing({
          leadCount: L.f.num(leadCount),
          total: L.f.num(counts.total),
          more,
          country: forms.subject,
        }),
    };
  }

  const { first, second, other, hasSecondRow, verdict, isUrban, isStopped, isSplit, same, secondThrough, metric, note, firstWho } = info;
  const heroValue = !same && second ? L.t.passport.either(first.result, second.result) : first.result;
  const subtitle = L.t.flip.subtitles.rent(firstWho);
  const deltaPill = isSplit ? L.t.flip.pills.splitCounts : !same ? null : formatDeltaPill(L, first.changeLong ?? first.change, verdict.tone);
  const paySeries = seriesFor(data, MEASURE.pay, iso);
  const rentSeries = seriesFor(data, MEASURE.rentIndex, iso);
  const ratioSeries = seriesFor(data, MEASURE.rent, iso);
  const breakYears = new Set([...breaksSince2019(paySeries, verdict.year), ...breaksSince2019(rentSeries, verdict.year)]);

  const byYear = new Map<number, { value: number; period: string; tone: Tone; provisional?: boolean }>();
  for (let y = PERSON.year; y <= verdict.year; y++) {
    const period = y === verdict.year ? verdict.period : periodFor(data, iso, "rent", y)?.period;
    if (!period || !period.startsWith(String(y))) continue;
    const beside = sides(data, MEASURE.rentIndex, iso, period);
    if (!beside) continue;
    const value = shareNow("rent", beside.cost, beside.pay);
    const provisional = ratioSeries
      ? !!(pointAt(ratioSeries, period)?.provisional || pointAt(paySeries, period)?.provisional || pointAt(rentSeries, period)?.provisional)
      : !!(pointAt(paySeries, period)?.provisional || pointAt(rentSeries, period)?.provisional);
    byYear.set(y, { value, period, tone: y === verdict.year ? verdict.tone : pairTone("rent", beside.cost, beside.pay), provisional });
  }
  const points = buildYearPoints({
    L,
    baselineValue: PERSON.rentShare,
    latestYear: verdict.year,
    places: 0,
    byYear,
    breakYears,
    formatValue: (v) => L.f.percentOf(L.f.int(v)),
    formatAbsDiff: (abs) => L.t.paid.pointsLong(L.f.int(abs), abs === 1),
  });

  const badges = paidBadges(L, { metric, isSplit: deltaPill === L.t.flip.pills.splitCounts ? false : isSplit, isUrban, isStopped, year: first.year, secondThrough, hasOtherCount: !!other });
  const caveats = paidCaveats(L, {
    note,
    metric,
    otherResult: other?.result,
    secondThrough,
    breakYears,
    countryName: name, countryIn: country(L, iso).in,
    extra: [L.t.paid.rentNote],
  });
  const sources = paidSourceLinks(L, data, about, [paySeries, rentSeries], {
    secondPayIso: hasSecondRow ? iso : undefined,
  });

  const spanLabel = spanText(PERSON.year, verdict.year);
  const lastPeriodLabel = capitalizeFirst(metric.period_label);
  const latestVal = byYear.get(verdict.year)?.value ?? PERSON.rentShare;
  const currencyCode = code(iso);
  // The card's own line, in money: "€270 of every €1,000 of pay goes on rent, down from €300 in 2019".
  const cardSubtitle = same && !isSplit ? `${L.t.flip.worked.rent(sum(L, iso, round(latestVal) * 10), sum(L, iso, 1000), sum(L, iso, PERSON.rentShare * 10), round(latestVal) === PERSON.rentShare ? null : round(latestVal) > PERSON.rentShare)} · ${firstWho}` : undefined;

  const model: FlipCardMetricModel = {
    id: `paid:rent:${iso}`,
    countryIso: iso,
    countryName: name,
    metric,
    polarity,
    scaleMode: "zero",
    tone: verdict.tone,
    heroValue,
    cardSubtitle,
    deltaPill,
    subtitle,
    ...periodFieldsWithBaseline(L, metric.period_label, baseFormatted, "rent"),
    secondaryLine: L.t.paid.rentNote,
    badges,
    baselineYear: PERSON.year,
    baselineValue: PERSON.rentShare,
    baselineFormatted: baseFormatted,
    baselineExample: true,
    spanLabel,
    chartUnitCaption: L.t.flip.chartUnits.rent(firstWho),
    formatAxisTick: (v) => L.f.percentOf(L.f.num(round(v))),
    points,
    details: {
      eyebrow: `${name} · ${currencyCode} · ${firstWho}`,
      sources,
      methodology: L.t.passport.meaning.rent,
      caveats,
      rows: [
        { label: L.t.flip.metaLabels.currency, value: currencyCode },
        { label: L.t.flip.metaLabels.payGroup, value: firstWho },
        { label: L.t.flip.metaLabels.baseline, value: baseFormatted },
        { label: lastPeriodLabel, value: heroValue },
        { label: L.t.flip.metaLabels.status, value: statusLabelFor(L, metric) },
        { label: L.t.flip.metaLabels.updated, value: about.built ? L.f.date(about.built) : lastPeriodLabel },
      ],
      footerContext: `${name} · ${L.t.paid.tabs.renting}`,
    },
    report: { countryIso: iso, countryName: name, place: "renting", contextLabel: L.t.paid.tabs.renting, periodLabel: lastPeriodLabel },
    onShare: async (extra) =>
      shareCountryTicket(extra, {
        kicker: `02 ${L.t.pages.pay}`,
        badge: `${L.f.through(verdict.period)} ${L.t.common.since2019}`,
        country: name,
        value: heroValue,
        delta: deltaPill ?? "",
        line: buildTicketLine(L, [`${heroValue} ${subtitle}`, L.t.passport.was.rent(baseFormatted), ...caveats]),
        caption: L.t.flip.chartUnits.rent(firstWho),
        tone: verdict.tone,
        scaleMode: "zero",
        startYear: PERSON.year,
        endYear: L.f.through(verdict.period),
        years: points.map((p) => p.value),
        level: verdict.tone === "same",
        printValue: (v) => L.f.percentOf(L.f.num(round(v))),
        tiles: [
          { name: L.t.flip.metaLabels.baseline, value: baseFormatted, line: String(PERSON.year) },
          { name: L.t.flip.metaLabels.payGroup, value: firstWho, line: currencyCode },
          { name: L.t.flip.metaLabels.latest, value: shortAxisPeriod(L, verdict.period), line: lastPeriodLabel },
        ],
        brand: L.t.site.name,
        footer: L.t.site.line(L.f.num(data.countries.length)),
      }),
  };

  const factFor = (scrubbedIdx: number | null): string => {
    if (scrubbedIdx !== null) {
      const pt = points[scrubbedIdx];
      if (pt && pt.value !== null && pt.formattedValue !== null) {
        return L.t.flip.fact.rentScrubbed({
          when: L.f.when(pt.period),
          value: pt.formattedValue,
          inCountry: forms.in,
          dir: dirFromBase(L, round(pt.value), PERSON.rentShare, baseFormatted, pt.tone),
          isBase: pt.year === PERSON.year,
        });
      }
    }
    const caveat = isSplit ? L.t.flip.pills.splitCounts : isUrban ? L.t.paid.urbanOnly : isStopped ? L.t.paid.shownTo(first.year) : metric.is_provisional ? L.t.paid.provisional : undefined;
    return L.t.flip.fact.rentHeadline({
      leadCount: L.f.num(leadCount),
      total: L.f.num(counts.total),
      more,
      inCountry: forms.in,
      value: heroValue,
      dir: dirPhrase(L, round(latestVal), PERSON.rentShare, baseFormatted, verdict.tone),
      caveat,
    });
  };

  return { model, factFor };
}

/** Build Flip Card model + synced Fact-Check text for "Inflation" (costs & counts views). */
export function buildInflationFlipModel(
  L: Lang,
  data: StepFile,
  checks: PriceChecks,
  about: About,
  iso: string,
  view: "costs" | "countries",
): { model: FlipCardMetricModel; factFor: (scrubbedIdx: number | null) => string } {
  const polarity: Polarity = "higher_is_worse";
  const name = nameOf(L, iso);
  const forms = country(L, iso);
  const currencyCode = code(iso);
  const latestYear = priceYears(data, iso).at(-1)!;
  const steps = priceSteps(L, data, iso, PERSON.year, latestYear);
  const end = steps.at(-1)!;
  const office = checks.countries.find((c) => c.iso3 === iso)!;
  const ask = basket(L, office);
  const rentCounted = ask.rows.find((r) => r.id === "rent")!.counted;
  const homeStated = ask.rows.find((r) => r.id === "buy")!.counted !== "unknown";

  const cpiSeries = seriesFor(data, MEASURE.cpi, iso);
  const breakYears = new Set(breaksSince2019(cpiSeries, latestYear));
  const byYear = new Map(steps.map((step) => [step.year, { value: step.cost, period: step.through, tone: step.tone, provisional: step.metric.is_provisional }]));
  const baselineFormatted = sum(L, iso, PERSON.pay);
  const heroValue = sum(L, iso, end.cost);
  // Rounded once from the unrounded figure, as the Pay card rounds the same rise: never 24% there and 25% here.
  const pct = Math.round((100 * (end.exact - PERSON.pay)) / PERSON.pay);
  const deltaPill =
    end.tone === "same"
      ? end.cost === PERSON.pay
        ? L.t.common.sameAs2019
        : L.t.common.aboutSame
      : formatDeltaPill(L, `${pct > 0 ? "↑" : "↓"}\u00a0${L.f.percentOf(L.f.int(Math.abs(pct)))}`, end.tone);
  const points = buildYearPoints({
    L,
    baselineValue: PERSON.pay,
    latestYear,
    places: 0,
    byYear,
    breakYears,
    formatValue: (v) => sum(L, iso, v),
    formatAbsDiff: (d) => sum(L, iso, d),
  });

  const badges: FlipCardBadge[] = [];
  if (end.metric.is_estimate) badges.push({ key: "estimate", text: L.t.job.estimated, kind: "estimate" });
  if (end.metric.is_provisional) badges.push({ key: "provisional", text: L.t.paid.provisional, kind: "provisional" });
  const caveats: string[] = [];
  if (ask.people.length) caveats.push(L.t.inflation.alsoLeaves(forms.subject, ask.people[0]));
  if (breakYears.size > 0) caveats.push(L.t.job.surveyChangedHere(country(L, iso).in));
  if (end.metric.is_provisional) caveats.push(L.t.paid.provisionalNote);

  const sources = paidSourceLinks(L, data, about, [cpiSeries], {
    officeIso: iso,
  });

  const subtitle = L.t.flip.subtitles.inflation(sum(L, iso, PERSON.pay));
  const spanLabel = spanText(PERSON.year, latestYear);
  const lastPeriodLabel = capitalizeFirst(end.metric.period_label);
  const baseWords = inWords(L, iso, PERSON.pay);
  const endWords = inWords(L, iso, end.cost);

  const model: FlipCardMetricModel = {
    id: `paid:inflation:${view}:${iso}`,
    countryIso: iso,
    countryName: name,
    metric: end.metric,
    polarity,
    scaleMode: "anchored",
    tone: end.tone,
    heroValue,
    deltaPill,
    subtitle,
    ...periodFieldsWithBaseline(L, end.metric.period_label, baselineFormatted),
    badges,
    baselineYear: PERSON.year,
    baselineValue: PERSON.pay,
    baselineFormatted,
    spanLabel,
    chartUnitCaption: L.t.flip.chartUnits.inflation(sum(L, iso, PERSON.pay)),
    formatAxisTick: (v) => L.f.num(round(v)),
    points,
    details: {
      eyebrow: `${name} · ${currencyCode} · ${office.office}`,
      sources,
      methodology: view === "countries" ? L.t.inflation.countsLine : L.t.inflation.costsLine(baseWords, PERSON.year, homeStated),
      caveats,
      rows: [
        { label: L.t.flip.metaLabels.currency, value: currencyCode },
        { label: L.t.flip.metaLabels.basket, value: office.office },
        { label: L.t.flip.metaLabels.baseline, value: baselineFormatted },
        { label: lastPeriodLabel, value: heroValue },
        { label: L.t.flip.metaLabels.status, value: statusLabelFor(L, end.metric) },
        { label: L.t.flip.metaLabels.updated, value: about.built ? L.f.date(about.built) : lastPeriodLabel },
      ],
      footerContext: `${name} · ${L.t.paid.tabs.inflation}`,
    },
    report: { countryIso: iso, countryName: name, place: "inflation", contextLabel: L.t.paid.tabs.inflation, periodLabel: lastPeriodLabel },
    onShare: async (extra) =>
      shareCountryTicket(extra, {
        kicker: `02 ${L.t.pages.pay}`,
        badge: `${L.f.through(end.through)} ${L.t.common.since2019}`,
        country: name,
        value: heroValue,
        delta: deltaPill ?? "",
        line: buildTicketLine(L, [`${heroValue} ${subtitle}`, L.t.flip.baselineShort(PERSON.year, baselineFormatted), ...caveats]),
        caption: L.t.flip.chartUnits.inflation(sum(L, iso, PERSON.pay)),
        tone: end.tone,
        scaleMode: "anchored",
        startYear: PERSON.year,
        endYear: L.f.through(end.through),
        years: points.map((p) => p.value),
        level: end.tone === "same",
        printValue: (v) => sum(L, iso, v),
        tiles: [
          { name: L.t.flip.metaLabels.baseline, value: baselineFormatted, line: String(PERSON.year) },
          { name: L.t.flip.metaLabels.basket, value: office.office, line: currencyCode },
          { name: L.t.flip.metaLabels.latest, value: shortAxisPeriod(L, end.through), line: lastPeriodLabel },
        ],
        brand: L.t.site.name,
        footer: L.t.site.line(L.f.num(data.countries.length)),
      }),
  };

  const factFor = (scrubbedIdx: number | null): string => {
    if (scrubbedIdx !== null) {
      const pt = points[scrubbedIdx];
      if (pt && pt.value !== null && pt.formattedValue !== null) {
        return L.t.flip.fact.inflationCostsScrubbed({
          when: L.f.when(pt.period),
          cost: inWords(L, iso, pt.value),
          base: baseWords,
          inCountry: forms.in,
          dir: dirFromBase(L, round(pt.value), PERSON.pay, baselineFormatted, pt.tone),
          isBase: pt.year === PERSON.year,
        });
      }
    }
    if (view === "countries") {
      return L.t.flip.fact.inflationCountsHeadline({
        inCountry: forms.in,
        rentUrbanOnly: rentCounted === "part",
        homeStated,
      });
    }
    return L.t.flip.fact.inflationCostsHeadline({
      inCountry: forms.in,
      base: baseWords,
      cost: endWords,
      when: L.f.when(end.through),
    });
  };

  return { model, factFor };
}

interface PriceEntry {
  iso: string;
  group: Group;
  tone: Tone;
  period: string;
  year: number;
  nowYrs: number;
  housePay: number;
  houseIdx: number;
  metric: Shown;
  isUrban: boolean;
  isStopped: boolean;
  isSplit: boolean;
  second?: {
    who: string;
    period: string;
    year: number;
    pay: number | null;
    nowYrs: number | null;
    result: string;
    metric: Shown;
    otherYears?: boolean;
  };
}

function priceEntryFor(L: Lang, data: StepFile, checks: PriceChecks, iso: string): PriceEntry | null {
  const v = verdictFor(data, checks, iso, "buyPrice");
  if (!v) return null;
  const [firstAns, secondAns] = v.answers;
  const nowYrs = priceYearsOfPay(firstAns.house!, firstAns.housePay!);
  const homesSeries = seriesFor(data, MEASURE.homes, iso);
  const houseSeries = seriesFor(data, MEASURE.house, iso);
  const paySeries = seriesFor(data, MEASURE.pay, iso);
  const ownMetric = homesSeries
    ? metricAt(L, homesSeries, v.period)
    : paySeries && houseSeries
      ? { ...together(L, metricAt(L, paySeries, v.period), metricAt(L, houseSeries, v.period)), is_estimate: true }
      : shown(L, v.period, { unit: "index_2019", is_estimate: true, is_provisional: false });

  const check = checks.countries.find((x) => x.iso3 === iso)!.pay_check;
  const second = secondAns
    ? secondAns.payIndex !== null && secondAns.house !== null
      ? (() => {
          const sYrs = priceYearsOfPay(secondAns.house, secondAns.housePay!);
          return {
            who: check.who,
            period: secondAns.period,
            year: secondAns.year,
            pay: round((PERSON.pay * secondAns.payIndex) / 100),
            nowYrs: sYrs,
            result: L.t.paid.yearsOfPay(L.f.fixed(sYrs, 1)),
            metric: shown(L, secondAns.period, { ...ownMetric, is_provisional: readMetric(check.metric, `${iso} second pay count`).is_provisional }),
          };
        })()
      : {
          who: check.who,
          period: secondAns.period,
          year: secondAns.year,
          pay: null,
          nowYrs: null,
          result: direction(check.real_pay_index) === "same" ? L.t.paid.keptUpWithPrices : L.t.paid.payAfterPrices(check.real_pay_index > 100, L.f.percentOf(L.f.int(Math.abs(check.real_pay_index - 100)))),
          metric: shown(L, secondAns.period, { ...ownMetric, is_provisional: readMetric(check.metric, `${iso} second pay count`).is_provisional }),
          otherYears: secondAns.older || undefined,
        }
    : undefined;

  const isUrban = cityHomes(data, iso) || v.group === "urban";
  const isStopped = payCut(data, iso) !== null;
  const isSplit = v.status === "split";
  return { iso, group: v.group, tone: v.tone, period: v.period, year: v.year, nowYrs, housePay: firstAns.housePay!, houseIdx: firstAns.house!, metric: ownMetric, isUrban, isStopped, isSplit, second };
}

/** 18-country comparison chart for home prices in years of pay (baseline 5 in 2019). */
export function buyPriceChart(L: Lang, data: StepFile, checks: PriceChecks, mine?: string): BuyPriceChartResult {
  const { group: groupWords, buy: buyWords } = L.t.paid;
  const rows: Record<Exclude<Group, "price" | "noRate">, ChangeRow[][]> = { up: [], down: [], same: [], split: [], urban: [], broke: [] };
  const missing: string[] = [];
  const brokeAt = new Map<string, [number, number]>();

  for (const { iso3: iso } of data.countries) {
    const entry = priceEntryFor(L, data, checks, iso);
    if (!entry) {
      missing.push(nameOf(L, iso));
      continue;
    }
    const name = nameOf(L, iso);
    const cut = payCut(data, iso);
    if (cut !== null) brokeAt.set(iso, [cut, entry.year]);
    const who = [whoseShort(L, data, iso), ...(entry.isUrban ? [L.t.paid.urbanOnly] : []), ...(entry.isStopped ? [L.t.paid.shownTo(entry.year)] : [])].join(" · ");
    const change = entry.isSplit ? null : priceChangeLabel(L, entry.nowYrs, entry.tone);
    const firstRow: ChangeRow = {
      iso,
      name,
      code: code(iso),
      who,
      second: false,
      pay: round((PERSON.pay * entry.housePay) / 100),
      cost: null,
      off: entry.nowYrs - PERSON.homeYears,
      change,
      ...(change ? { changeLong: change } : {}),
      result: L.t.paid.yearsOfPay(L.f.fixed(entry.nowYrs, 1)),
      tone: entry.tone,
      level: entry.tone === "same",
      year: entry.year,
      through: entry.period,
      metric: entry.metric,
      price: { now: entry.nowYrs, text: L.f.fixed(entry.nowYrs, 1), was: L.f.num(PERSON.homeYears) },
      priceOnly: true,
      ...(entry.isUrban ? { urban: true } : {}),
      ...(entry.isStopped ? { stopped: true } : {}),
      ...(entry.isSplit ? { differ: true } : {}),
    };
    const pair: ChangeRow[] = [firstRow];
    if (entry.second) {
      const s = entry.second;
      pair.push({
        iso,
        name,
        code: code(iso),
        who: s.otherYears ? L.t.paid.otherSurvey(s.who) : s.who,
        second: true,
        pay: s.pay,
        cost: null,
        off: s.nowYrs === null ? 0 : s.nowYrs - PERSON.homeYears,
        change: null,
        result: s.result,
        tone: entry.tone,
        level: entry.tone === "same",
        year: s.year,
        through: s.period,
        metric: s.metric,
        ...(s.otherYears ? { otherYears: true } : {}),
        ...(s.nowYrs !== null ? { price: { now: s.nowYrs, text: L.f.fixed(s.nowYrs, 1), was: L.f.num(PERSON.homeYears) }, priceOnly: true } : {}),
      });
    }
    rows[entry.group as Exclude<Group, "price" | "noRate">].push(pair);
  }

  for (const side of [rows.up, rows.same, rows.down]) side.sort(([a], [b]) => b.off - a.off || Math.abs(b.off) - Math.abs(a.off));
  const total = rows.up.length + rows.same.length + rows.down.length + rows.split.length;
  const up = rows.up.length;
  const all = Object.values(rows).flat(2);
  const [brokeNext, brokeLast] = [...brokeAt].find(([iso]) => rows.broke.some((g) => g[0].iso === iso))?.[1] ?? [0, 0];
  const counts = (g: ChangeRow[][]) => (g.length && g.every(([r]) => r.differ) ? ` · ${groupWords.split}` : "");
  const sorted = [
    { id: "up", title: L.t.legend.worse(PERSON.year), other: `${L.t.common.otherCountries}: ${L.t.legend.worse(PERSON.year).toLowerCase()}`, rows: rows.up },
    { id: "down", title: L.t.legend.better(PERSON.year), other: `${L.t.common.otherCountries}: ${L.t.legend.better(PERSON.year).toLowerCase()}`, rows: rows.down },
    { id: "same", title: groupWords.same, other: buyWords.otherSame, rows: rows.same },
    { id: "split", title: groupWords.split, rows: rows.split },
    { id: "urban", title: buyWords.urban + counts(rows.urban), rows: rows.urban },
    { id: "broke", title: groupWords.broke(brokeNext, brokeLast) + counts(rows.broke), rows: rows.broke },
  ].map((g) => ({ ...g, rows: g.rows.flat() }));

  const pinned = sorted.flatMap((g) => g.rows.filter((r) => r.iso === mine));
  const from = sorted.find((g) => g.rows.some((r) => r.iso === mine));
  const rest = sorted.map(({ other, ...g }) => ({
    ...g,
    title: g.id === from?.id && other ? other : g.title,
    rows: g.rows.filter((r) => r.iso !== mine),
  }));
  const apart: Record<string, string> = {
    split: groupWords.yourCountrySplit,
    urban: buyWords.yourCountryUrban + counts(rows.urban),
    broke: groupWords.yourCountryBroke(brokeNext, brokeLast) + counts(rows.broke),
  };
  const own = from
    ? { id: "mine", title: apart[from.id] ?? L.t.common.yourCountry, rows: pinned }
    : mine && missing.includes(nameOf(L, mine))
      ? { id: "mine", title: L.t.common.yourCountry, rows: pinned }
      : null;
  const groups = [...(own ? [own] : []), ...rest.filter((g) => g.rows.length)];

  const oursKind = (iso: string) => (urbanPay(data, iso) ? "china" : seriesFor(data, MEASURE.pay, iso)?.age === "25-34" ? "young" : seriesFor(data, MEASURE.pay, iso)?.age === "22-29" ? "younger" : "all");
  const aged = (kind: "young" | "younger") => data.countries.filter((x) => oursKind(x.iso3) === kind).map((x) => nameOf(L, x.iso3));
  const whose = L.t.paid.whoseNote(L.f.list(aged("young")), L.f.list(aged("younger")));
  const note = missing.length ? L.t.common.noFigureList(L.f.list(missing)) : "";
  const maxVal = Math.max(PERSON.homeYears, ...all.filter((r) => r.pay !== null).map((r) => r.off + PERSON.homeYears));
  return {
    groups,
    bar: (r: ChangeRow) => ({ now: r.off + PERSON.homeYears, was: PERSON.homeYears }),
    max: roundEnd(maxVal),
    line: PERSON.homeYears,
    total,
    up,
    missing,
    note,
    whose,
  };
}

/** Build Flip Card model + synced Fact-Check text for "Buying" ("loan" & "price" slices) and "Can I buy?". */
export function buildBuyFlipModel(
  L: Lang,
  data: StepFile,
  checks: PriceChecks,
  about: About,
  iso: string,
  rated: string[],
  slice: BuySlice,
  place: Place = "buying",
): { model: FlipCardMetricModel; factFor: (scrubbedIdx: number | null) => string } {
  const polarity: Polarity = "higher_is_worse";
  const name = nameOf(L, iso);
  const forms = country(L, iso);
  const currencyCode = code(iso);

  if (slice === "price") {
    const entry = priceEntryFor(L, data, checks, iso);
    const chart = buyPriceChart(L, data, checks);
    const baseFormatted = L.t.paid.yearsOfPay(L.f.num(PERSON.homeYears));
    const who = whoseShort(L, data, iso);
    if (!entry) {
      const missingReason = L.t.common.noFigureFor(name);
      return {
        model: {
          id: `paid:buy:price:${iso}:${place}`,
          countryIso: iso,
          countryName: name,
          metric: null,
          polarity,
          scaleMode: "zero",
          tone: "same",
          heroValue: null,
          deltaPill: null,
          subtitle: L.t.flip.subtitles.buyPrice(who),
          periodLine: "",
          missingReason,
          badges: [],
          baselineYear: PERSON.year,
          baselineValue: PERSON.homeYears,
          baselineFormatted: baseFormatted,
          baselineExample: true,
          spanLabel: String(PERSON.year),
          chartUnitCaption: L.t.flip.chartUnits.buyPrice(who),
          formatAxisTick: (v) => L.f.num(v),
          points: [],
          details: {
            eyebrow: `${name} · ${currencyCode} · ${who}`,
            sources: [],
            methodology: L.t.passport.meaning.buy,
            caveats: [missingReason],
            rows: [
              { label: L.t.flip.metaLabels.currency, value: currencyCode },
              { label: L.t.flip.metaLabels.payGroup, value: who },
              { label: L.t.flip.metaLabels.updated, value: about.built ? L.f.date(about.built) : "—" },
            ],
            footerContext: `${name} · ${L.t.paid.tabs.buying}`,
          },
          report: { countryIso: iso, countryName: name, place, contextLabel: `${L.t.paid.tabs.buying} · ${L.t.flip.sliceLabels.buyPrice}` },
        },
        factFor: () => missingReason,
      };
    }

    const secondNum = entry.second?.nowYrs ?? null;
    const heroFirst = L.t.paid.yearsOfPay(L.f.fixed(entry.nowYrs, 1));
    const heroSecond = secondNum !== null ? L.t.paid.yearsOfPay(L.f.fixed(secondNum, 1)) : null;
    const samePrice = heroSecond === null || heroFirst === heroSecond;
    const heroValue = !samePrice ? L.t.passport.either(heroFirst, heroSecond!) : heroFirst;
    const deltaRaw = entry.isSplit || !samePrice ? null : priceChangeLabel(L, entry.nowYrs, entry.tone);
    const deltaPill = entry.isSplit ? L.t.flip.pills.splitCounts : !samePrice ? null : formatDeltaPill(L, deltaRaw, entry.tone);
    const secondThrough = !samePrice && entry.second && entry.second.period !== entry.period ? entry.second.period : undefined;
    const metric = !samePrice && entry.second ? together(L, entry.metric, entry.second.metric) : entry.metric;
    const paySeries = seriesFor(data, MEASURE.pay, iso);
    const houseSeries = seriesFor(data, MEASURE.house, iso);
    const ratioSeries = seriesFor(data, MEASURE.homes, iso);
    const breakYears = new Set([...breaksSince2019(paySeries, entry.year), ...breaksSince2019(houseSeries, entry.year)]);

    const byYear = new Map<number, { value: number; period: string; tone: Tone; provisional?: boolean }>();
    for (let y = PERSON.year; y <= entry.year; y++) {
      const pt = y === entry.year ? undefined : ratioSeries?.points.findLast((p) => p.year <= y);
      const period = y === entry.year ? entry.period : pt ? periodOf(pt) : periodFor(data, iso, "buy", y)?.period;
      if (!period || !period.startsWith(String(y))) continue;
      const beside = sides(data, MEASURE.house, iso, period);
      if (!beside) continue;
      const provisional = !!(pointAt(ratioSeries, period)?.provisional || pointAt(paySeries, period)?.provisional || pointAt(houseSeries, period)?.provisional);
      byYear.set(y, {
        value: priceYearsOfPay(beside.cost, beside.pay),
        period,
        tone: y === entry.year ? entry.tone : priceTone(beside.cost, beside.pay),
        provisional,
      });
    }
    const points = buildYearPoints({
      L,
      baselineValue: PERSON.homeYears,
      latestYear: entry.year,
      places: 1,
      byYear,
      breakYears,
      formatValue: (v) => L.t.paid.yearsOfPay(L.f.fixed(v, 1)),
      formatAbsDiff: (abs) => L.t.paid.shortYears(L.f.fixed(abs, 1), Math.abs(abs - 1) < 0.05),
    });

    const note = entry.isStopped
      ? entry.isUrban
        ? `${L.t.paid.group.yourCountryBroke(payCut(data, iso)!, entry.year)} · ${L.t.paid.urbanOnly}`
        : L.t.paid.group.yourCountryBroke(payCut(data, iso)!, entry.year)
      : entry.isUrban
        ? L.t.paid.buy.yourCountryUrban
        : entry.isSplit
          ? L.t.paid.group.yourCountrySplit
          : undefined;
    const badges = paidBadges(L, {
      metric,
      isSplit: deltaPill === L.t.flip.pills.splitCounts ? false : entry.isSplit,
      isUrban: entry.isUrban,
      isStopped: entry.isStopped,
      year: entry.year,
      secondThrough,
      hasOtherCount: !!entry.second?.otherYears,
    });
    const caveats = paidCaveats(L, {
      note,
      metric,
      otherResult: entry.second?.otherYears ? entry.second.result : undefined,
      secondThrough,
      breakYears,
      countryName: name, countryIn: country(L, iso).in,
    });
    const sources = paidSourceLinks(L, data, about, [paySeries, houseSeries], {
      secondPayIso: entry.second ? iso : undefined,
    });
    const subtitle = L.t.flip.subtitles.buyPrice(who);
    const spanLabel = spanText(PERSON.year, entry.year);
    const lastPeriodLabel = capitalizeFirst(metric.period_label);

    const model: FlipCardMetricModel = {
      id: `paid:buy:price:${iso}:${place}`,
      countryIso: iso,
      countryName: name,
      metric,
      polarity,
      scaleMode: "zero",
      tone: entry.tone,
      heroValue,
      cardSubtitle: L.t.flip.worked.buyPrice(who),
      deltaPill,
      subtitle,
      ...periodFieldsWithBaseline(L, metric.period_label, baseFormatted, "buyPrice"),
      badges,
      baselineYear: PERSON.year,
      baselineValue: PERSON.homeYears,
      baselineFormatted: baseFormatted,
      baselineExample: true,
      spanLabel,
      chartUnitCaption: L.t.flip.chartUnits.buyPrice(who),
      formatAxisTick: (v) => (Number.isInteger(v) ? L.f.num(v) : L.f.fixed(v, 1)),
      points,
      details: {
        eyebrow: `${name} · ${currencyCode} · ${who}`,
        sources,
        methodology: L.t.passport.meaning.buy,
        caveats,
        rows: [
          { label: L.t.flip.metaLabels.currency, value: currencyCode },
          { label: L.t.flip.metaLabels.payGroup, value: who },
          { label: L.t.flip.metaLabels.baseline, value: baseFormatted },
          { label: lastPeriodLabel, value: heroValue },
          { label: L.t.flip.metaLabels.status, value: statusLabelFor(L, metric) },
          { label: L.t.flip.metaLabels.updated, value: about.built ? L.f.date(about.built) : lastPeriodLabel },
        ],
        footerContext: `${name} · ${L.t.paid.tabs.buying}`,
      },
      report: { countryIso: iso, countryName: name, place, contextLabel: `${L.t.paid.tabs.buying} · ${L.t.flip.sliceLabels.buyPrice}`, periodLabel: lastPeriodLabel },
      onShare: async (extra) =>
        shareCountryTicket(extra, {
          kicker: `03 ${L.t.pages.home}`,
          badge: `${L.f.through(entry.period)} ${L.t.common.since2019}`,
          country: name,
          value: heroValue,
          delta: deltaPill ?? "",
          line: buildTicketLine(L, [`${heroValue} ${subtitle}`, L.t.passport.was.buy(baseFormatted), ...caveats]),
          caption: L.t.flip.chartUnits.buyPrice(who),
          tone: entry.tone,
          scaleMode: "zero",
          startYear: PERSON.year,
          endYear: L.f.through(entry.period),
          years: points.map((p) => p.value),
          level: entry.tone === "same",
          printValue: (v) => L.t.paid.shortYears(L.f.fixed(v, 1), Math.abs(v - 1) < 0.05),
          tiles: [
            { name: L.t.flip.metaLabels.baseline, value: baseFormatted, line: String(PERSON.year) },
            { name: L.t.flip.metaLabels.payGroup, value: who, line: currencyCode },
            { name: L.t.flip.metaLabels.latest, value: shortAxisPeriod(L, entry.period), line: lastPeriodLabel },
          ],
          brand: L.t.site.name,
          footer: L.t.site.line(L.f.num(data.countries.length)),
        }),
    };

    const factFor = (scrubbedIdx: number | null): string => {
      if (scrubbedIdx !== null) {
        const pt = points[scrubbedIdx];
        if (pt && pt.value !== null && pt.formattedValue !== null) {
          return L.t.flip.fact.buyPriceScrubbed({
            when: L.f.when(pt.period),
            value: pt.formattedValue,
            inCountry: forms.in,
            dir: dirFromBase(L, Number(pt.value.toFixed(1)), PERSON.homeYears, baseFormatted, pt.tone),
            isBase: pt.year === PERSON.year,
          });
        }
      }
      const caveat = entry.isSplit ? L.t.flip.pills.splitCounts : entry.isUrban ? L.t.paid.urbanOnly : entry.isStopped ? L.t.paid.shownTo(entry.year) : metric.is_provisional ? L.t.paid.provisional : undefined;
      return L.t.flip.fact.buyPriceHeadline({
        up: L.f.num(chart.up),
        total: L.f.num(chart.total),
        inCountry: forms.in,
        value: heroValue,
        dir: dirPhrase(L, Number(entry.nowYrs.toFixed(1)), PERSON.homeYears, baseFormatted, entry.tone),
        caveat,
      });
    };

    return { model, factFor };
  }

  // slice === "loan"
  const info = mineSummary(L, data, "buy", checks, iso, rated);
  const counts = countUnpinnedPaid(L, data, "buy", checks, rated);
  if (!info) {
    const who = whoseShort(L, data, iso);
    const missingReason = L.t.common.noFigureFor(name);
    const baseFormatted = L.f.percentOf(L.f.num(PERSON.payShare));
    return {
      model: {
        id: `paid:buy:loan:${iso}:${place}`,
        countryIso: iso,
        countryName: name,
        metric: null,
        polarity,
        scaleMode: "zero",
        tone: "same",
        heroValue: null,
        deltaPill: null,
        subtitle: L.t.flip.subtitles.buyLoan(who),
        periodLine: "",
        missingReason,
        badges: [],
        baselineYear: PERSON.year,
        baselineValue: PERSON.payShare,
        baselineFormatted: baseFormatted,
        baselineExample: true,
        spanLabel: String(PERSON.year),
        chartUnitCaption: L.t.flip.chartUnits.buyLoan(who),
        formatAxisTick: (v) => L.f.percentOf(L.f.num(round(v))),
        points: [],
        details: {
          eyebrow: `${name} · ${currencyCode} · ${who}`,
          sources: [],
          methodology: L.t.passport.meaning.buy,
          caveats: [missingReason],
          rows: [
            { label: L.t.flip.metaLabels.currency, value: currencyCode },
            { label: L.t.flip.metaLabels.payGroup, value: who },
            { label: L.t.flip.metaLabels.updated, value: about.built ? L.f.date(about.built) : "—" },
          ],
          footerContext: `${name} · ${L.t.paid.tabs.buying}`,
        },
        report: { countryIso: iso, countryName: name, place, contextLabel: `${L.t.paid.tabs.buying} · ${L.t.flip.sliceLabels.buyLoan}` },
      },
      factFor: () => missingReason,
    };
  }

  const { first, second, other, hasSecondRow, verdict, isUrban, isStopped, isSplit, same, secondThrough, metric, note, firstWho } = info;
  const priceOnly = !!first.priceOnly;
  const fixed = (v: number) => L.f.fixed(v, 1);
  const priceRange = first.price ? rangeText(first.price.now, second?.price?.now ?? first.price.now, fixed) : undefined;
  const heroValue = priceOnly
    ? L.t.paid.yearsOfPay(priceRange!)
    : !same && second
      ? L.t.passport.either(first.result, second.result)
      : first.result;
  const subtitle = priceOnly ? L.t.flip.subtitles.buyPrice(firstWho) : L.t.flip.subtitles.buyLoan(firstWho);
  const baseVal = priceOnly ? PERSON.homeYears : PERSON.payShare;
  const baseFormatted = priceOnly ? L.t.paid.yearsOfPay(L.f.num(PERSON.homeYears)) : L.f.percentOf(L.f.num(PERSON.payShare));
  const moved = priceOnly ? Number((first.price!.now - PERSON.homeYears).toFixed(1)) : 0;
  const deltaPill = isSplit
    ? L.t.flip.pills.splitCounts
    : !same
      ? null
      : priceOnly
        ? !moved
          ? L.t.common.sameAs2019
          : verdict.tone === "same"
            ? L.t.common.aboutSame
            : formatDeltaPill(L, shortYearsDelta(L, moved), verdict.tone)
        : formatDeltaPill(L, first.changeLong ?? first.change, verdict.tone);
  const secondaryLine = !priceOnly && priceRange ? L.t.paid.buy.price(priceRange) : undefined;

  const paySeries = seriesFor(data, MEASURE.pay, iso);
  const houseSeries = seriesFor(data, MEASURE.house, iso);
  const paymentSeries = seriesFor(data, MEASURE.payment, iso);
  const rateSeries = seriesFor(data, MEASURE.mortgageRate, iso);
  const ratioSeries = seriesFor(data, priceOnly ? MEASURE.homes : MEASURE.paymentSqueeze, iso);
  const thingMeasure = priceOnly ? MEASURE.house : MEASURE.payment;
  const thingSeries = priceOnly ? houseSeries : paymentSeries;
  const breakYears = new Set([...breaksSince2019(paySeries, verdict.year), ...breaksSince2019(thingSeries, verdict.year)]);

  const byYear = new Map<number, { value: number; period: string; tone: Tone; provisional?: boolean }>();
  for (let y = PERSON.year; y <= verdict.year; y++) {
    const period = y === verdict.year ? verdict.period : periodFor(data, iso, "buy", y)?.period;
    if (!period || !period.startsWith(String(y))) continue;
    const beside = sides(data, thingMeasure, iso, period);
    if (!beside) continue;
    const value = priceOnly ? priceYearsOfPay(beside.cost, beside.pay) : shareNow("buy", beside.cost, beside.pay);
    const provisional = !!(pointAt(ratioSeries, period)?.provisional || pointAt(paySeries, period)?.provisional || pointAt(thingSeries, period)?.provisional);
    const ptTone: Tone = y === verdict.year ? verdict.tone : pairTone(verdict.basis as Basis, beside.cost, beside.pay);
    byYear.set(y, { value, period, tone: ptTone, provisional });
  }
  const points = buildYearPoints({
    L,
    baselineValue: baseVal,
    latestYear: verdict.year,
    places: priceOnly ? 1 : 0,
    byYear,
    breakYears,
    formatValue: (v) => (priceOnly ? L.t.paid.yearsOfPay(L.f.fixed(v, 1)) : L.f.percentOf(L.f.int(v))),
    formatAbsDiff: (abs) =>
      priceOnly
        ? L.t.paid.shortYears(L.f.fixed(abs, 1), Math.abs(abs - 1) < 0.05)
        : L.t.paid.pointsLong(L.f.int(abs), abs === 1),
  });

  const badges = paidBadges(L, { metric, isSplit: deltaPill === L.t.flip.pills.splitCounts ? false : isSplit, isUrban, isStopped, year: first.year, isPriceOnly: priceOnly, secondThrough, hasOtherCount: !!other });
  const caveats = paidCaveats(L, { note, metric, otherResult: other?.result, secondThrough, breakYears, countryName: name, countryIn: country(L, iso).in });
  const sources = paidSourceLinks(L, data, about, [paySeries, houseSeries, ...(priceOnly ? [] : [paymentSeries, rateSeries])], {
    secondPayIso: hasSecondRow ? iso : undefined,
  });

  const spanLabel = spanText(PERSON.year, verdict.year);
  const lastPeriodLabel = capitalizeFirst(metric.period_label);
  const latestVal = byYear.get(verdict.year)?.value ?? baseVal;
  const chartUnitCaption = priceOnly ? L.t.flip.chartUnits.buyPrice(firstWho) : L.t.flip.chartUnits.buyLoan(firstWho);
  // The card's own line, in money: "€390 of every €1,000 of pay goes on a new home loan, up from €300 in 2019".
  const cardSubtitle = priceOnly ? L.t.flip.worked.buyPrice(firstWho) : same && !isSplit ? `${L.t.flip.worked.buyLoan(sum(L, iso, round(latestVal) * 10), sum(L, iso, 1000), sum(L, iso, PERSON.payShare * 10), round(latestVal) === PERSON.payShare ? null : round(latestVal) > PERSON.payShare)} · ${firstWho}` : undefined;

  const model: FlipCardMetricModel = {
    id: `paid:buy:loan:${iso}:${place}`,
    countryIso: iso,
    countryName: name,
    metric,
    polarity,
    scaleMode: "zero",
    tone: verdict.tone,
    heroValue,
    cardSubtitle,
    deltaPill,
    subtitle,
    ...periodFieldsWithBaseline(L, metric.period_label, baseFormatted, priceOnly ? "buyPrice" : "buyLoan"),
    secondaryLine,
    badges,
    baselineYear: PERSON.year,
    baselineValue: baseVal,
    baselineFormatted: baseFormatted,
    baselineExample: true,
    spanLabel,
    chartUnitCaption,
    formatAxisTick: (v) => (priceOnly ? (Number.isInteger(v) ? L.f.num(v) : L.f.fixed(v, 1)) : L.f.percentOf(L.f.num(round(v)))),
    points,
    details: {
      eyebrow: `${name} · ${currencyCode} · ${firstWho}`,
      sources,
      methodology: L.t.passport.meaning.buy,
      caveats,
      rows: [
        { label: L.t.flip.metaLabels.currency, value: currencyCode },
        { label: L.t.flip.metaLabels.payGroup, value: firstWho },
        { label: L.t.flip.metaLabels.baseline, value: baseFormatted },
        { label: lastPeriodLabel, value: heroValue },
        { label: L.t.flip.metaLabels.status, value: statusLabelFor(L, metric) },
        { label: L.t.flip.metaLabels.updated, value: about.built ? L.f.date(about.built) : lastPeriodLabel },
      ],
      footerContext: `${name} · ${L.t.paid.tabs.buying}`,
    },
    report: { countryIso: iso, countryName: name, place, contextLabel: `${L.t.paid.tabs.buying} · ${L.t.flip.sliceLabels.buyLoan}`, periodLabel: lastPeriodLabel },
    onShare: async (extra) =>
      shareCountryTicket(extra, {
        kicker: `03 ${L.t.pages.home}`,
        badge: `${L.f.through(verdict.period)} ${L.t.common.since2019}`,
        country: name,
        value: heroValue,
        delta: deltaPill ?? "",
        line: buildTicketLine(L, [`${heroValue} ${subtitle}`, L.t.passport.was.buy(baseFormatted), secondaryLine, ...caveats]),
        caption: chartUnitCaption,
        tone: verdict.tone,
        scaleMode: "zero",
        startYear: PERSON.year,
        endYear: L.f.through(verdict.period),
        years: points.map((p) => p.value),
        level: verdict.tone === "same",
        printValue: (v) => (priceOnly ? L.t.paid.shortYears(L.f.fixed(v, 1), Math.abs(v - 1) < 0.05) : L.f.percentOf(L.f.num(round(v)))),
        tiles: [
          { name: L.t.flip.metaLabels.baseline, value: baseFormatted, line: String(PERSON.year) },
          { name: L.t.flip.metaLabels.payGroup, value: firstWho, line: currencyCode },
          { name: L.t.flip.metaLabels.latest, value: shortAxisPeriod(L, verdict.period), line: lastPeriodLabel },
        ],
        brand: L.t.site.name,
        footer: L.t.site.line(L.f.num(data.countries.length)),
      }),
  };

  const factFor = (scrubbedIdx: number | null): string => {
    if (scrubbedIdx !== null) {
      const pt = points[scrubbedIdx];
      if (pt && pt.value !== null && pt.formattedValue !== null) {
        return L.t.flip.fact.buyLoanScrubbed({
          when: L.f.when(pt.period),
          value: pt.formattedValue,
          inCountry: forms.in,
          dir: dirFromBase(L, priceOnly ? Number(pt.value.toFixed(1)) : round(pt.value), baseVal, baseFormatted, pt.tone),
          isBase: pt.year === PERSON.year,
          priceOnly,
        });
      }
    }
    const caveat = isSplit ? L.t.flip.pills.splitCounts : priceOnly ? L.t.flip.pills.priceOnly : isUrban ? L.t.paid.urbanOnly : isStopped ? L.t.paid.shownTo(first.year) : metric.is_provisional ? L.t.paid.provisional : undefined;
    return L.t.flip.fact.buyLoanHeadline({
      up: L.f.num(counts.up),
      total: L.f.num(counts.total),
      inCountry: forms.in,
      value: heroValue,
      dir: dirPhrase(L, priceOnly ? Number(latestVal.toFixed(1)) : round(latestVal), baseVal, baseFormatted, verdict.tone),
      priceOnly,
      caveat,
    });
  };

  return { model, factFor };
}
