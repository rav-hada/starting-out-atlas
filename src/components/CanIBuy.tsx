/**
 * "Can I afford it?": one row of questions, one verdict, three numbers, and up to three answer rows that open on tap. Every explanation is in
 * the drawer behind the footer's "Details". Where a city has no official price, the reader types one first.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { AlertIcon, CELL, ChartSection, Controls, FIELD, Footer, Heading, LINED, LINK, Marks, Piece, Plot, Segmented, Select, Scale, Subtitle, marksTo, fitted } from "@/components/Chart";
import { FILL, TEXT, WRONG } from "@/lib/tones";
import { useMetallicTilt } from "@/components/CountryCard";
import { Range } from "@/components/Range";
import { Roll } from "@/components/Roll";
import { rich, useLang } from "@/i18n/react";
import type { Lang } from "@/i18n/lang";
import { setCountry, useCountry } from "@/lib/country";
import { currencyName, currencyPrefix } from "@/lib/currency";
import type { HomeFile, StepFile } from "@/lib/data";
import {
  HORIZON, RISE, afterRise, assess, cash, cityStart, countryOf, exampleBuyer, homePublishers, nearbyCities, ownership, payRule, profileOf, rateFor, rateMarks, receipt, roughly, rule,
  exampleSize, grossFor, homeSize, sizeFor, startSize, takeHome, typed as written, typicalRent, usualRunning, verdict, waiting, wholeHome, withTerms, yearsToWin, savingsReturn, hasPrice, savingsOf, earnKinds, takeHomeRegion, taxRegion, wholeCountry, PLANS,
  type Assessment, type City, type Country, type Earn, type HomeInput, type HomeIso, type PayChoice, type Plan,
} from "@/lib/home";
import { lessMotion, useFlipList } from "@/lib/motion";
import type { Passport } from "@/lib/passport";
import { roundEnd, ticks } from "@/lib/scale";
import { shareBuyTicket } from "@/lib/shareTicket";
import { useTicketShare } from "@/lib/useTicketShare";
import { country, nameOf, type About } from "@/lib/story";
import { asDigits, useKept } from "@/lib/kept";
import { useScrub } from "@/lib/scrub";
import { cn } from "@/lib/utils";

/** `net`: the pay typed after tax, where the reader picked "After tax"; the pay before tax is worked out from it. */
type Field = "price" | "pay" | "net" | "savings" | "monthly" | "rent" | "second" | "debts" | "running";
type Basis = "gross" | "net";
/** `young`: a US or UK pay box starts from the national young-adult figure, not the city's own. */
type Mine = Partial<Record<Field | "city", string>> & { rate?: number; years?: number; repay?: number; young?: boolean; plan?: Plan };
type Kind = HomeFile["meta"]["sources"][number]["kind"];
/** An answer row under the verdict: its one-line answer, shown closed, or what opens under it. */
type Part = "head" | "body";
/** Buying alone, or split half and half with a partner or flatmate. */
type Split = "solo" | "two";
const AMOUNTS: Field[] = ["price", "pay", "net", "savings", "monthly", "rent", "second", "debts", "running"];

/** A city as this language calls it; the data's name stays its id. */
const cityName = ({ t }: Lang, name: string) => (t.cities as Record<string, string>)[name] ?? name;
/** The place a sentence names: the city, or the country itself where no open city price exists. */
const placeOf = (L: Lang, iso: string, city: City) => (city.whole_country ? nameOf(L, iso) : cityName(L, city.name));
/** A country's own wording where it has one; the own-currency wording elsewhere. */
/** Figures named in a country's loan-test sentence: stress-test points, longest tested term, yearly repayment. */
type TestNums = { points: string; years: string; repay: string };
const ownWords = <T,>(by: Record<string, T | undefined>, iso: string, fallback: T): T => by[iso] ?? fallback;
/** A publisher still to give permission, by its full name: the pipeline names it by its initials ("NHB"). */
const publisherName = (L: Lang, source: string | null | undefined) => (!source || source === "NHB" ? L.t.publishers.nhb_residex : source);

/** What the city's price buys, in the words of the source that sizes it: one short line under the price. */
function homeSizeLine(L: Lang, c: Country, city: City, place: string): string {
  const w = L.t.buy.homeSize;
  // Never "71" at the end of one line and "m²" on the next.
  const m2 = (n: number) => L.t.units.squareMetres(L.f.num(Math.round(n))).replace(" ", "\u00a0");
  const z = homeSize(c, city);
  if (!z) return wholeHome(city) ? w.none : w.noneExample(m2(exampleSize(city)));
  const year = z.period_label.match(/\d{4}/g)?.at(-1) ?? z.period_label;
  const rooms = z.rooms ? L.f.num(z.rooms) : null;
  switch (z.kind) {
    case "owner_homes": return w.ownerHomes(rooms, L.f.num(z.bedrooms ?? 0), year);
    case "certified_homes": return w.certifiedHomes(m2(z.sqm!), place, year, z.flat_sqm ? m2(z.flat_sqm) : null);
    case "sold_mean": case "sold_homes_mean": return w.soldMean(m2(z.sqm!), year);
    case "sold_median": return w.soldMedian(m2(z.sqm!), rooms, year);
    case "owner_homes_england": return w.ownerHomesEngland(m2(z.sqm!), year);
    case "all_homes": return w.allHomes(L.t.units.squareMetres(z.band_sqm!.map((n) => L.f.num(n)).join("–")).replace(" ", "\u00a0"), place, year);
    case "flats": return w.flats(rooms ?? "", place, year);
  }
}

/** "75 m² flat", with the size the price box starts from where the source gives the size of the flats sold; "home" where
 * the source counts every dwelling sold (Italy). */
const homeNameOf = (L: Lang, c: Country, city: City) => {
  const name = homeSize(c, city)?.kind === "sold_homes_mean" ? L.t.buy.soldHome : L.t.buy.home[city.unit as keyof Lang["t"]["buy"]["home"]];
  return name && startSize(city) !== exampleSize(city) ? name.replace(new RegExp(`\\b${exampleSize(city)}\\b`), L.f.num(Math.round(startSize(city)))) : name;
};

/** A typed amount once the reader leaves its box: grouped the way its country writes it, 1,00,000. What cannot be read stays. */
function tidy(L: Lang, iso: HomeIso, text: string | undefined): string | undefined {
  const n = text === undefined ? null : L.f.read(text, true);
  return n === null ? text : written(L, iso, n);
}

/** An amount box: an example or a sourced figure in grey, until the reader types over it. */
function Amount({ iso, id, label, text, start, bad, put, className, grouped, slider, nudge }: {
  iso: HomeIso; id: Field; label: string; text: string | undefined; start: string; bad: boolean; put: (v: string | undefined) => void; className?: string; grouped?: boolean; slider?: ReactNode; nudge?: ReactNode;
}) {
  const L = useLang();
  const profile = profileOf(iso);
  const { prefix, wide: widePrefix } = currencyPrefix(iso);
  // The hint shows a real amount: the grey figure, or where that is nothing, one a person might type.
  // A figure the page worked out is shown "≈ 2,753"; the hint gives the number alone.
  const shown = start.replace(/^≈\s*/, "");
  const like = shown && shown !== "0" ? shown : written(L, iso, id !== "price" && id !== "savings" ? profile.hintFallback.small : profile.hintFallback.large);
  return (
    <div className={cn(grouped ? "sheet-cell" : "text-note text-ink-muted", className)}>
      <label htmlFor={`buy-${id}`} className={grouped ? "sheet-label" : "block"}>{label}</label>
      <span className="@container relative flow-root">
        <span aria-hidden className={cn("pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted", grouped ? "mt-px text-row font-medium" : "mt-0.5 text-row")}>{prefix}</span>
        <input
          id={`buy-${id}`}
          value={text ?? ""}
          placeholder={start}
          onChange={(e) => put(e.target.value.trim() ? e.target.value : undefined)}
          onBlur={() => put(tidy(L, iso, text))}
          inputMode="decimal"
          autoComplete="off"
          maxLength={14}
          style={fitted(text, widePrefix ? 66 : 42, "var(--text-row)")}
          aria-invalid={bad}
          aria-describedby={bad || nudge ? `${id}-help` : undefined}
          className={cn(grouped ? "sheet-input" : FIELD, widePrefix ? "pl-[52px]" : "pl-[28px]", "placeholder:text-ink-subtle placeholder:opacity-100")}
        />
      </span>
      {/* A message right under the box, then the slider, in one cell of the grid: a fourth child would land on the
          slider's own row and cover its track. */}
      <div className="flex flex-col">
        {bad && <p id={`${id}-help`} role="alert" className={cn("mt-1 self-start text-note", WRONG)}><AlertIcon /><span>{L.t.buy.writeLike(like)}</span></p>}
        {!bad && nudge && <p id={`${id}-help`} role="status" className="mt-1 self-start text-note text-ink-muted">{nudge}</p>}
        {slider}
      </div>
    </div>
  );
}

/** A clean step size for currency sliders, scaled to the currency's magnitude. */
function sliderStep(base: number): number {
  if (base >= 5e6) return 1e5;
  if (base >= 5e5) return 5e3;
  if (base >= 5e4) return 1e3;
  if (base >= 5e3) return 100;
  return 50;
}

/** One of the three numbers under the verdict. */
function Figure({ id, label, big, children }: { id: string; label: string; big: string; children: ReactNode }) {
  return (
    <div className="figure" data-answer={id}>
      <p className="text-note text-ink-muted">{label}</p>
      <p className="answer self-end text-ink" data-big><Roll text={big} /></p>
      <p className="text-note text-ink-muted" data-line>{children}</p>
    </div>
  );
}

/** "3.57%", as this language writes a share. */
const pct = ({ f }: Lang, v: number) => f.percentOf(f.num(Number(v.toFixed(2))));

/** "Plan 2", for a stored plan: a name, the same in every language. */
const planName = (plan: Plan) => `Plan ${plan.slice(4)}`;
/** What a student loan takes: its rate, and the pay a year above which it takes it. */
const planBand = (c: Country, plan: Plan) => c.tax_bands.find((b) => b.kind === "student_loan" && b.region === plan && b.rate > 0)!;

/** The line under "left to live on": the costs taken off, and a student loan already taken from pay. */
function leftLine(L: Lang, iso: HomeIso, a: Assessment, debts: number, plan: Plan | undefined) {
  const words = L.t.buy;
  const profile = profileOf(iso);
  const list = L.f.list([...(a.loan > 0 ? [words.costWords.loan] : []), ...(profile.includesCityTaxAndInsurance ? [words.costWords.tax, words.costWords.insurance] : []), words.costWords.upkeep, ...(debts > 0 ? [words.costWords.debts] : [])]);
  return words.afterCosts({ short: a.left < 0, uk: profile.ukAfterCostsWording, list }) + (plan ? words.afterStudentLoan(planName(plan)) : "");
}

/** Whose pay the grey figure is: the city's, the country's young adults', or India's salaried city pay. */
function whosePay(L: Lang, c: Country, city: City, choice: PayChoice): string {
  const words = L.t.buy;
  const iso = c.iso3 as HomeIso;
  const profile = profileOf(iso);
  if (choice === "city" && city.pay) return words.whoseCity({ city: cityName(L, city.name), year: city.pay.period_label, usa: profile.usaMetroHouseholdWording });
  const year = c.typical_pay.period_label;
  if (profile.salariedPayExample) return words.whoseIndia(year);
  if (c.typical_pay.age === "all") return words.whoseAll({ where: country(L, iso).in, year });
  const [from, to] = c.typical_pay.age.match(/\d+/g)!.length > 1 ? c.typical_pay.age.split("-") : [null, c.typical_pay.age.match(/\d+/)![0]];
  if (profile.payCountsPartTime && from) return words.whoseNationAnyHours({ where: country(L, iso).in, from, to: to!, year });
  return words.whoseNation({ where: country(L, iso).in, from, to: to!, year });
}

/** A scale number without its currency, short enough for a phone; the subtitle names the unit. */
function compact(L: Lang, iso: HomeIso, v: number): string {
  const word = L.t.units.short;
  const units: [number, string][] = profileOf(iso).indianGrouping ? [[1e12, word.lakhCrore], [1e7, word.crore], [1e5, word.lakh], [1e3, word.thousand]] : [[1e12, word.trillion], [1e9, word.billion], [1e6, word.million], [1e3, word.thousand]];
  const [size, unit] = units.find(([size]) => v >= size) ?? [1, ""];
  // Spanish says "mil", never "1 mil".
  if (L.code === "es" && v === 1e3) return word.thousand.trim();
  return `${written(L, iso, v / size)}${unit}`;
}

/** The words on a scale up to `max`. Where they are long, only every other step is named, so no two touch. */
function scaleText(L: Lang, iso: HomeIso, max: number) {
  const marks = ticks(0, max);
  const long = marks.some((v) => compact(L, iso, v).length > 9);
  return (v: number) => (long && marks.indexOf(v) % 2 ? "" : compact(L, iso, v));
}

/** Bars from zero: the name beside its bar (above it on a phone). */
const ROWS = "sm:grid sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-x-g2";

/** One bar with its amount written at its end. */
function Bar({ name, value, max, fill, text }: { name: string; value: number; max: number; fill: string; text: string }) {
  const at = (100 * value) / max;
  const { t } = useLang();
  return (
    <span className={cn(CELL, "min-h-[40px]!")} data-split={(value / max).toFixed(4)}>
      <Plot marks={marksTo(max)} label={t.common.barFor(name, text)}>
        <Piece from={0} size={at} className={cn("end-r", fill)} data-bar />
      </Plot>
      {/* The amount sits at the bar's end; where there is no room, it moves back over the bar rather than out of the view. */}
      <span className="absolute inset-0 flex items-center">
        <span aria-hidden className="bar-room min-w-0" style={{ flexBasis: `${at}%` }} />
        <span className="ml-1 shrink-0 whitespace-nowrap bg-[var(--row,var(--color-canvas))] px-1 text-row font-semibold text-ink" data-value>{text}</span>
      </span>
    </span>
  );
}

/** A share of the home, said one way in the heading and under the chart: "50%" never shows before half is reached. */
const ownPct = (L: Lang, s: number) => pct(L, s < 0.5 ? Math.min(49, Math.round(100 * s)) : Math.round(100 * s));

/** How much of the home is the reader's, year by year. */
function Share({ iso, own }: { iso: HomeIso; own: ReturnType<typeof ownership> }) {
  const L = useLang();
  const words = L.t.buy;
  const [picked, setPicked] = useState(10);
  const year = Math.min(picked, own.span);
  // "50% yours" never shows before half is reached.
  const percent = (s: number) => ownPct(L, s);
  const [w, h] = [1000, 100];
  // Always the same number of points, so one shape can change into the next.
  const line = Array.from({ length: 121 }, (_, i) => `${((w * i) / 120).toFixed(1)},${(h * (1 - own.share((own.span * i) / 120))).toFixed(2)}`).join(" L");
  const area = `M0,${h} L${line} L${w},${h} Z`;
  /** Under a moving finger or mouse the year line follows at once; otherwise it glides. */
  const drag = (e: React.SyntheticEvent<HTMLElement>, on: boolean) => e.currentTarget.toggleAttribute("data-drag", on);
  const scrub = useScrub((e) => {
    const box = e.currentTarget.getBoundingClientRect();
    setPicked(Math.max(0, Math.min(own.span, Math.round(((e.clientX - box.left) / box.width) * own.span))));
  });
  const step = own.span > 15 ? 10 : 5;
  // A year too close to the last one would run into it.
  const years = Array.from({ length: Math.floor(own.span / step) + 1 }, (_, i) => i * step).filter((y) => own.span - y >= own.span * 0.15);
  return (
    <div className="card mt-g2 py-g2!" onPointerMove={(e) => drag(e, true)} onPointerDown={(e) => drag(e, false)} onPointerLeave={(e) => drag(e, false)} onKeyDown={(e) => drag(e, false)}>
      <p className="text-row text-ink" data-own-readout>
        {rich(words.yearReadout(L.f.num(year), percent(own.share(year)), roughly(L, iso, own.owed(year))), "font-semibold")}
      </p>
      <div className="mt-g2 flex gap-x-g1">
        <div aria-hidden className="relative w-[3rem] shrink-0 text-right text-note text-ink-muted">
          {[0, 25, 50, 75, 100].map((p) => <span key={p} className="absolute right-0 translate-y-1/2 leading-none" style={{ bottom: `${p}%` }}>{pct(L, p)}</span>)}
        </div>
        <div className="relative h-[240px] min-w-0 flex-1 touch-pan-y bg-surface" {...scrub} data-own-chart>
          <svg role="img" aria-label={words.shareChart(percent(own.share(0)), percent(own.share(own.span)), L.f.num(own.span))} className="absolute inset-0 block h-full w-full">
            <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" width="100%" height="100%">
              <path d={area} style={{ d: `path("${area}")` } as CSSProperties} className={cn("year-area", FILL.better)} fillOpacity="0.45" />
            </svg>
            {[0, 25, 50, 75, 100].map((p) => <rect key={p} width="100%" height="1" className={p ? "fill-ink/15" : "fill-ink"} style={{ y: `min(${100 - p}%, calc(100% - 1px))` } as CSSProperties} />)}
            <rect width="2" height="100%" className="year-line fill-ink" style={{ x: `calc(${(100 * year) / own.span}% - 1px)` } as CSSProperties} data-year-line />
          </svg>
          {/* Each name sits in its own corner, where its area is widest; a sliver is left unnamed. */}
          {own.share(0) < 0.75 && <span aria-hidden className="absolute left-2 top-2 text-row font-semibold text-ink" data-label="owed">{words.stillOwed}</span>}
          <span aria-hidden className="absolute bottom-2 right-2 text-row font-semibold text-ink" data-label="yours">{words.yours}</span>
        </div>
      </div>
      <div aria-hidden className="relative ml-[calc(3rem+8px)] mt-1 h-[24px] text-note text-ink-muted">
        {years.map((y) => <span key={y} className={cn("absolute whitespace-nowrap", y > 0 && "-translate-x-1/2", own.span - y < own.span * 0.3 && "max-sm:hidden")} style={{ left: `${(100 * y) / own.span}%` }}>{y ? L.f.num(y) : words.today}</span>)}
        <span className="absolute right-0 whitespace-nowrap">{words.spanYears(L.f.num(own.span))}</span>
      </div>
      <Range min={0} max={own.span} value={year} set={setPicked} label={words.yearsAfter} said={words.yearValue(L.f.num(year), percent(own.share(year)))} className="ml-[calc(3rem+8px)] w-[calc(100%-3rem-8px)]" />
    </div>
  );
}

function Rate({ c, iso, rate, going, set }: { c: Country; iso: HomeIso; rate: number; going: number; set: (v?: number) => void }) {
  const [min, max] = profileOf(iso).rateRange;
  const to = (v: number) => set(Math.min(max, Math.max(min, Math.round(v * 100) / 100)));
  const L = useLang();
  const words = L.t.buy;
  const marks = rateMarks(L, c, going);
  return (
    <div data-rate={rate}>
      <p className="text-note text-ink-muted">{rich(words.rateNow(pct(L, rate)))}</p>
      <Range
        min={min}
        max={max}
        step={0.01}
        value={rate}
        set={to}
        onKeyDown={(e) => {
          const by = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1 }[e.key];
          if (by) {
            e.preventDefault();
            to(rate + by);
          }
        }}
        label={words.rate}
        said={pct(L, rate)}
      />
      {marks.length === 0 ? null : marks.length > 1 ? (
        <Segmented
          label={words.startFrom}
          options={marks.map((m) => ({ id: m.label, label: words.mark(m.label, pct(L, m.rate)) }))}
          value={marks.find((m) => m.rate === rate)?.label ?? ""}
          pick={(id) => { const m = marks.find((x) => x.label === id)!; set(m.rate === going ? undefined : m.rate); }}
        />
      ) : rate === marks[0].rate ? (
        <p className="min-h-[48px] py-[12px] text-note text-ink-muted" data-mark>{words.mark(marks[0].label, pct(L, marks[0].rate))}</p>
      ) : (
        <button type="button" onClick={() => set()} className={LINK}>{words.backTo(marks[0].label, pct(L, marks[0].rate))}</button>
      )}
    </div>
  );
}

/** What a credit score does, for the drawer. No British lender or office publishes a rate for each score. */
function ScoreText({ iso }: { iso: HomeIso }) {
  const L = useLang();
  const words = L.t.buy;
  const { scoreKind } = profileOf(iso);
  if (scoreKind === "none") return null;
  return (
    <div className="space-y-g1" data-score>
      <h3 className="font-semibold text-ink">{words.scoreTitle(scoreKind === "deu_schufa")}</h3>
      {scoreKind === "deu_schufa" && (
        <>
          <p>{words.schufa}</p>
          <ul>{Object.entries(words.schufaBands).map(([id, b]) => <li key={id}>{words.schufaBand(b.label, b.means)}</li>)}</ul>
        </>
      )}
      {scoreKind === "che" && <p>{words.swissScore}</p>}
      {scoreKind === "other" && <p>{words.scoreOther}</p>}
    </div>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-g1">
      <h3 className="text-row font-semibold text-ink">{title}</h3>
      {children}
    </section>
  );
}

/** Amounts that add up, line by line; the last one is the result. */
function Sum({ rows, id }: { rows: [string, string][]; id: string }) {
  return (
    <dl className="grid grid-cols-[1fr_auto] gap-x-g2 gap-y-1" data-sum={id}>
      {rows.map(([label, value], i) => {
        const last = i === rows.length - 1 && "border-t border-data-neutral pt-1 font-semibold text-ink";
        return <div key={label} className="contents"><dt className={cn(last)}>{label}</dt><dd className={cn("whitespace-nowrap text-right text-ink", last)}>{value}</dd></div>;
      })}
    </dl>
  );
}

const START_UNIT: Record<string, "perSquareMetre" | "perSquareFoot" | null> = {
  eur_per_sqm: "perSquareMetre",
  chf_per_sqm: "perSquareMetre",
  pln_per_sqm: "perSquareMetre",
  jpy_per_sqm: "perSquareMetre",
  inr_per_sqft_carpet: "perSquareFoot",
  usd_typical_home: null,
  gbp_first_home: null,
  cad_median_home: null,
  sek_typical_home: null,
  eur_first_home: null,
  eur_average_home: null,
  own_typed: null,
};

/** Every figure behind the answer, with who published it and when. */
function Sources({ c, city, iso, sources, plan }: { c: Country; city: City; iso: HomeIso; sources: HomeFile["meta"]["sources"]; plan: Plan | undefined }) {
  const L = useLang();
  const words = L.t.buy;
  const text = words.row;
  const profile = profileOf(iso);
  const place = placeOf(L, iso, city);
  const by = (id: string) => sources.find((s) => s.id === id)!;
  const row = (what: string, value: string, id: string, date: string, kind?: Kind) => ({ what, value, kind: kind ?? by(id).kind, date: date === "undated" ? words.undated : date, name: by(id).name, url: by(id).url });
  const unit = (v: number, u: string) => ({ percent: pct(L, v), years: v === 0 ? text.none : words.yearsOption(v, L.f.num(v)), times: text.times(L.f.num(v)), gbp: cash(L, "GBR", v) })[u] ?? cash(L, iso, v);
  const each = START_UNIT[city.unit];
  const stamp = c.tax_bands.find((b) => b.kind.startsWith("stamp") && b.region === city.region);
  // A region's rate, or the whole country's where it has one rate (Austria, Poland, the Netherlands, Ireland).
  const land = c.rules.find((r) => r.rule === "land_tax_share" && (r.region === city.region || !r.region));
  // Canada's and Portugal's tax on buying goes by slices of the price: a province's (Toronto's) own, or the whole country's.
  const sliced = profile.buyingCostsMode === "can_ltt" || profile.buyingCostsMode === "prt_imt"
    ? c.tax_bands.find((b) => b.kind === "stamp_duty" && (b.region || undefined) === (profile.buyingCostsMode === "can_ltt" ? city.region : undefined))
    : undefined;
  const rent = (v: number, u: string) =>
    u === "chf_3_rooms" ? text.threeRooms(cash(L, iso, v)) : text.aMonth(u.endsWith("_per_sqm") ? text.perSquareMetre(iso === "JPN" ? cash(L, iso, v) : L.f.withSign(currencyPrefix(iso).prefix, L.f.fixed(v, 2))) : u === "inr_per_sqft" ? text.perSquareFoot(cash(L, iso, v)) : cash(L, iso, v));
  const bands = c.tax_bands.find((b) => b.kind === "income_tax" && (b.region || undefined) === taxRegion(c, city));
  const region = takeHomeRegion(c, city);
  const points = c.take_home.find((h) => (h.region || "") === region);
  // A state's two fees on buying in India, each with the rate at every price step.
  const fees = profile.buyingCostsMode !== "ind_stamp" ? [] : (["stamp_duty", "registration"] as const).flatMap((kind) => {
    const steps = c.tax_bands.filter((b) => b.kind === kind && b.region === city.region).sort((x, y) => x.over - y.over);
    const rates = [...new Set(steps.map((b) => pct(L, b.rate)))];
    return steps.length ? [row(text[kind], rates.length > 1 ? text.byPrice(L.f.list(rates)) : rates[0], steps[0].source_id, steps[0].period_label, steps.some((b) => b.estimate) ? "estimate" : undefined)] : [];
  });
  const loan = plan && planBand(c, plan);
  const priceRowLabel = profile.priceSourceKind === "owners" ? text.ownersValue : profile.priceSourceKind === "lenders" ? text.lendersValue : profile.priceSourceKind === "appraised" ? text.appraisedValue : text.price;
  // The size line's figures, in the same words as the box: "116 m², flats 76 m²", "3 bedrooms", "50–75 m²".
  const z = homeSize(c, city);
  const m2 = (n: number) => L.t.units.squareMetres(L.f.num(Math.round(n)));
  const sized = z && [
    z.sqm && m2(z.sqm), z.flat_sqm && text.flats(m2(z.flat_sqm)), z.band_sqm && L.t.units.squareMetres(z.band_sqm.map((n) => L.f.num(n)).join("–")),
    z.rooms && text.rooms(L.f.num(z.rooms)), z.bedrooms && text.bedrooms(L.f.num(z.bedrooms)),
  ].filter(Boolean).join(", ");
  const rows = [
    ...(hasPrice(city) ? [row(priceRowLabel(place), each ? text[each](cash(L, iso, city.value!)) : cash(L, iso, city.value!), city.source_id!, city.period_label!, city.estimate ? "estimate" : undefined)] : []),
    ...(z && sized && hasPrice(city) ? [row(text.size(place), sized, z.source_id, z.period_label)] : []),
    // The period already says "provisional" (sayPaid); a rent we averaged over districts says "estimate".
    ...(city.rent ? [row(text.rent(place), rent(city.rent.value, city.rent.unit), city.rent.source_id, city.rent.period_label, city.rent.estimate ? "estimate" : undefined)] : []),
    ...(c.rate ? [row(text.rate, c.rate.steps.length ? c.rate.steps.map((s) => pct(L, s.value)).join(", ") : pct(L, c.rate.value), c.rate.source_id, c.rate.period_label)] : []),
    ...(city.pay ? [row(text.cityPay(place), text.aYear(cash(L, iso, city.pay.value)), city.pay.source_id, city.pay.period_label)] : []),
    row(text.pay(c.typical_pay.who), text.aMonth(cash(L, iso, c.typical_pay.value)), c.typical_pay.source_id, c.typical_pay.period_label),
    bands
      ? row(text.takeHome, text.fromBands, bands.source_id, bands.period_label)
      : row(text.takeHome, text.between, points!.source_id!, points!.period_label!, "estimate"),
    ...(loan ? [row(text.studentLoan(planName(plan!)), text.above(pct(L, loan.rate), cash(L, iso, loan.over)), loan.source_id, loan.period_label)] : []),
    ...fees,
    ...c.savings_returns.map((r) => row(text.earns(words.earnName[r.kind === "fund" ? profile.fundKind : r.kind]), pct(L, r.rate), r.source_id, r.period_label)),
    ...(sliced ? [row(text.buyTax(place), text.fromBands, sliced.source_id, sliced.period_label)] : []),
    ...(profile.showsBuyerTaxSourceRow ? [row(city.region === "WAL" ? text.buyerTaxWales : text.buyerTax, text.fromBands, stamp!.source_id, stamp!.period_label)] : []),
    ...(city.costs ? [
      row(text.propertyTax(place), text.ofValue(pct(L, city.costs.property_tax_share)), city.costs.source_id, city.costs.period_label, city.costs.property_tax_at_least ? "estimate" : undefined),
      row(text.insurance(place), text.aYear(cash(L, iso, city.costs.insurance_year)), city.costs.source_id, city.costs.period_label, "estimate"),
    ] : []),
  ];
  const names: Record<string, string | undefined> = { ...words.rules, ...words.rulesFor[iso] };
  const rules = [
    ...(land ? [{ what: text.buyTax(place), value: pct(L, land.value), kind: (land.estimate ? "estimate" : "official") as Kind }] : []),
    ...c.rules.filter((r) => names[r.rule]).map((r) => ({ what: names[r.rule]!, value: unit(r.value, r.unit), kind: (r.estimate ? "estimate" : "official") as Kind })),
  ].map((r) => ({ ...r, date: c.rules_checked, name: "", url: "" }));
  return (
    <div>
      {c.coverage.state === "pending_permission" && (
        <p className="mb-2 text-note text-ink-muted" data-pending-detail>{words.pendingDetail(publisherName(L, c.coverage.source))}</p>
      )}
      <ul>
        {[...rows, ...rules].map((r) => (
          <li key={r.what} className="flex break-inside-avoid flex-wrap items-baseline justify-between gap-x-g2 gap-y-1 border-b border-hairline py-2" data-source-row>
            <span className="text-ink">{r.url ? <a className="underline decoration-data-base underline-offset-2" href={r.url} title={r.name}>{r.what}</a> : r.what}{L.f.colon} <b className="font-semibold">{r.value}</b></span>
            <span className="ml-auto" data-kind={r.kind}>{words.kind[r.kind]}, {r.date}</span>
          </li>
        ))}
      </ul>
      <p className="mt-g2">{words.dateNote}</p>
    </div>
  );
}
export default function CanIBuy({ home, countries, about, passport, onViewHomePrices }: { home: HomeFile; countries: StepFile["countries"]; about: About; passport?: Passport; onViewHomePrices?: () => void }) {
  const L = useLang();
  const words = L.t.buy;
  // The country is the site's one choice. Every country of the site has an entry, in its own currency: city prices
  // where an open official source gives them, else the whole country with a price the reader types. The fallback
  // below only guards a country code the file does not know.
  const chosen = useCountry(countries);
  const known = home.countries.some((x) => x.iso3 === chosen);
  const iso = (known ? chosen : "DEU") as HomeIso;
  const inputs = useRef<HTMLDivElement>(null);
  // Null until the reader picks: a share fund where an official forecast exists, else the savings account.
  const [picked, setEarn] = useKept<Earn | null>("buy-earn", null);
  const earnKept: Earn = picked ?? (profileOf(iso).fundIsPastReturn ? "account" : "fund");
  const ticket = useTicketShare();
  const [split, setSplit] = useKept<Split>("buy-split", "solo");
  const two = split === "two";
  // "Test your city": a link carries the country, city, a typed price, solo or split and the verdict's colour. It is read
  // once and taken out of the address; the reader's own pay and savings are never in it.
  const [sharedTone, setSharedTone] = useState<"better" | "worse" | null>(null);
  const [rateDraft, setRateDraft] = useState("");
  // A typed rate that cannot be read, or is not between 0 and 30%, is marked like any other wrong figure.
  const rateBad = rateDraft.trim() !== "" && !((L.f.readRate(rateDraft) ?? 0) > 0 && (L.f.readRate(rateDraft) ?? 0) < 30);
  // Kept per country: the money differs, and coming back should lose nothing.
  const [typed, setTyped] = useKept<Partial<Record<HomeIso, Mine>>>("buy-typed", {}, (all) =>
    Object.fromEntries(Object.entries(all).map(([at, mine = {}]) => [at, { ...mine, ...Object.fromEntries(AMOUNTS.filter((id) => mine[id] !== undefined).map((id) => [id, asDigits(L.f.read, mine[id])])) }])));
  const mine = typed[iso] ?? {};
  // Before or after tax: one choice for every country and city, so it stays when either changes.
  const [basis, setBasis] = useKept<Basis>("buy-pay-basis", "gross");
  const put = (change: Mine) => {
    setSharedTone(null);
    setTyped({ ...typed, [iso]: { ...mine, ...change } });
  };
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const at = q.get("c")?.toUpperCase() as HomeIso | undefined;
    const there = at && home.countries.find((x) => x.iso3 === at);
    if (["c", "city", "price", "split", "v"].some((k) => q.has(k))) history.replaceState(history.state, "", location.pathname + location.hash);
    if (!there) return;
    const place = there.cities.find((x) => x.name === q.get("city"))?.name;
    const asked = Number(q.get("price"));
    setCountry(at);
    setTyped((all) => ({ ...all, [at]: { ...all[at], ...(place ? { city: place } : {}), price: asked > 0 && asked < 1e13 ? written(L, at, Math.round(asked)) : undefined, rent: undefined, running: undefined } }));
    if (q.get("split") === "1") setSplit("two");
    const tone = q.get("v");
    if (tone === "better" || tone === "worse") setSharedTone(tone);
    // Once, on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const profile = profileOf(iso);
  const { prefix: heroPrefix, wide: wideHeroPrefix } = currencyPrefix(iso);
  const c = withTerms(countryOf(home, iso), { loan_years: mine.years, initial_repayment_share: mine.repay });
  // Where only an account rate is read (France, Ireland, the Netherlands), savings earn that.
  const earn: Earn = earnKinds(c).includes(earnKept) ? earnKept : earnKinds(c)[0] ?? earnKept;
  const choice: PayChoice = mine.young ? "young" : "city";
  const plan = profile.hasStudentLoans ? mine.plan : undefined;
  const city = c.cities.find((x) => x.name === (mine.city ?? exampleBuyer(L, c).city))!;
  const taxAt = { city, plan };
  // One typed pay, before or after tax, shown in whichever box is open. Typed after tax, the engine gets the lowest pay
  // before tax that leaves it (grossFor), and is otherwise unchanged.
  const netTyped = mine.net === undefined ? null : L.f.read(mine.net, true);
  const typedGross = mine.pay !== undefined ? L.f.read(mine.pay, true) : netTyped === null ? null : grossFor(c, netTyped, taxAt);
  const payTyped = mine.pay !== undefined || mine.net !== undefined;
  const from = { typedPay: typedGross, choice, plan };
  const example = exampleBuyer(L, c, { ...from, city });
  const typical = cityStart(city);
  // No official price here: nothing is answered until the reader types one.
  const priced = hasPrice(city);
  const listed = c.cities.some(hasPrice);
  const plain = (n: number) => written(L, iso, n);
  const money = (n: number) => cash(L, iso, n);
  const homeName = homeNameOf(L, c, city);
  if (!homeName) throw new Error(`No words for the kind of home ${city.unit}`);
  const place = placeOf(L, iso, city);
  const whole = wholeCountry(c);
  // No average loan rate may be shown (Japan): nothing is answered until the reader types their bank's rate.
  const rateMissing = !c.rate && mine.rate === undefined;
  // By the length of the longest name a box may have to show: India's and Britain's cities need a whole line on a phone.
  const longest = Math.max(...c.cities.map((x) => cityName(L, x.name).length));
  // "Estados Unidos" is too wide for half a phone, unlike "United Kingdom" at the same length.
  const wide = longest > 16 || (profile.usaMetroHouseholdWording && nameOf(L, iso).length > 13) ? "sheet-place-long" : Math.max(longest, nameOf(L, iso).length) > 7 ? "sheet-place-mid" : undefined;

  // An emptied box goes back to its example or sourced figure, so the answer always stands on something shown.
  const price = mine.price === undefined ? typical.price || null : L.f.read(mine.price);
  const pay = payTyped ? typedGross : L.f.read(example.pay, true);
  const afterTax = basis === "net";
  const payNet = pay === null ? null : Math.round(takeHome(c, pay, taxAt));
  const savings = L.f.read(mine.savings ?? example.savings, true);
  const monthly = L.f.read(mine.monthly ?? example.monthly, true);
  const second = mine.second === undefined ? 0 : L.f.read(mine.second, true);
  const debts = mine.debts === undefined ? 0 : L.f.read(mine.debts, true);
  const estimate = price ? usualRunning(c, city, price) : 0;
  const running = mine.running === undefined ? estimate : L.f.read(mine.running, true);
  // The British, Dutch and Irish rents are a city's average whatever the price; elsewhere it follows the home's price.
  const average = cityStart(city).rent;
  const cityRent = !price ? null : profile.rentScaleMode === "uk_two_bed_average" || profile.rentScaleMode === "city_average" ? average && Math.round(average) : typicalRent(city, price);
  const rent = mine.rent === undefined ? cityRent : L.f.read(mine.rent);
  const start: Record<Field, string> = { ...example, net: plain(Math.round(takeHome(c, L.f.read(example.pay, true) ?? 0, taxAt))), price: priced ? plain(typical.price) : "", rent: cityRent === null ? "" : plain(cityRent), second: "0", debts: "0", running: plain(estimate) };
  const value: Record<Field, number | null> = { price, pay, net: netTyped, savings, monthly, rent, second, debts, running };
  // Only what the reader typed can be wrong: a figure the page put in a box never is.
  const wrong = (id: Field) => mine[id] !== undefined && value[id] === null;
  const exPayNum = L.f.read(example.pay, true) ?? 1e3;
  // A pay far above a month's example is most likely a year's pay typed in the monthly box: offer a twelfth of it.
  const exNetNum = L.f.read(start.net, true) ?? exPayNum;
  const yearly = afterTax
    ? (netTyped !== null && netTyped > 4 * exNetNum ? Math.round(netTyped / 12) : null)
    : (payTyped && pay !== null && pay > 4 * exPayNum ? Math.round(pay / 12) : null);
  const payId: Field = afterTax ? "net" : "pay";
  const nudges: Partial<Record<Field, ReactNode>> = yearly !== null ? {
    [payId]: (
      <button type="button" data-yearly-pay className="text-left underline decoration-1 underline-offset-4 hover:text-ink" onClick={() => put({ [payId]: plain(yearly), [payId === "net" ? "pay" : "net"]: undefined })}>
        {words.isYear(money(yearly))}
      </button>
    ),
  } : {};
  // The box holds only what the reader typed. Pay worked out from the other box, or take-home pay worked out from the
  // example, is the grey hint, "≈ 2,753", so it is never read as typed nor marked wrong. Typing in one box lets the other go.
  const textOf = (id: Field) => mine[id];
  const hintOf = (id: Field) => id === "pay" && mine.pay === undefined && mine.net !== undefined && pay !== null ? `≈ ${plain(pay)}`
    : id === "net" && mine.net === undefined ? `≈ ${mine.pay !== undefined && payNet !== null ? plain(payNet) : start.net}` : start[id];
  const other: Partial<Record<Field, Field>> = { pay: "net", net: "pay" };
  const amount = (id: Field, label: string, className?: string, grouped?: boolean, slider?: ReactNode) => (
    <Amount iso={iso} id={id} label={label} text={textOf(id)} start={hintOf(id)} bad={wrong(id)} put={(v) => {
      // Leaving an empty box keeps what was typed in the other one.
      if (mine[id] === undefined && v === undefined) return;
      put({ [id]: v, ...(other[id] ? { [other[id]]: undefined } : {}) });
    }} className={className} grouped={grouped} slider={slider} nudge={nudges[id]} />
  );
  const tilt = useMetallicTilt(2);
  const exSavNum = L.f.read(example.savings, true) ?? 1e4;
  // Each slider's end comes from where this city starts, never from what is typed or dragged, so it holds still under a finger.
  // A typed amount beyond it puts the thumb at the end and stays as typed.
  const first = exampleBuyer(L, c, { choice, plan, city });
  const firstPay = L.f.read(first.pay, true) ?? 1e3;
  const firstSaved = L.f.read(first.savings, true) ?? 1e4;
  const upTo = (v: number, step: number) => Math.ceil(v / step) * step;
  const priceStep = sliderStep(typical.price);
  const priceMin = Math.max(priceStep, Math.round((typical.price * 0.25) / priceStep) * priceStep);
  const priceMax = upTo(typical.price * 3, priceStep);
  const payStep = sliderStep(firstPay);
  const payMax = upTo(firstPay * 4, payStep);
  const netMax = upTo(takeHome(c, payMax, taxAt), payStep);

  const savStep = sliderStep(Math.max(firstSaved, typical.price * 0.1));
  const savMax = upTo(Math.max(typical.price * 0.6, firstSaved * 5), savStep);

  // Split in two: the second person earns what the reader does, unless their own pay is typed; savings and saving are doubled.
  const partner = two && pay !== null ? (second ? second : pay) : second;
  const saved = savings !== null && two ? savings * 2 : savings;
  const saving = monthly !== null && two ? monthly * 2 : monthly;
  const buyer = !rateMissing && pay !== null && saved !== null && partner !== null && debts !== null && running !== null ? { city, pay, savings: saved, second: partner, debts, monthly: saving, rate: mine.rate, plan } : null;
  const ownRunning = mine.running === undefined ? undefined : running!;
  const a = price && buyer ? assess(c, { ...buyer, price, running: ownRunning }) : null;
  const unpriced = !priced && mine.price === undefined;
  // Driven directly by pipeline coverage (`c.coverage`): flipping ENABLE_NHB_RESIDEX=1 switches this off automatically.
  const isPendingPrices = unpriced && c.coverage.state === "pending_permission";
  const pendingSource = publisherName(L, c.coverage.source);
  // Until a price is typed: the dearest home this pay and these savings allow today.
  const reach = unpriced && buyer ? assess(c, { ...buyer, price: 0, running: ownRunning }).most : null;
  // While pay and savings are the example's, the verdict says whose they are.
  const untouched = (["pay", "net", "savings", "second", "debts"] as const).every((f) => mine[f] === undefined);

  // Split, the verdict speaks of "this pay": two people's, under the line that says so.
  const v = a && verdict(L, iso, a, untouched && !two);

  const whose = whosePay(L, c, city, choice);
  const greyed = !payTyped && mine.savings === undefined ? words.greyBoth(whose)
    : mine.savings === undefined ? words.greySavings
    : !payTyped ? words.greyPay(whose) : null;
  const size = price ? sizeFor(L, city, price) : null;
  const typicalSaid = priced
    ? profile.priceSourceKind === "owners"
      ? words.ownersSay(place, money(typical.price), city.period_label!)
      : profile.priceSourceKind === "appraised"
        ? words.appraisedSay(homeName, place, money(typical.price), city.period_label!)
        : (profile.priceSourceKind === "lenders" ? words.lendersSay : profile.priceCoversArea ? words.aroundAbout : words.costsAbout)(homeName, place, money(typical.price), city.period_label!)
    : "";

  // A typed price goes along as the figure listed for that city; otherwise the city's typical price takes over.
  const typedPrice = mine.price === undefined ? undefined : price ?? undefined;
  const goTo = (name: string, listed: number) => {
    put({ city: name, price: typedPrice === undefined ? undefined : plain(listed), rent: undefined, running: undefined });
    inputs.current?.scrollIntoView({ block: "center", behavior: lessMotion() ? "auto" : "smooth" });
    // With the keyboard, go on from the city field: the row pressed now names another city.
    if (document.documentElement.dataset.input === "keyboard") inputs.current?.querySelectorAll("select")[1].focus({ preventScroll: true });
  };
  // In another city, whatever is still the example is that city's: its own pay, taxes and savings.
  const there = (x: City): Partial<HomeInput> => {
    // Typed after tax, the pay before tax is worked out with that city's taxes, and its example savings follow it.
    const grossThere = mine.net !== undefined && netTyped !== null ? grossFor(c, netTyped, { city: x, plan }) ?? pay! : null;
    const ex = exampleBuyer(L, c, { ...from, typedPay: grossThere ?? from.typedPay, city: x });
    return {
      ...(grossThere !== null ? { pay: grossThere } : !payTyped ? { pay: L.f.read(ex.pay, true)! } : {}),
      ...(mine.savings === undefined ? { savings: L.f.read(ex.savings, true)! * (two ? 2 : 1) } : {}),
      ...(mine.monthly === undefined ? { monthly: (L.f.read(ex.monthly, true) ?? 0) * (two ? 2 : 1) || null } : {}),
      ...(two && grossThere === null && !payTyped ? { second: L.f.read(ex.pay, true)! } : two && grossThere !== null && !second ? { second: grossThere } : {}),
    };
  };
  const near = a && buyer && listed ? nearbyCities(L, c, { ...buyer, price: typedPrice }, 3, there) : null;
  // Rent or buy needs what savings earn; the own-currency countries without that source leave it out.
  const views = (["rent", "time", "near"] as const).filter((id) => (id !== "near" || (listed && near)) && (id !== "rent" || c.savings_returns.length > 0));
  const nearCities = (near?.cities ?? []).map((x) => c.cities.find((y) => y.name === x.name)!);
  const nationalTone = passport?.countries.find((x) => x.iso === iso)?.buy?.tone;
  const trendNote = v && nationalTone && nationalTone !== "same" && nationalTone !== v.tone
    ? (nationalTone === "better" ? words.trendSplit.easierNational(place) : words.trendSplit.harderNational(place))
    : null;
  // Half and half: what each of the two pays a month and puts in.
  const eachLine = a && price && two
    ? a.loan === 0 ? L.t.split.eachNoLoan(money(Math.round((price + a.costs) / 2)), money(Math.round(a.running / 2))) : L.t.split.each(money(Math.round((a.payment + a.running) / 2)), money(Math.round(a.need / 2)))
    : null;
  /** The address that opens this check for someone else: country, city, a typed price, solo or split, and the verdict's colour. */
  const linkOf = () => {
    const q = new URLSearchParams({ c: iso, ...(!whole ? { city: city.name } : {}), ...(mine.price !== undefined && price ? { price: String(Math.round(price)) } : {}), ...(two ? { split: "1" } : {}), ...(v && v.tone !== "same" && payTyped ? { v: v.tone } : {}) });
    return `${location.origin}${location.pathname}?${q}#can-i-afford`;
  };
  const onShare = async () => {
    if (!a || !price || !v) return "cancelled" as const;
    const altCity = v.tone === "worse" && near && near.cities.length > 0
      ? (near.now ? words.flipsBlue : words.loanFitsCity)(cityName(L, near.cities[0].name), money(near.cities[0].price))
      : undefined;
    return shareBuyTicket({
      view: "can-i-afford",
      brand: L.t.site.name,
      kicker: `03 ${L.t.pages.home}`,
      city: place,
      country: nameOf(L, iso),
      homeLabel: mine.price === undefined ? homeName : words.customHome(place),
      price: money(price),
      period: L.t.passport.pricesIn(city.period_label ?? c.rate?.period_label ?? ""),
      verdict: v.title,
      statusLabel: words.ticketVerdict[v.tone],
      tone: v.tone,
      clarifier: (two ? [L.t.split.kicker, eachLine].filter(Boolean).join(L.code === "hi" ? "। " : ". ") : trendNote) ?? undefined,
      altCity,
      link: L.t.link.ticket(location.host),
      url: linkOf(),
      shareText: L.t.link.text(place, two ? `${L.t.split.kicker}${L.f.colon} ${v.title}` : v.title),
      metrics: [
        {
          label: words.loanLabel[a.loan === 0 ? "none" : profile.loanLabelKey],
          value: a.loan === 0 ? words.noLoan : money(profile.countedCostMode === "swiss_stress_test" || profile.countedCostMode === "can_stress_test" ? a.payment : a.counted),
          note: a.loan === 0 ? words.savingsCover : profile.countedCostMode === "swiss_stress_test" ? words.swissTest(money(a.counted), money(a.limit)) : profile.countedCostMode === "can_stress_test" ? words.canTest(money(a.counted), money(a.limit)) : (profile.loanLimitKind === "income_multiple" ? words.stopAtLoan : words.stopAt)(money(a.limit)),
        },
        {
          label: a.cashOk ? words.cashNeeded : words.cashStill,
          value: money(a.cashOk ? (a.loan === 0 ? price + a.costs : a.need) : a.short),
          note: words.youHave({ savings: money(saved!), need: a.cashOk ? null : money(a.need), wait: mine.monthly !== undefined && a.months ? waiting(L, a.months) : null }),
        },
        {
          label: a.left < 0 ? words.shortMonth : words.leftMonth,
          value: money(Math.abs(a.left)),
          note: leftLine(L, iso, a, debts!, plan),
        },
      ],
      stub: [
        { name: words.field.price, value: money(price) },
        !payTyped ? { name: words.ticket.pay, value: money(pay ?? exPayNum), line: whose } : { name: words.field.pay, value: money(pay ?? exPayNum) },
        mine.savings === undefined ? { name: words.ticket.savings, value: money(savings ?? exSavNum), line: words.ticket.yearSaved } : { name: words.field.savings, value: money(savings ?? exSavNum) },
      ],
      footer: `${L.t.common.sources(homePublishers(L, c, [city], plan))}`,
    });
  };

  const pricedCountries = home.countries.filter((x) => x.cities.some(hasPrice));
  const totalCount = L.f.num(countries.length);
  const inlineLink = "press -my-[12px] inline-flex min-h-[48px] min-w-[48px] w-fit cursor-pointer items-center gap-x-1 whitespace-nowrap rounded-sm align-middle text-note font-semibold text-ink underline decoration-data-base decoration-1 underline-offset-4 hover:text-accent hover:decoration-accent";
  const viewAllButton = onViewHomePrices ? (
    <button type="button" onClick={onViewHomePrices} className={inlineLink} data-view-home-prices>
      <span>{words.seeHomePrices(totalCount)}</span>
      <span aria-hidden>→</span>
    </button>
  ) : (
    <a href="#home-price" className={inlineLink} data-view-home-prices>
      <span>{words.seeHomePrices(totalCount)}</span>
      <span aria-hidden>→</span>
    </a>
  );
  const headBlock = (as: "h1" | "h2") => (
    <>
      <Heading as={as}>{words.heading}</Heading>
      {!known && (
        <div data-city-coverage className="rollout-strip mt-2">
          <p>
            <span data-no-city>{words.noCity(country(L, chosen), place)}</span>
            <span aria-hidden>{" · "}</span>
            {viewAllButton}
          </p>
        </div>
      )}
      {isPendingPrices && (
        <div className="rollout-strip mt-2">
          <span className="rollout-pill" data-soon>{L.t.flip.pills.pendingSource(pendingSource)}</span>
          <span>{words.pendingPrices(pendingSource, place)}</span>
        </div>
      )}
      <p className="mt-1 text-note text-pretty text-ink-muted" data-subtitle data-room={priced ? `${typicalSaid} ${words.greyBoth(whose)}` : undefined}>
        <span>
          {!isPendingPrices && (
            <span data-city>
              {unpriced ? words.noPriceYet(place)
                : mine.price === undefined ? typicalSaid
                : price ? words.homeOf(money(price), place, size)
                : words.homeIn(place)}
            </span>
          )}
          {greyed && `${!isPendingPrices ? " " : ""}${greyed}`}
        </span>
      </p>
      {known && (
        <div data-city-coverage className="mt-1 flex flex-wrap items-center gap-x-2 text-note text-ink-muted">
          <span>{words.cityCoverage(L.f.num(pricedCountries.length), totalCount)}</span>
          <span aria-hidden>·</span>
          {viewAllButton}
        </div>
      )}
    </>
  );

  const body = (
    <>
      <div className="apple-sheet">
        <div ref={inputs} className="sheet-controls-wrap">
          <Controls lined className="sheet-controls">
            <label className={cn("sheet-cell", wide, LINED)}>
              <span className="sheet-label">{words.country}</span>
              <select value={iso} onChange={(e) => setCountry(e.target.value)} className="sheet-input">
                {home.countries.map((x) => <option key={x.iso3} value={x.iso3}>{nameOf(L, x.iso3)}</option>)}
              </select>
            </label>
            {!whole && <label className={cn("sheet-cell", wide, LINED)}>
              <span className="sheet-label">{words.city}</span>
              <select value={city.name} onChange={(e) => put({ city: e.target.value, rent: undefined, running: undefined })} className="sheet-input">
                {c.cities.map((x) => <option key={x.name} value={x.name}>{cityName(L, x.name)}</option>)}
              </select>
            </label>}
          </Controls>
        </div>

        <div className="sheet-price-wrap">
          <div className="sheet-price-row" data-home-price>
            <div className="sheet-price-head">
              <label htmlFor="buy-price" className="sheet-label">{words.field.price}</label>
              {mine.price !== undefined && (
                <button type="button" onClick={() => put({ price: undefined, rent: undefined, running: undefined })} className="sheet-reset">
                  {priced ? words.resetPrice : words.clearPrice}
                </button>
              )}
            </div>
            <p className="sheet-price-note text-note text-ink-muted" data-target-price data-room={priced ? `${words.targetHome(homeName, place)} · ${city.period_label}` : undefined}>
              <span>
                {unpriced ? words.customHome(place) : mine.price === undefined
                  ? `${words.targetHome(homeName, place)} · ${city.period_label}`
                  : `${words.customHome(place)}${size ? ` · ${size}` : ""}`}
                {/* The publisher may still revise its newest quarter (Japan): the site's own pill says so. */}
                {mine.price === undefined && city.provisional && <Marks metric={{ is_estimate: false, is_provisional: true }} />}
              </span>
            </p>
            <div className="sheet-price-box">
              <span className="@container relative flow-root">
                <span aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-row font-medium text-ink-muted">{heroPrefix}</span>
                <input
                  id="buy-price"
                  value={mine.price ?? ""}
                  placeholder={start.price || words.typeHere}
                  onChange={(e) => put({ price: e.target.value.trim() ? e.target.value : undefined })}
                  onBlur={() => mine.price !== undefined && put({ price: tidy(L, iso, mine.price) })}
                  inputMode="decimal"
                  autoComplete="off"
                  maxLength={14}
                  style={fitted(mine.price, wideHeroPrefix ? 66 : 42, "var(--text-result)")}
                  aria-invalid={wrong("price")}
                  aria-describedby={wrong("price") ? "price-help" : undefined}
                  className={cn("sheet-input sheet-input-hero", wideHeroPrefix ? "pl-[52px]" : "pl-[28px]", "placeholder:text-ink-subtle placeholder:opacity-100")}
                />
              </span>
            </div>
            {priced && (
              <div className="sheet-price-slider">
                <Range
                  label={words.adjust(words.field.price)}
                  min={priceMin}
                  max={priceMax}
                  step={priceStep}
                  value={Math.min(priceMax, Math.max(priceMin, price ?? typical.price))}
                  said={money(price ?? typical.price)}
                  set={(val) => put({ price: Math.abs(val - typical.price) < priceStep / 2 ? undefined : plain(Math.round(val)) })}
                />
              </div>
            )}
            {priced && mine.price === undefined && <p className="text-note text-pretty text-ink-muted" data-home-size>{homeSizeLine(L, c, city, place)}</p>}
            {wrong("price") && <p id="price-help" role="alert" className={cn("self-start text-note", WRONG)}><AlertIcon /><span>{words.writeLike(start.price || plain(profile.priceErrorFallback))}</span></p>}
          </div>
        </div>

        <div className="sheet-money">
          {amount(payId, afterTax ? words.field.net : words.field.pay, LINED, true, (
            <div>
              {afterTax ? (
                <Range
                  label={words.adjust(words.field.net)}
                  min={0}
                  max={netMax}
                  step={payStep}
                  value={Math.min(netMax, Math.max(0, netTyped ?? payNet ?? exNetNum))}
                  said={money(netTyped ?? payNet ?? exNetNum)}
                  set={(val) => put({ net: plain(Math.round(val)), pay: undefined })}
                />
              ) : (
                <Range
                  label={words.adjust(words.field.pay)}
                  min={0}
                  max={payMax}
                  step={payStep}
                  value={Math.min(payMax, Math.max(0, pay ?? exPayNum))}
                  said={money(pay ?? exPayNum)}
                  set={(val) => put({ pay: plain(Math.round(val)), net: undefined })}
                />
              )}
              {afterTax && pay !== null && <p className="text-note text-ink-muted" data-before-tax>{words.beforeTaxIs(money(pay))}</p>}
              <Segmented
                label={words.payBasis.label}
                options={[{ id: "gross", label: words.payBasis.gross }, { id: "net", label: words.payBasis.net }]}
                value={basis}
                pick={setBasis}
                className="mt-1"
              />
            </div>
          ))}
          {amount("savings", words.field.savings, LINED, true, (
            <Range
              label={words.adjust(words.field.savings)}
              min={0}
              max={savMax}
              step={savStep}
              value={Math.min(savMax, Math.max(0, savings ?? exSavNum))}
              said={money(savings ?? exSavNum)}
              set={(val) => put({ savings: plain(Math.round(val)) })}
            />
          ))}
        </div>

        {!c.rate && (
          <div className="sheet-cell border-t border-black/[0.07]" data-own-rate>
            <label htmlFor="buy-rate" className="sheet-label">{words.ownRate}</label>
            <span className="@container relative flow-root">
              <input
                id="buy-rate"
                value={mine.rate !== undefined && L.f.readRate(rateDraft) !== mine.rate ? L.f.num(mine.rate) : rateDraft}
                placeholder={L.f.num(2.5)}
                onChange={(e) => {
                  setRateDraft(e.target.value);
                  const n = L.f.readRate(e.target.value);
                  put({ rate: n !== null && n > 0 && n < 30 ? n : undefined });
                }}
                inputMode="decimal"
                autoComplete="off"
                maxLength={6}
                aria-invalid={rateBad}
                aria-describedby={rateBad ? "buy-rate-help buy-rate-note" : "buy-rate-note"}
                className="sheet-input placeholder:text-ink-subtle placeholder:opacity-100"
              />
              <span aria-hidden className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-row font-medium text-ink-muted">%</span>
            </span>
            {rateBad && <p id="buy-rate-help" role="alert" className={cn("mt-1 self-start text-note", WRONG)}><AlertIcon /><span>{words.rateLike(L.f.num(2.5))}</span></p>}
            <p id="buy-rate-note" className="mt-1 text-note text-ink-muted">{words.noRate(nameOf(L, iso))}</p>
          </div>
        )}

        {city.pay && profile.shortNationKey && (
          <div className="border-t border-black/[0.07] px-[14px] py-0.5 @min-[600px]/sheet:flex @min-[600px]/sheet:items-center @min-[600px]/sheet:gap-3 @min-[600px]/sheet:py-0" data-pay-choice>
            {/* On a phone the two buttons say enough by themselves. */}
            <span className="sheet-label shrink-0 @max-[600px]/sheet:hidden">{words.payStart}</span>
            {/* A typed pay chooses neither; choosing one lets the typed pay go. */}
            <Segmented
              label={words.payStart}
              options={[
                { id: "city", label: words.startCity(place, city.pay.period_label) },
                { id: "young", label: words.startYoung({ nation: words.shortNation[profile.shortNationKey], ages: c.typical_pay.age.replace("-", "–"), year: c.typical_pay.period_label }) },
              ]}
              value={(!payTyped ? choice : "") as PayChoice}
              pick={(id) => put({ pay: undefined, net: undefined, young: id === "young" })}
              className="min-w-0 @min-[600px]/sheet:flex-1 @min-[600px]/sheet:py-0!"
            />
          </div>
        )}
        <div className="border-t border-black/[0.07] px-[14px] py-0.5 @min-[600px]/sheet:flex @min-[600px]/sheet:items-center @min-[600px]/sheet:gap-3 @min-[600px]/sheet:py-0" data-split-choice>
          <span className="sheet-label shrink-0 @max-[600px]/sheet:hidden">{L.t.split.label}</span>
          <Segmented
            label={L.t.split.label}
            options={[{ id: "solo", label: L.t.split.solo }, { id: "two", label: L.t.split.two }]}
            value={split}
            pick={(id) => { setSharedTone(null); setSplit(id); }}
            className="min-w-0 @min-[600px]/sheet:flex-1 @min-[600px]/sheet:py-0!"
          />
        </div>
        {two && <p className="border-t border-black/[0.07] px-[14px] py-2 text-note text-pretty text-ink-muted" data-split-line>{L.t.split.line}</p>}
      </div>

      <details data-more>
        <summary className="flex min-h-[48px] w-fit cursor-pointer items-center text-note text-ink-muted">{words.more}</summary>
        <div className="pb-g2">
          <div className="-mt-g1 grid grid-cols-1 gap-x-g2 sm:grid-cols-2 sm:gap-x-g3">
            {amount("monthly", words.field.monthly, LINED)}
            {amount("second", words.field.second, LINED)}
            {amount("debts", words.field.debts, LINED)}
            {amount("running", words.field.running, LINED)}
          </div>
          <div className="mt-g3 grid items-start gap-g3 sm:grid-cols-2">
            {a && <Rate c={c} iso={iso} rate={a.rate} going={rateFor(c, a.loan, price!)} set={(x) => put({ rate: x })} />}
            <div className="space-y-g2">
              {profile.hasStudentLoans && (
                <div>
                  <Select
                    label={words.studentLoan}
                    value={plan ?? ""}
                    pick={(id) => put({ plan: (id || undefined) as Plan | undefined })}
                    options={[{ value: "", label: words.noStudentLoan }, ...PLANS.map((id) => {
                      const band = planBand(c, id);
                      return { value: id, label: words.planOption(planName(id), pct(L, band.rate), money(band.over)) };
                    })]}
                  />
                  <p className="mt-1 text-note text-ink-muted">{words.planNote}</p>
                </div>
              )}
              {profile.loanYearChoices && (
                <Select label={words.loanYears} value={rule(c, "loan_years")} pick={(n) => put({ years: Number(n) })} options={profile.loanYearChoices.map((n) => ({ value: n, label: words.yearsOption(n, L.f.num(n)) }))} />
              )}
              {profile.repayShareChoices && (
                <Select label={words.repayShare} value={rule(c, "initial_repayment_share")} pick={(n) => put({ repay: Number(n) })} options={profile.repayShareChoices.map((n) => ({ value: n, label: pct(L, n) }))} />
              )}
            </div>
          </div>
        </div>
      </details>

      {/* Clean unified verdict card: full-width headline, no decorative left border, intentional footer bar for jump chip + Share ticket. */}
      <div ref={tilt.cardRef} className="verdict" data-card-tone={v?.tone ?? "same"} onPointerMove={tilt.onPointerMove} onPointerLeave={tilt.onPointerLeave}>
      {sharedTone && <p className="text-note text-pretty text-ink" data-shared-note>{L.t.link.shared(sharedTone === "better")}</p>}
      {price && (
        <p className="text-note text-ink-muted" data-verdict-price>
          {mine.price === undefined ? words.targetHome(homeName, place) : words.customHome(place)}{L.f.colon} <b className="font-semibold text-ink"><Roll text={money(price)} /></b>
        </p>
      )}
      {two && v && <p className="text-note font-semibold text-ink" data-split-kicker>{L.t.split.kicker}</p>}
      <p className={cn("answer", v ? TEXT[v.tone] : "text-ink-muted")} aria-live="polite" data-verdict>
        {v ? v.title : rateMissing ? words.typeRate : unpriced ? words.typePrice : words.checkFigure}
      </p>
      {reach !== null && <p className="pb-1 text-row text-ink" data-reach>{reach > 0 ? words.reach(money(reach), place) : words.reachNone}</p>}
      {trendNote && <p className="verdict-clarifier" data-trend-note>{trendNote}</p>}

      {a && price && (
          <div className="verdict-metrics grid gap-y-g1 @min-[560px]/verdict:grid-cols-3 @min-[560px]/verdict:gap-x-g2 @min-[560px]/verdict:gap-y-0">
            <Figure
              id="pay"
              label={words.loanLabel[a.loan === 0 ? "none" : profile.loanLabelKey]}
              big={a.loan === 0 ? words.noLoan : money(profile.countedCostMode === "swiss_stress_test" || profile.countedCostMode === "can_stress_test" ? a.payment : a.counted)}
            >
              {a.loan === 0 ? words.savingsCover : profile.countedCostMode === "swiss_stress_test" ? words.swissTest(money(a.counted), money(a.limit)) : profile.countedCostMode === "can_stress_test" ? words.canTest(money(a.counted), money(a.limit)) : (profile.loanLimitKind === "income_multiple" ? words.stopAtLoan : words.stopAt)(money(a.limit))}
            </Figure>
            <Figure id="cash" label={a.cashOk ? words.cashNeeded : words.cashStill} big={money(a.cashOk ? (a.loan === 0 ? price + a.costs : a.need) : a.short)}>
              {words.youHave({ savings: money(saved!), need: a.cashOk ? null : money(a.need), wait: mine.monthly !== undefined && a.months ? waiting(L, a.months) : null })}
              {profile.showsStampInCashFigure && words.stampIn(money(a.costs), c.tax_bands.some((b) => b.region === city.region && b.estimate))}
            </Figure>
            <Figure id="left" label={a.left < 0 ? words.shortMonth : words.leftMonth} big={money(Math.abs(a.left))}>
              {leftLine(L, iso, a, debts!, plan)}
            </Figure>
          </div>
      )}
      {a && price && eachLine && <p className="text-note text-pretty text-ink" data-split-each>{eachLine}</p>}
      {a && price && v && (
        <div className="verdict-actions">
          {v.tone === "worse" && near && near.cities.length > 0 && (
            <button type="button" className="verdict-jump" data-jump-near onClick={() => goTo(near.cities[0].name, near.cities[0].price)}>
              <span aria-hidden className="verdict-jump-dot" />
              <span>{(near.now ? words.flipsBlue : words.loanFitsCity)(cityName(L, near.cities[0].name), money(near.cities[0].price))}</span>
              <span aria-hidden>→</span>
            </button>
          )}
          <button type="button" className="verdict-share" data-share-buy disabled={ticket.busy} aria-busy={ticket.busy || undefined} onClick={() => void ticket.run(onShare)}>
            <svg aria-hidden viewBox="0 0 18 18" className="h-[16px] w-[16px] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 11.5V2.5M5.5 6 9 2.5 12.5 6" />
              <path d="M3.5 10.5v4a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-4" />
            </svg>
            <span aria-live="polite">{ticket.label(words.share)}</span>
          </button>
        </div>
      )}
      </div>

      {a && price && v && (
        // Each further question is a row that opens on tap; closed, it already gives its answer in one line.
        <div className="answer-rows" data-answer-rows>
          {views.map((id) => {
            const view = (part: Part) => id === "rent"
              ? <RentView part={part} c={c} iso={iso} city={city} price={price} a={a} rent={rent} cityRent={cityRent} typed={mine.rent !== undefined} priced={mine.price !== undefined} ownRate={mine.rate !== undefined} earn={earn} setEarn={setEarn} field={amount("rent", words.field.rent, "mt-g2 w-full sm:w-[232px]")} />
              : id === "time" ? <TimeView part={part} c={c} iso={iso} price={price} a={a} sure={v.tone === "better"} />
              : <NearView part={part} iso={iso} city={city} c={c} price={price} priced={typedPrice !== undefined} near={near!} already={v.tone === "better"} loanFits={a.payOk && a.left >= 0} untouched={untouched} goTo={goTo} />;
            return (
              <details key={id} className="answer-row" data-answer-row={id}>
                <summary>
                  <span className="answer-row-text">
                    <span className="answer-row-q">{words.views[id]}</span>
                    <span className="answer-row-a" data-answer-line>{view("head")}</span>
                  </span>
                </summary>
                <div className="answer-row-body" data-view={id}>{view("body")}</div>
              </details>
            );
          })}
        </div>
      )}

      <Footer sources={homePublishers(L, c, near ? [city, ...nearCities] : [city], plan)} note={words.footNote} about={about} tab="can-i-buy" title={words.footTitle} country={iso}>
        <Details home={home} c={c} iso={iso} city={city} price={price} a={a} pay={pay} savings={saved} monthly={saving} second={partner} debts={debts} rent={rent} mine={mine} plan={plan} earn={earn} />
      </Footer>
    </>
  );

  return (
    // The calculator is the whole tab: the country card that sums up home prices is one tab back, never repeated here.
    <ChartSection data-chart="can-i-buy" head={headBlock("h2")}>
      {body}
    </ChartSection>
  );
}

function RentView({ c, iso, city, price, a, rent, cityRent, typed, priced, ownRate, earn, setEarn, field, part }: {
  c: Country; iso: HomeIso; city: City; price: number; a: Assessment; rent: number | null; cityRent: number | null; typed: boolean; priced: boolean; ownRate: boolean; earn: Earn; setEarn: (v: Earn) => void; field: ReactNode; part: Part;
}) {
  const L = useLang();
  const words = L.t.buy;
  const profile = profileOf(iso);
  const money = (n: number) => cash(L, iso, n);
  const place = placeOf(L, iso, city);
  const own = Math.round(a.payment + a.running);
  const stay = rent === null ? undefined : yearsToWin(c, price, a, rent, undefined, earn);
  const kind = (id: Earn) => words.earnName[id === "fund" ? profile.fundKind : id];
  const saved = savingsOf(c, earn);
  const average = (profile.rentScaleMode === "uk_two_bed_average" || profile.rentScaleMode === "city_average") && !typed;
  const britain = profile.rentScaleMode === "uk_two_bed_average";
  const max = roundEnd(Math.max(own, rent ?? 0) * 1.45);
  const source = typed ? "yours" : average && britain ? "average" : profile.rentBenchmarkKey;
  const rateText = ownRate ? words.rateSaid.yours(pct(L, a.rate)) : words.rateSaid[profile.rateSaidKey](pct(L, a.rate), c.rate?.period_label ?? "");
  if (part === "head") return <>{rent === null ? words.typeRent
    : <span data-difference>{average ? (britain ? words.averageRent(money(own), money(rent)) : words.cityAverageRent(money(own), money(rent), place, profile.rentBenchmarkKey === "renters_pay")) : own === Math.round(rent) ? words.sameRent : words.rentDiff(money(Math.abs(own - rent)), rent < own)}</span>}</>;
  return (
    <>
      <Subtitle>
        {rent !== null || cityRent !== null
          ? words.rentLine({ city: place, currency: currencyName(L, c.currency), loan: a.loan > 0, usa: profile.includesCityTaxAndInsurance, against: source, scaled: !typed && !average && priced && profile.rentScaleMode === "scaled_with_price", period: city.rent?.period_label ?? "" })
          : [words.noRent(place), words.noRentWhy[iso]].filter(Boolean).join(" ")}
      </Subtitle>
      {a.loan > 0 && <p className="mt-1 text-note text-ink-muted" data-rate-said>{rateText}</p>}
      {field}
      {rent !== null && (
        <>
          <div className="mt-g2">
            <div className="card">
              <p className="legend pt-g1" data-bar-key>
                <span><span aria-hidden className="key bg-ink" />{words.buyKey(a.loan > 0)}</span>
                <span><span aria-hidden className="key bg-data-neutral" />{words.rentKey}</span>
              </p>
              <Scale max={max} text={scaleText(L, iso, max)} grid={ROWS} place="sm:col-start-2" />
              {([["buy", words.buyRow, own, "fill-ink"], ["rent", words.rentRow, rent, "fill-data-neutral"]] as const).map(([id, name, n, fill]) => (
                <div key={id} className={cn(ROWS, "items-stretch text-row text-ink max-sm:py-1 sm:min-h-[56px]")} data-row={id === "buy" ? "Buy" : "Rent"}>
                  <span className="self-center">{name}</span>
                  <Bar name={name} value={n} max={max} fill={fill} text={money(n)} />
                </div>
              ))}
            </div>
          </div>
          <p className="mt-g2 text-row text-ink" data-years>
            {average ? (britain ? words.differentHomes : words.otherHomes) : words.wins({ counting: own < rent, rise: pct(L, rule(c, "price_rent_growth")), years: stay ?? null, yearsText: L.f.num(stay ?? 0), horizon: L.f.num(HORIZON) })}
          </p>
          {!average && (
            <div className="mt-g2" data-earn>
              <p className="text-note text-ink-muted">{words.earnLabel}</p>
              {earnKinds(c).length > 1 && <Segmented label={words.earnLabel} options={earnKinds(c).map((id) => ({ id, label: `${kind(id)} ${pct(L, savingsReturn(c, id))}` }))} value={earn} pick={setEarn} className="mt-1 sm:w-[520px]" />}
              <p className="mt-1 text-note text-ink-muted" data-earn-said>{words.earnSaid({ name: kind(earn), rate: pct(L, saved.rate), from: ownWords<Record<Earn, string>>(words.earnFrom, iso, words.earnFromOwn)[earn], period: saved.period_label })}</p>
            </div>
          )}
        </>
      )}
    </>
  );
}

function TimeView({ c, iso, price, a, sure, part }: { c: Country; iso: HomeIso; price: number; a: Assessment; sure: boolean; part: Part }) {
  const L = useLang();
  const words = L.t.buy;
  const money = (n: number) => cash(L, iso, n);
  if (a.loan === 0) return part === "head" ? <>{words.fromDayOne}</> : <Subtitle>{words.noLoanLine}</Subtitle>;
  const own = ownership(c, price, a.loan, a.rate);
  const later = afterRise(c, price, a);
  const risen = pct(L, a.rate + RISE);
  if (part === "head") {
    return <>{words.timeHeading({
      sure, share: own.done === null ? ownPct(L, own.share(own.span)) : null,
      fromStart: own.share(own.span) - own.share(0) < 0.005, years: own.done ?? 0, yearsText: L.f.num(own.done ?? 0),
    })}</>;
  }
  return (
    <>
      <Subtitle>{words.timeLine(pct(L, a.rate))}</Subtitle>
      <Share iso={iso} own={own} />
      <p className="mt-g2 text-row text-ink" data-answer="rise">
        {later ? (
          <>
            {rich(words.riseIf({ rate: risen, years: later.years, yearsText: L.f.num(later.years), payment: money(later.payment), more: money(later.more), first: money(later.payment - later.more) }), "font-semibold")}{" "}
            {later.left >= 0 ? words.riseLeft(money(later.left)) : words.riseShort(money(-later.left))}
          </>
        ) : words.riseNothing({ usa: profileOf(iso).fixedRateForever, rate: risen })}
      </p>
    </>
  );
}

/** Rents a move check may use: a whole home's official monthly rent, never per square metre, never our estimate. */
const MONTHLY = /_per_month$|^chf_3_rooms$/;

/**
 * "Where does my pay go furthest?": the same pay before tax in two cities of one country, less each city's tax and official
 * rent. Where a country has no such rent, `why` says which reason applies; nothing is estimated.
 */
function moving(c: Country, here: City, pay: number | null, plan: Plan | undefined, two: boolean, to?: string) {
  const profile = profileOf(c.iso3 as HomeIso);
  const usable = (x: City) => !!x.rent && MONTHLY.test(x.rent.unit) && !x.rent.estimate;
  const ok = c.cities.filter(usable);
  const why: "perSqm" | "benefit" | "none" | "one" | null = profile.rentBenchmarkKey === "renters_pay" ? "benefit"
    : ok.length >= 2 ? null : c.cities.some((x) => x.rent && !MONTHLY.test(x.rent.unit)) ? "perSqm" : ok.length === 1 ? "one" : "none";
  if (why || pay === null) return { why, rows: [], cities: [here], missing: [] as City[] };
  const row = (x: City) => {
    const net = Math.round(takeHome(c, pay, { city: x, plan }));
    const rent = Math.round(x.rent!.value / (two ? 2 : 1));
    return { city: x, net, rent, left: net - rent };
  };
  const all = ok.map(row);
  const from = all.find((r) => r.city.name === here.name) ?? all[0];
  // The other city: the reader's pick, else where the same pay leaves the most.
  const pick = all.find((r) => r.city.name === to && r.city.name !== from.city.name) ?? [...all].filter((r) => r !== from).sort((x, y) => y.left - x.left)[0];
  return { why, rows: [from, pick], cities: [from.city, pick.city], missing: c.cities.filter((x) => !usable(x)), options: ok };
}

function MoveView({ c, iso, city, pay, plan, two, to, setTo, setFrom, lead, tail }: { c: Country; iso: HomeIso; city: City; pay: number | null; plan: Plan | undefined; two: boolean; to?: string; setTo: (name: string) => void; setFrom: (name: string) => void; lead?: ReactNode; tail?: ReactNode }) {
  const L = useLang();
  const w = L.t.move;
  const money = (n: number) => cash(L, iso, n);
  const m = moving(c, city, pay, plan, two, to);
  if (m.why) return <><Heading as="h2">{w.none(country(L, iso).in, m.why)}</Heading></>;
  if (!m.rows.length) return null;
  const [a, b] = m.rows;
  const gap = b.left - a.left;
  const max = roundEnd(Math.max(1, ...m.rows.map((r) => r.left)) * 1.25);
  const regional = new Set(m.cities.map((x) => takeHomeRegion(c, x))).size > 1 || c.tax_bands.some((t) => t.kind === "income_tax" && !!t.region && m.cities.some((x) => taxRegion(c, x) === t.region));
  // Within 1% of the larger amount is the same, as everywhere on the site.
  const same = Math.abs(gap) <= 0.01 * Math.max(Math.abs(a.left), Math.abs(b.left), 1);
  const better = gap > 0 ? b : a;
  // One period for both rents is said once, in the line under the heading.
  const dated = a.city.rent!.period_label !== b.city.rent!.period_label;
  const options = (m.options ?? []).map((x) => ({ value: x.name, label: cityName(L, x.name) }));
  return (
    <div data-move>
      <Heading as="h2">
        <span data-move-heading>{same ? w.same(cityName(L, a.city.name), cityName(L, b.city.name)) : w.heading(cityName(L, better.city.name), money(Math.abs(gap)))}</span>
      </Heading>
      <Subtitle>{w.line({ pay: money(pay!), rent: `${w.rent[iso] ?? ""}${dated ? "" : ` (${a.city.rent!.period_label})`}`, split: two })}</Subtitle>
      <div className={cn("mt-g2 grid grid-cols-2 items-end gap-x-g2 gap-y-g1", (lead || tail) && "lg:grid-cols-4")} data-move-controls>
        {lead}
        <Select label={w.from} value={a.city.name} pick={setFrom} options={options} data-move-from />
        <Select label={w.to} value={b.city.name} pick={setTo} options={options.filter((o) => o.value !== a.city.name)} data-move-to />
        {tail}
      </div>
      <div className="card mt-g2">
        <p className="legend pt-g1" data-bar-key><span><span aria-hidden className="key bg-ink" />{w.key}</span></p>
        <Scale max={max} text={scaleText(L, iso, max)} grid={ROWS} place="sm:col-start-2" />
        {m.rows.map((r) => (
          <div key={r.city.name} className={cn(ROWS, "items-stretch py-1 text-row text-ink sm:min-h-[64px]")} data-move-row={r.city.name}>
            <span className="self-center">
              <span className="block font-semibold">{cityName(L, r.city.name)}</span>
              <span className="block text-note text-ink-muted">{w.parts(money(r.net), money(r.rent))}{dated && ` · ${r.city.rent!.period_label}`}</span>
            </span>
            <Bar name={cityName(L, r.city.name)} value={Math.max(0, r.left)} max={max} fill="fill-ink" text={r.left < 0 ? w.short(money(-r.left)) : w.left(money(r.left))} />
          </div>
        ))}
      </div>
      <p className="mt-g2 text-note text-ink-muted" data-move-tax>{regional ? w.taxRegion : w.taxSame(country(L, iso).in)}</p>
      {m.missing.length > 0 && <p className="mt-1 text-note text-ink-muted" data-move-missing>{w.missing(L.f.list(m.missing.map((x) => cityName(L, x.name))))}</p>}
    </div>
  );
}

function NearView({ c, iso, city, price, priced, near, already, loanFits, untouched, goTo, part }: {
  c: Country; iso: HomeIso; city: City; price: number; priced: boolean; near: ReturnType<typeof nearbyCities>; already: boolean; loanFits: boolean; untouched: boolean; goTo: (name: string, price: number) => void; part: Part;
}) {
  const L = useLang();
  const words = L.t.buy;
  // The typed price, or the city's typical one.
  const here = { name: city.name, price, away: "" };
  const rows = [here, ...near.cities];
  const period = (name: string) => c.cities.find((x) => x.name === name)!.period_label!;
  // Untyped, each row is its own city's typical home; where those differ in size, each row says its size.
  const rowSizes = rows.map((x) => startSize(c.cities.find((y) => y.name === x.name)!));
  const sizeNote = (i: number) => (!priced && new Set(rowSizes.map(Math.round)).size > 1 ? L.t.units.squareMetres(L.f.num(Math.round(rowSizes[i]))).replace(" ", "\u00a0") : "");
  // Where the dates differ, each city says the year of its price.
  const dated = new Set(rows.map((x) => period(x.name))).size > 1;
  const list = useFlipList();
  const max = roundEnd(Math.max(...rows.map((x) => x.price)) * 1.6);
  const first = near.cities[0] ? cityName(L, near.cities[0].name) : undefined;
  const others = c.cities.filter((x) => hasPrice(x) && x.name !== city.name).length;
  const place = placeOf(L, iso, city);
  // Each city's typical home: where their sizes differ (the flats sold in each French city), no one size is named.
  const sizes = new Set(c.cities.filter(hasPrice).map(startSize));
  const what = sizes.size > 1 ? words.home.sek_typical_home : homeNameOf(L, c, city);
  const row = "choice items-stretch text-left max-sm:py-1 text-row text-ink sm:min-h-[60px]";
  if (part === "head") {
    return <>{!first ? words.noCheaper
      : near.now ? already ? words.cheaperStill(first) : (untouched ? words.averageCould : words.youCould)(first)
      : loanFits ? words.payCovers({ example: untouched, here: place, there: first })
      : words.nearest({ example: untouched, city: first })}</>;
  }
  return (
    <>
      <Subtitle>
        {!first ? (priced ? words.checkedYours(L.f.num(others), others) : words.checked(what, L.f.num(others), others))
          : priced ? words.nearYours({ currency: currencyName(L, c.currency), dated, city: place })
          : words.nearTypical({ by: profileOf(iso).priceSourceKind === "typical" ? null : profileOf(iso).priceSourceKind as "owners" | "lenders" | "appraised", home: what, whole: wholeHome(city), currency: currencyName(L, c.currency), dated, city: place })}
      </Subtitle>
      {first && (
        <div ref={list} className="relative mt-g2">
          <Scale max={max} text={scaleText(L, iso, max)} grid={cn(ROWS, "px-g2")} place="sm:col-start-2" />
          {/* A row is a slot in the list, so its bar moves to the next city's price instead of being drawn anew. */}
          {rows.map((x, i) => {
            const inside = (
              <>
                <span className="block self-center">
                  <span className={cn(i > 0 && "font-semibold underline decoration-data-base decoration-1 underline-offset-4 group-hover:decoration-ink")}>{cityName(L, x.name)}</span>{" "}
                  <span className="text-note text-ink-muted">{[x.away, sizeNote(i), dated && period(x.name).slice(-4)].filter(Boolean).join(" · ")}</span>
                </span>
                <Bar name={cityName(L, x.name)} value={x.price} max={max} fill={FILL[i ? "better" : "same"]} text={cash(L, iso, x.price)} />
              </>
            );
            return i === 0
              ? <div key={i} className={cn(ROWS, row)} data-row={x.name} data-flip={x.name}>{inside}</div>
              : <button key={i} type="button" onClick={(e) => { if (e.defaultPrevented) return; e.currentTarget.blur(); goTo(x.name, x.price); }} className={cn(ROWS, row, "group block cursor-pointer")} data-row={x.name} data-flip={x.name}>{inside}</button>;
          })}
        </div>
      )}
    </>
  );
}

/** Everything behind the page: how each answer is worked out, the sums, the assumptions and every figure with its source. */
function Details({ home, c, iso, city, price, a, pay, savings, monthly, second, debts, rent, mine, plan, earn }: {
  home: HomeFile; c: Country; iso: HomeIso; city: City; price: number | null; a: Assessment | null; pay: number | null;
  savings: number | null; monthly: number | null; second: number | null; debts: number | null; rent: number | null; mine: Mine; plan: Plan | undefined; earn: Earn;
}) {
  const L = useLang();
  const words = L.t.buy;
  const profile = profileOf(iso);
  const place = placeOf(L, iso, city);
  const r = payRule(c);
  const payName = r.beforeTax ? words.beforeTax : words.takeHome;
  const money = (n: number) => (n < 0 ? `−${cash(L, iso, -n)}` : cash(L, iso, n));
  const share = (name: string) => pct(L, rule(c, name));
  // The figures the loan-test sentence names, from the usual rules (not a term or repayment the reader picked).
  const usual = countryOf(home, iso);
  const said = (name: string, f: (v: number) => string) => (usual.rules.some((x) => x.rule === name) ? f(rule(usual, name)) : "");
  const testNums: TestNums = { points: said("test_rate_buffer", (v) => L.f.num(v)), years: said("loan_years", (v) => L.f.num(v)), repay: said("initial_repayment_share", (v) => pct(L, v)) };
  // The US has two limits; name the one that decides.
  const gross = a ? pay! + (second ?? 0) : 0;
  const allDebts = r.debts > 0 && (gross * r.debts) / 100 - (debts ?? 0) < (gross * r.share) / 100;
  const term = profile.showsTermInLoanAt ? L.f.num(rule(c, "loan_years")) : null;
  const sum = a && price ? receipt(a, price, savings!) : null;
  // The average British rent is for other homes than these, so no year is named until the reader types a rent.
  const flat = a && price && rent !== null && !((profile.rentScaleMode === "uk_two_bed_average" || profile.rentScaleMode === "city_average") && mine.rent === undefined) ? yearsToWin(c, price, a, rent, 0, earn) : undefined;
  return (
    <>
      {a && price && (
        <>
          <Part title={a.loan === 0 ? words.loanTitle : words.testTitle}>
            <p>{ownWords<(city: string, rate: string, n: TestNums) => string>(words.test, iso, words.test.own)(place, profile.countedCostMode === "swiss_stress_test" || profile.countedCostMode === "can_stress_test" ? share("test_rate") : "", testNums)}</p>
            {r.times > 0 ? <p>{words.timesLimit(L.f.num(r.times), debts! > 0, money(a.limit))}</p>
              : <p>{r.most > r.share ? words.comfortable(pct(L, r.share), pct(L, r.most), payName) : words.mostStop(pct(L, r.share), payName)}{r.debts > 0 && ` ${words.allDebtsMost(pct(L, r.debts))}`}</p>}
            {r.times === 0 && a.loan > 0 && <p data-limit>{allDebts ? words.limitAll({ limit: money(a.limit), share: pct(L, r.debts), pay: payName, debts: money(debts!) }) : words.limitShare({ limit: money(a.limit), share: pct(L, r.share), pay: payName, lessDebts: debts! > 0 && !r.debts })}</p>}
            {debts! > 0 && <p>{words.debtsOff(money(debts!), profile.loanLimitKind === "income_multiple")}</p>}
            {a.loan > 0 && a.payOk && a.left < 0 && <p>{words.nothingToLive}</p>}
            {a.loan > 0 && !a.payOk && <p data-pay-needed>{rich(words.needsPay({ comfortable: a.level === "tight", own: second! > 0, need: money(a.payNeeded), second: second! > 0 ? money(second!) : null }))}</p>}
            {a.loan > 0 && <p data-rate-line>{words.loanAt({ loan: money(a.loan), rate: pct(L, a.rate), years: term, yours: mine.rate !== undefined })}</p>}
          </Part>
          <Part title={words.cashTitle}>
            <p>{words.cashFromSavings(a.loan > 0)} {a.loan === 0 ? words.priceAndFees(money(a.costs)) : words.depositAndFees(money(a.deposit), money(a.costs))}</p>
            {a.loan > 0 && a.cashOk && a.paidIn - a.deposit >= 1 && <p>{words.allSavings}</p>}
            {!a.cashOk && <p data-wait>{a.months ? rich(words.waitFor({ example: mine.monthly === undefined, monthly: money(monthly!), wait: waiting(L, a.months), stillBig: a.level === "over" })) : words.saySaving}</p>}
            {profile.depositDetailKey === "gbr" && <p>{city.region === "WAL" ? words.walesDeposit : words.ukDeposit}</p>}
            {profile.depositDetailKey === "usa" && <p>{words.usDeposit}</p>}
            {profile.depositDetailKey === "che" && <p>{words.swissCash(money((price * rule(c, "own_cash_share")) / 100))}</p>}
          </Part>
          <Part title={words.liveTitle}>
            <p>{words.liveOn(c.tax_bands.some((b) => b.kind === "income_tax") ? words.liveBands(c.tax_bands.find((b) => b.kind === "income_tax")!.period_label) : words.liveOecd(c.take_home[0]!.period_label!), ownWords<string>(words.liveBut, iso, ""))}{second! > 0 && ` ${words.secondTaxed}`}</p>
            <p>{words.costIs(profile.includesCityTaxAndInsurance)}{!a.cashOk && ` ${words.withDeposit}`}</p>
          </Part>
          {sum && (
            <Part title={words.addsTitle}>
              <Sum id="loan" rows={[
                [words.sum.price, money(sum.price)],
                [words.sum.fees, money(sum.costs)],
                [words.sum.savings, money(sum.savings)],
                ...(sum.short > 0 ? [[words.sum.toSave, money(sum.short)] as [string, string]] : []),
                [sum.loan ? words.sum.loan : words.sum.left, money(sum.loan || sum.left)],
              ]} />
              <Sum id="left" rows={[
                [words.sum.takeHome, money(a.net)],
                [words.sum.payment, money(a.payment)],
                [profile.includesCityTaxAndInsurance ? words.sum.costsUsa : words.sum.upkeep, money(a.running)],
                ...(debts! > 0 ? [[words.sum.debts, money(debts!)] as [string, string]] : []),
                [profile.ukAfterCostsWording ? words.sum.leftUk : words.sum.leftMonth, money(a.left)],
              ]} />
            </Part>
          )}
          <Part title={words.mostTitle}>
            <p data-fits>
              {a.most > 0
                ? rich(gross === 0 ? words.mostNoPay(money(a.most), place)
                  : a.stretch > a.most ? words.mostStretch(money(a.most), money(a.stretch), place)
                  : words.mostLimited(money(a.most), place, a.dearest < a.dearestOnCash))
                : words.saveFirst}
            </p>
            <p>{gross === 0 ? words.mustCover : words.covers(money(a.dearestOnCash), money(a.dearest))} {words.guide}</p>
          </Part>
        </>
      )}
      <Part title={words.rateTitle}>
        <p>{!c.rate ? words.noRate(nameOf(L, iso)) : words.rateAverage(profile.rateFromKey === "other" ? words.rateFrom.other(c.rate.period_label, c.rate.product) : words.rateFrom[profile.rateFromKey](c.rate.period_label))}</p>
        {c.rate && (words.rateNote as Record<string, string | undefined>)[iso] && <p>{(words.rateNote as Record<string, string>)[iso]}</p>}
        {profile.amortization === "german_tilgung" && <p>{words.rateGermany}</p>}
        {profile.rateFromKey === "GBR" && c.rate && <ul>{c.rate.steps.map((s) => <li key={s.loan_share}>{words.depositRate(pct(L, 100 - s.loan_share), pct(L, s.value))}</li>)}</ul>}
        {profile.fixedRateForever && <p>{words.rateUsa}</p>}
        {profile.countedCostMode === "swiss_stress_test" && <p>{words.rateSwiss(share("test_rate"))}</p>}
        {profile.rateFromKey === "IND" && <p>{words.rateIndia}</p>}
      </Part>
      <ScoreText iso={iso} />
      {c.cities.some(hasPrice) && (
        <Part title={words.cheaperTitle}>
          <p>{words.cheaperText(place)}</p>
        </Part>
      )}
      {c.savings_returns.length > 0 && <Part title={words.rentOrBuyTitle}>
        <p>{words.rentOrBuy}</p>
        <p>{words.assume(share("price_rent_growth"), pct(L, savingsReturn(c, earn)), share("selling_cost_share"))}</p>
        {flat !== undefined && <p data-flat>{words.flat(flat, L.f.num(flat ?? 0))}</p>}
        {city.rent && (words.cityRent as Record<string, string | undefined>)[iso] && <p>{(words.cityRent as Record<string, string>)[iso]}</p>}
      </Part>}
      <Part title={words.sourcesTitle}>
        <Sources c={countryOf(home, iso)} city={city} iso={iso} sources={home.meta.sources} plan={plan} />
      </Part>
      <Part title={words.kindsTitle}>
        <p data-note>{rich(words.kinds(profile.ukAfterCostsWording))}</p>
      </Part>
    </>
  );
}

/**
 * Pay & living's Move check: the same pay in two cities of the reader's country, after each city's tax and official rent.
 * The pay is the city's example until the reader types their own; nothing here is the "Can I afford it?" buyer's.
 */
export function MoveCheck({ home, countries, about }: { home: HomeFile; countries: StepFile["countries"]; about: About }) {
  const L = useLang();
  const chosen = useCountry(countries);
  const asked = (home.countries.some((x) => x.iso3 === chosen) ? chosen : "DEU") as HomeIso;
  // Where the reader's country has no move check, say why in one line and still show a working one: the first country that has it.
  const able = home.countries.filter((x) => x.cities.length > 0 && !moving(x, x.cities[0], 1, undefined, false).why).map((x) => x.iso3 as HomeIso);
  const why = able.includes(asked) ? null : moving(countryOf(home, asked), countryOf(home, asked).cities[0], 1, undefined, false).why;
  const iso = why && able.length ? able[0] : asked;
  const [typed, setTyped] = useKept<Partial<Record<HomeIso, { city?: string; to?: string; pay?: string }>>>("move-typed", {}, (all) =>
    Object.fromEntries(Object.entries(all).map(([at, m = {}]) => [at, { ...m, pay: asDigits(L.f.read, m.pay) }])));
  const mine = typed[iso] ?? {};
  const put = (change: Partial<{ city: string; to: string; pay: string | undefined }>) => setTyped({ ...typed, [iso]: { ...mine, ...change } });
  const c = countryOf(home, iso);
  const city = c.cities.find((x) => x.name === mine.city) ?? c.cities.find((x) => x.name === exampleBuyer(L, c).city)!;
  const example = exampleBuyer(L, c, { typedPay: null, choice: "city", plan: undefined, city });
  const typedPay = mine.pay === undefined ? null : L.f.read(mine.pay, true);
  const pay = mine.pay === undefined ? L.f.read(example.pay, true) : typedPay;
  const m = moving(c, city, pay, undefined, false, mine.to);
  const countryPick = <Select label={L.t.buy.country} value={iso} pick={setCountry} options={home.countries.map((x) => ({ value: x.iso3, label: nameOf(L, x.iso3) }))} data-move-country />;
  return (
    <ChartSection data-chart="move" head={<>
      {why && (
        <div className="mb-g2 grid gap-y-g1" data-move-instead>
          <p className="text-note text-ink-muted">{L.t.move.none(country(L, asked).in, why)} {L.t.move.instead(country(L, iso).object)}</p>
          <div className="flex flex-wrap gap-g1">
            {able.map((x) => (
              <button key={x} type="button" className={cn("move-chip", x === iso && "is-on")} aria-pressed={x === iso} onClick={() => setCountry(x)} data-move-chip={x}>{nameOf(L, x)}</button>
            ))}
          </div>
        </div>
      )}
      <MoveView c={c} iso={iso} city={city} pay={pay} plan={undefined} two={false} to={mine.to} setTo={(name) => put({ to: name })} setFrom={(name) => put({ city: name })}
        lead={countryPick}
        tail={!m.why && <Amount iso={iso} id="pay" label={L.t.move.pay} text={mine.pay} start={example.pay} bad={mine.pay !== undefined && typedPay === null} put={(v) => put({ pay: v })} />} />
      {m.why && <div className="mt-g2 sm:max-w-[330px]">{countryPick}</div>}
    </>}>
      <Footer sources={homePublishers(L, c, m.cities, undefined)} about={about} tab="move" title={L.t.move.view} country={iso} />
    </ChartSection>
  );
}
