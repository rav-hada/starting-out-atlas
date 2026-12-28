/** The reader's pay then and now against living costs in their country: ahead or behind, in money. */

import type { ReactNode } from "react";

import { AlertIcon, Board, ChangeBar, ChartSection, CompareHeader, Controls, FIELD, Footer, Heading, Legend, Row, Scale, Select, Subtitle, fitted } from "@/components/Chart";
import { useMetallicTilt } from "@/components/CountryCard";
import { Dot } from "@/components/Dot";
import type { PriceChecks, StepFile } from "@/lib/data";
import { rich, useLang } from "@/i18n/react";
import { PERSON, setup } from "@/lib/example";
import { stepOf, ticks } from "@/lib/scale";
import { MEASURE, averagePay, changeSize, currency, keptUp, money, payRaise, percent, riseScale, rises, secondAnswer, secondNeeded, secondRaise, costPeriod, payPeriod, whoseOurs } from "@/lib/step3";
import { round } from "@/i18n/format";
import { metricAt, shown } from "@/lib/metric";
import { useCountry } from "@/lib/country";
import { country, publishers, seriesFor, type About } from "@/lib/story";
import { Range } from "@/components/Range";
import { asDigits, useKept } from "@/lib/kept";
import { FILL, TEXT, WRONG } from "@/lib/tones";
import { even } from "@/lib/verdict";
import { cn } from "@/lib/utils";

type Id = "then" | "now";
/** The next round amount: 1, 2 or 5 and noughts. */
const toRound = (v: number) => { const size = 10 ** Math.floor(Math.log10(v)); return [1, 2, 5, 10].map((m) => m * size).find((x) => x >= v)!; };
export default function PaidCountry({ data, checks, about, spotlight, step: asStep }: { data: StepFile; checks: PriceChecks; about: About; spotlight?: ReactNode; step?: boolean }) {
  const L = useLang();
  const { t, f } = L;
  const words = t.myPay;
  const iso = useCountry(data.countries);
  // One period for every amount on this view, the example's or the reader's: the newest pay figure set against living costs.
  const period = payPeriod(data, iso);
  const lastFrom = Number(period.slice(0, 4)) - 1;
  const [keptFrom, setFrom] = useKept("pay-from", 2019);
  const from = Math.min(keptFrom, lastFrom);
  // `slid`: pay now was moved by the slider, so the first pay is still the example's.
  const [own, setOwn] = useKept<Record<string, Partial<Record<Id | "slid", string>>>>("pay-typed", {}, (all) =>
    Object.fromEntries(Object.entries(all).map(([at, typed]) => [at, { then: asDigits(f.read, typed.then), now: asDigits(f.read, typed.now), slid: typed.slid }])));
  const mine = own[iso] ?? {};
  const wrong = (id: Id) => mine[id] !== undefined && !f.read(mine[id]!);
  // The example starts at 1,000 and got the average raise. A typed first pay gets the same raise until the second is typed too.
  const exampleThen = mine.then === undefined && (mine.now === undefined || !!mine.slid);
  const then = f.read(mine.then ?? (exampleThen ? f.num(PERSON.pay) : ""));
  const usual = then ? averagePay(data, iso, from, then) : null;
  const now = mine.now === undefined ? usual : f.read(mine.now);
  const start: Record<Id, string> = { then: exampleThen ? f.num(PERSON.pay) : "", now: usual ? f.num(usual) : "" };
  const out = then && now ? keptUp(data, iso, from, then, now) : null;
  // The amounts decide, not whether they were typed: pay that got exactly the average raise is the average's case, and
  // 1,000 with that raise is the example.
  const average = now === usual;
  const example = average && then === PERSON.pay;
  // Said wherever the official average raise rests on a provisional pay figure; pay typed by the reader does not.
  const official = metricAt(L, seriesFor(data, MEASURE.pay, iso)!, period);
  const payMetric = average ? official : shown(L, period, { unit: official.unit, is_estimate: false, is_provisional: false });
  const early = payMetric.is_provisional;
  // Average pay is only as sure as the official figures behind it: from 2019 there are two counts.
  const other = out && average && from === PERSON.year ? secondAnswer(L, data, checks, iso, then!) : null;
  // Unrounded for the average, so rounding to whole money never changes a colour.
  const raise = out ? (average ? payRaise(data, iso, from) : 100 * (now! / then! - 1)) : null;
  const second = from === PERSON.year && average ? secondRaise(data, checks, iso) : null;
  const things = rises(L, data, checks, iso, from, raise, !average);
  const costsRow = things[0];
  const tone = out ? costsRow.tone : "same";
  /** What a gap means, in the reader's money. Within 1% of what was needed is "just about", by the rule of the Pay tab. */
  const judge = (gap: number, level: boolean) => {
    const sum = (v: number) => money(L, iso, v);
    return level ? (gap ? words.justAbout(sum(Math.abs(gap)), gap > 0) : words.exactly) : gap > 0 ? words.spare(sum(gap)) : words.missing(sum(-gap));
  };
  /** What the second count's answer is judged against: living costs of its own period. */
  const cost = other && !other.bought ? secondNeeded(data, iso, then!, other.through) : null;
  /** By the two figures the costs bar is drawn from. */
  const level = out ? even(100 + raise!, 100 + costsRow.exact!) : false;
  const said = out ? judge(out.gap, level) : "";
  /** A count whose own name already says pay stands alone: "Pay: pay after prices" reads doubled. */
  const countName = (who: string, namesPay?: boolean) => (who === words.bars.afterPrices ? words.bars.allAges : namesPay ? who : words.bars.pay(t.paid.afterColon(who)));
  const pays = other
    ? [
        { id: "own", label: words.bars.pay(t.paid.afterColon(other.ours)), metric: payMetric, through: period, rise: Math.round(raise!), exact: raise! },
        // A count of other years, or of a period without living costs, has no rise since 2019 to draw.
        ...(other.bought || second === null ? [] : [{ id: "second", label: countName(other.who, other.namesPay), metric: other.metric, through: other.through, rise: Math.round(second.raise), exact: second.raise }]),
      ]
    : [{ id: "own", label: example ? words.bars.example : average ? words.bars.average : words.bars.yours, metric: payMetric, through: period, rise: raise === null ? null : Math.round(raise), exact: raise ?? undefined }];
  const bars = [...pays, ...things];
  // One upper end for every country, so their rises compare; a raise of the reader's own beyond it stretches the scale.
  // Below 0% the scale goes only as far as this chart's own falls, and not at all where nothing fell.
  const rose = bars.flatMap((b) => (b.rise == null ? [] : [b.rise]));
  const [low, top] = [Math.min(0, ...rose), Math.max(riseScale(data, from).high, ...rose)];
  const step = stepOf(top - low, 5);
  const [lo, hi] = [Math.floor(low / step) * step, Math.ceil(top / step) * step];
  const marks = ticks(lo, hi, step).map((v) => ({ v, at: (100 * (v - lo)) / (hi - lo) }));
  // A label that names a period can take two lines: the three boxes share their label row, so tops and fields stay level.
  const shared = "sm:row-span-2 sm:grid sm:grid-rows-subgrid sm:gap-y-0";
  // The box says "now" only where average pay runs to the newest living costs; otherwise it names the pay's period.
  const nowLabel = period === costPeriod(data, iso) ? words.fieldNow(currency(L, iso)) : words.field(f.when(period), currency(L, iso));
  const field = (id: Id, label: string) => (
    <label data-field={id} className={cn("block text-note text-ink-muted", shared)}>
      {label}
      <span className="@container block">
      <input
        value={mine[id] ?? ""}
        placeholder={start[id]}
        onChange={(e) => setOwn({ ...own, [iso]: { ...mine, slid: undefined, [id]: e.target.value.trim() ? e.target.value : undefined } })}
        inputMode="decimal"
        aria-invalid={wrong(id)}
        aria-describedby={wrong(id) ? "own-help" : undefined}
        autoComplete="off"
        maxLength={14}
        style={fitted(mine[id], 26, "var(--text-row)")}
        className={cn(FIELD, "placeholder:text-ink-subtle placeholder:opacity-100")}
      />
      </span>
    </label>
  );

  /** The slider's end is a round amount over twice the first pay, and stays while the reader drags. */
  const slideTo = then ? Math.max(100, toRound(2 * then)) : 100;
  const slideBy = slideTo / 200;
  /** The step nearest the average raise is the average raise, so the slider can stand on it. */
  const slid = (v: number) => (usual && Math.abs(v - usual) <= slideBy / 2 ? usual : Math.max(1, Math.round(v)));

  // The chart's finding, from the same figures as its bars.
  const costs = things[0].rise!;
  const whose = other ? "pay" : example ? "example" : "yours";
  const moved = (v: number, exact = v) => ({ down: v < 0, size: changeSize(L, v, exact) });
  const [ours, theirs] = pays;
  // The second count can run over another period than ours. Where living costs then print differently, its own are named.
  const theirCosts = theirs && round(second!.costs) !== costs ? second!.costs : null;
  const finding = words.finding({
    inCountry: country(L, iso).in, costsDown: costs < 0, costs: changeSize(L, costs), from, whose,
    pay: ours.rise === null ? null : { ...moved(ours.rise, ours.exact), flat: ours.rise === 0 },
    second: theirs ? { ...moved(theirs.rise!, theirs.exact), equal: ours.rise === theirs.rise, costs: theirCosts === null ? null : moved(round(theirCosts), theirCosts) } : null,
    otherYears: other?.bought ? t.paid.afterColon(other.ours) : null,
    apart: !!theirs && ours.through !== theirs.through,
  });
  const colours = out
    ? words.colours({ more: things.some((x) => x.tone === "worse"), less: things.some((x) => x.tone === "better"), split: things.some((x) => x.split), same: things.some((x) => x.level), whose })
    : "";
  const changed = (rise: number, exact?: number) => (rise === 0 ? t.common.noChange : (rise < 0 ? words.fell : words.up)(changeSize(L, rise, exact)));
  const measures = [MEASURE.pay, MEASURE.cpi, MEASURE.rentIndex, MEASURE.house, MEASURE.payment, MEASURE.mortgageRate];
  const sources = publishers(L, data, measures, [iso], [...(other ? [t.officialStatistics] : [])]);
  const counted = whoseOurs(L, data, iso);
  const tilt = useMetallicTilt(2);
  const headBlock = (as: "h1" | "h2") => (
    <>
      <Heading as={as}>{words.heading}</Heading>
      <Subtitle>{setup(L).own(from, f.named(period))}</Subtitle>
    </>
  );
  const body = (
    <>
      <Controls className="sm:grid sm:grid-cols-3">
        <Select
          label={words.compare(f.named(period))}
          value={from}
          pick={(v) => {
            setFrom(Number(v));
            // The old amount was for another year.
            setOwn(Object.fromEntries(Object.entries(own).map(([k, x]) => [k, { now: x.now, slid: x.slid }])));
          }}
          options={Array.from({ length: lastFrom - PERSON.year + 1 }, (_, i) => ({ value: PERSON.year + i, label: String(PERSON.year + i) }))}
          className={cn("max-sm:col-span-2 max-sm:max-w-[260px]", shared)}
        />
        {field("then", words.field(String(from), currency(L, iso)))}
        {field("now", nowLabel)}
      </Controls>
      {then && now ? (
        <div>
          {/* It stands under both boxes, so it says which one it moves. The slider carries the same words. */}
          <p aria-hidden className="mt-2 text-note text-ink-muted" data-slide-label>{words.slide(f.when(period))}</p>
          <Range label={words.slide(f.when(period))} min={0} max={slideTo} step={slideBy} value={Math.min(slideTo, now)} said={money(L, iso, now)} set={(v) => setOwn({ ...own, [iso]: { ...mine, now: f.num(slid(v)), slid: exampleThen ? "1" : undefined } })} />
        </div>
      ) : <div aria-hidden className="h-g2" />}
      {(wrong("then") || wrong("now")) && <p id="own-help" role="alert" className={cn("mt-1 text-note", WRONG)}><AlertIcon /><span>{words.wrong(f.num(2500))}</span></p>}

      <div ref={tilt.cardRef} className="verdict" data-card-tone={tone} aria-live="polite" onPointerMove={tilt.onPointerMove} onPointerLeave={tilt.onPointerLeave}>
        <div data-verdict data-tone={tone}>
        {out ? (
          <>
            {other ? (
              <>
                <p className="text-row font-semibold text-ink" data-two>{words.twoAnswers(example)}</p>
                <div className="mt-g1 grid gap-g1 @min-[560px]/verdict:mt-g2 @min-[560px]/verdict:grid-cols-2 @min-[560px]/verdict:gap-x-g3 @min-[560px]/verdict:gap-y-0" data-answers>
                  {[
                    // Each count keeps its own answer.
                    { tone: other.tone, text: judge(out.gap, level), who: `${other.ours}, ${f.through(period)}`, pay: now!, cost: out.needed },
                    { tone: other.tone, text: other.bought ? words.inOtherYears(other.bought) : judge(other.gap, other.level), who: `${other.who === words.bars.afterPrices ? t.paid.afterColon(words.bars.allAges.replace(/^[^:]*:\s*/, "")) : other.who}${other.bought ? "" : `, ${f.through(other.through)}`}${other.metric.is_provisional ? `, ${t.paid.provisional}` : ""}`, pay: cost === null ? null : cost + other.gap, cost },
                  ].map((a, i) => (
                    <div key={a.who} className="border-t border-hairline pt-1 @min-[560px]/verdict:row-span-2 @min-[560px]/verdict:grid @min-[560px]/verdict:grid-rows-subgrid @min-[560px]/verdict:gap-y-0 @min-[560px]/verdict:pt-g1" data-result-of={i ? "other" : "ours"} data-tone={a.tone}>
                      <p className={cn("answer pair first-letter:uppercase", TEXT[a.tone])} data-big>{a.text}</p>
                      <p className="text-note text-ink-muted @min-[560px]/verdict:mt-1">{a.pay === null ? a.who : rich(words.paidWho(money(L, iso, a.pay), money(L, iso, a.cost!), a.who))}</p>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className={cn("answer first-letter:uppercase", TEXT[tone])} data-big>{example ? words.example(said) : said}</p>
            )}
          </>
        ) : (
          <p className="answer text-ink-muted">{mine.then === undefined ? words.typeBoth(from) : words.check}</p>
        )}
        </div>
        {out && (
          <p className="mt-g2 text-row text-ink-muted" data-needed>
            {/* Two answers can be judged over two periods: each names its own cost. */}
            {other ? words.neededBoth(money(L, iso, then!), from) : (
              <>
                {rich(words.needed(money(L, iso, then!), from, money(L, iso, out.needed), f.when(period)))} {rich((average ? words.reached : words.earned)(money(L, iso, now!)))}
              </>
            )}
            {early && <> <span data-provisional>{t.paid.provisionalNote}</span></>}
          </p>
        )}
        {out && costs >= 10 && (level || out.gap < 0) && (
          <p className="verdict-clarifier" data-inflation-clarifier>
            {level ? words.steepInflationEven(changeSize(L, costs)) : words.steepInflationBehind(changeSize(L, costs))}
          </p>
        )}
      </div>

      {spotlight ? (
        <div className="mt-g5">
          <CompareHeader
            title={finding}
            scope={words.since(from).replace(/[.।]$/, "")}
            tickYear={null}
          />
          {colours && <p className="mt-1 text-note text-pretty text-ink-muted">{colours}{L.f.stop}</p>}
        </div>
      ) : (
        <div className="mt-g5">
          <Heading as="h2">{finding}</Heading>
          <Subtitle>{words.since(from)}{colours && ` ${colours}${L.f.stop}`}</Subtitle>
        </div>
      )}
      <Board legend={<Legend tones={[]} line={t.legend.line(from)} words={{ better: "", worse: "", same: "" }} />}>
        <Scale max={hi} marks={marks} text={(v) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${percent(L, v)}`} main={0} />
        <div role="list" data-increases>
          {bars.map((b) => {
            const tone = "tone" in b ? b.tone : "same";
            const pay = b.id === "own" || b.id === "second";
            if (b.rise == null || !b.metric) return pay ? null : <Row key={b.id} data-increase={b.id} name={b.label} metric={null} value={<span className="font-normal">{"stale" in b && b.stale ? words.noNewer(b.stale) : t.common.noFigure}</span>} tone="same" />;
            const said = changed(b.rise, pay && "exact" in b ? (b.exact ?? undefined) : undefined);
            return (
              <Row
                key={b.id} data-increase={b.id} name={b.label} strong={pay} value={said} tone={tone} hooks={{ "data-rise": "" }}
                metric={b.metric}
                after={<>{b.id === "second" && theirCosts !== null && <Dot><span data-costs-then>{words.costsThen(changed(round(theirCosts), theirCosts))}</span></Dot>}</>}
                more={"split" in b && b.split && <span className="block" data-split-note>{words.splitNote}</span>}
                bar={<ChangeBar metric={b.metric} value={b.rise} lo={lo} hi={hi} marks={marks} fill={pay ? "fill-ink" : FILL[tone]} label={words.bar(b.label, said)} />}
              />
            );
          })}
        </div>
      </Board>
      <Footer
        sources={sources}
        note={average ? words.footAverage(counted) : words.footYours}
        about={about}
        tab="your-country"
        title={words.footTitle}
      />
    </>
  );
  // Under Pay: the reader types their own pay, under a heading of its own.
  if (asStep) {
    return (
      <ChartSection data-chart="your-country" data-pay-step="" head={<><p className="flip-section-title mt-g3" data-step-label>{t.paid.tabs.myPay}</p>{headBlock("h2")}</>}>
        {body}
      </ChartSection>
    );
  }
  return (
    <ChartSection data-chart="your-country" head={spotlight ?? headBlock("h1")}>
      {spotlight ? (
        <div className="flip-compare-block">
          <CompareHeader
            title={words.compareTitle}
            scope={words.compareScope(f.num(PERSON.pay), from)}
            tickYear={null}
          />
          {body}
        </div>
      ) : body}
    </ChartSection>
  );
}
