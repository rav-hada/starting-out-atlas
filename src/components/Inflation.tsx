/** What the official price rises did to one month's costs, between any two years, then what each country counts. */

import type { ReactNode } from "react";

import { Board, ChartSection, CompareHeader, Controls, Footer, Heading, Legend, Row, Scale, Segmented, Select, Subtitle, ValueBar } from "@/components/Chart";
import { useCountry } from "@/lib/country";
import type { PriceChecks, StepFile } from "@/lib/data";
import { useLang } from "@/i18n/react";
import { PERSON } from "@/lib/example";
import { useFlipList } from "@/lib/motion";
import { MEASURE, basket, code, inWords, plain, priceSteps, priceThrough, priceYears, signed, type Counted } from "@/lib/step3";
import { country, nameOf, publishers, type About } from "@/lib/story";
import { useKept } from "@/lib/kept";
import { roundEnd } from "@/lib/scale";
import { cn } from "@/lib/utils";

export type View = "costs" | "countries";
/** Kept in place of a year: whatever is newest. */
const NEWEST = 9999;

function Costs({ data, iso, from, to }: { data: StepFile; iso: string; from: number; to: number }) {
  const L = useLang();
  const steps = priceSteps(L, data, iso, from, to);
  const words = L.t.inflation;
  // One scale for every country, so switching country compares like with like.
  const list = useFlipList();
  const max = roundEnd(Math.max(...data.countries.flatMap((c) => priceSteps(L, data, c.iso3, from, to).map((s) => s.cost))));
  return (
    <>
      <Board legend={<Legend tones={steps.map((s) => s.tone)} line={L.t.legend.line(from)} barLabel={L.t.legend.barIsYear} words={{ better: L.t.legend.better(from), worse: L.t.legend.worse(from), same: L.t.legend.same }} />}>
        <Scale max={max} text={(v) => plain(L, v)} main={PERSON.pay} />
        <div ref={list} role="list" className="relative" data-steps>
          {steps.map((s) => {
            const isStart = s.year === from;
            const delta = isStart
              ? L.t.flip.baselineTag(from)
              : s.more === 0
                ? L.t.common.noChange
                : s.tone === "same"
                  ? L.t.common.aboutSame
                  : `${s.more > 0 ? "↑" : "↓"}\u00a0${plain(L, Math.abs(s.more))} ${code(iso)}`;
            return (
              <Row
                key={s.year} data-row={String(s.year)} data-flip={String(s.year)}
                name={s.year}
                metric={s.metric}
                lead={isStart ? <span data-rise>{words.start}</span> : s.rise === null ? undefined : <span data-rise>{signed(L, s.rise)}{words.thatYear}</span>}
                value={<>{plain(L, s.cost)} <span className="font-normal">{code(iso)}</span></>}
                delta={delta}
                baseYear={from}
                compactDelta={isStart}
                hooks={{ "data-cost": "" }}
                tone={s.tone}
                bar={<ValueBar metric={s.metric} now={s.cost} was={PERSON.pay} max={max} tone={s.tone} label={words.bar(L.f.when(s.through), plain(L, s.cost), plain(L, PERSON.pay), from)} />}
              />
            );
          })}
        </div>
      </Board>
    </>
  );
}

/** Full, half or empty: the word beside it says the same. */
function Dot({ counted }: { counted: Counted }) {
  return (
    <span aria-hidden className={cn("relative block h-[14px] w-[14px] shrink-0 overflow-hidden rounded-full border-2", counted === "unknown" ? "border-dashed border-data-neutral" : "border-ink")}>
      {(counted === "yes" || counted === "part") && <span className={cn("absolute inset-y-0 left-0 bg-ink", counted === "yes" ? "w-full" : "w-1/2")} />}
    </span>
  );
}

const ASK = "ask";

/** One country, the same questions as every other, and what each answer means for the reader. Then how good the figure is. */
function Basket({ checks, iso }: { checks: PriceChecks; iso: string }) {
  const c = checks.countries.find((x) => x.iso3 === iso)!;
  const L = useLang();
  const words = L.t.inflation;
  return (
    <>
      <Board>
      <div className={cn(ASK, "ask-heads")} aria-hidden>
        <span>{words.heads.costs}</span><span>{words.heads.counted}</span><span>{words.heads.means}</span>
      </div>
      <div role="list">
        {basket(L, c).rows.map((r) => (
          <div role="listitem" key={r.id} className={ASK} data-row={r.id} data-counted={r.counted}>
            <span className="font-semibold">{r.label}</span>
            <span className={cn("flex items-center gap-2", r.counted === "yes" || r.counted === "part" ? "font-semibold" : "text-ink-muted")}><Dot counted={r.counted} />{words.counted[r.counted]}</span>
            <span className="block text-ink-muted">{r.means}</span>
          </div>
        ))}
      </div>
      </Board>
    </>
  );
}

export default function Inflation({ data, checks, view, setView, about, spotlight }: { data: StepFile; checks: PriceChecks; view: View; setView: (v: View) => void; about: About; spotlight?: ReactNode }) {
  const iso = useCountry(data.countries);
  // Calendar years, then the country's newest four quarters as the last choice.
  const years = priceYears(data, iso);
  const [keptFrom, setFrom] = useKept("inflation-from", years[0]);
  const [keptTo, setTo] = useKept("inflation-to", NEWEST);
  const from = Math.min(keptFrom, years.at(-2)!);
  const to = Math.min(Math.max(keptTo, from + 1), years.at(-1)!);
  const L = useLang();
  const end = priceSteps(L, data, iso, from, to).at(-1)!;
  const office = checks.countries.find((c) => c.iso3 === iso)!;
  const words = L.t.inflation;
  const { rows: asked, people: left } = basket(L, office);
  const { subject, in: inCountry } = country(L, iso);
  const rentCounted = asked.find((r) => r.id === "rent")!.counted;
  // Where no official page says whether buying a home is counted, the page does not say it either.
  const homeStated = asked.find((r) => r.id === "buy")!.counted !== "unknown";
  const sources = publishers(L, data, [MEASURE.cpi], [iso]);
  const note = [
    ...(view === "countries" ? [words.everywhere] : []),
    ...(left.length ? [words.alsoLeaves(subject, left[0])] : []),
  ].join(" · ");
  const base = inWords(L, iso, PERSON.pay);
  // The end year can be the newest four quarters, whose label needs a wider box than a year.
  const pick = (label: string, value: number, options: number[], set: (y: number) => void, width = "sm:w-[140px]") => (
    <Select label={label} value={value} pick={(v) => set(Number(v))} options={options.map((y) => ({ value: y, label: L.f.through(priceThrough(data, iso, y)) }))} className={width} />
  );
  const headBlock = (as: "h1" | "h2") => (
    <>
      <div aria-live="polite">
        <Heading as={as}>
          {view === "costs"
            ? words.costsHeading({ inCountry, base, from, cost: inWords(L, iso, end.cost), when: L.f.when(end.through) })
            : words.countsHeading(inCountry, rentCounted === "part", homeStated)}
        </Heading>
      </div>
      <Subtitle>
        {view === "costs" ? words.costsLine(base, from, homeStated) : words.countsLine}
      </Subtitle>
    </>
  );
  const compareHeader = (
    <CompareHeader
      title={view === "costs" ? L.t.flip.compareInflationTitle(nameOf(L, iso)) : L.t.flip.compareCountsTitle(office.office)}
      scope={view === "costs" ? L.t.flip.compareScope.inflationCosts(L.f.num(PERSON.pay), from) : L.t.flip.compareScope.inflationCounts()}
      tickYear={view === "costs" ? from : null}
    />
  );
  const body = (
    <>
      {!spotlight && (
        <Segmented options={[{ id: "costs", label: words.views.costs }, { id: "countries", label: words.views.countries }]} value={view} pick={setView} label={words.viewsLabel} className="mt-g3 sm:w-[480px]" />
      )}
      {view === "costs" && (
        <Controls>
          {pick(words.fromYear, from, years.slice(0, -1), (y) => { setFrom(y); if (to <= y) setTo(y + 1); })}
          {pick(words.toYear, to, years.filter((y) => y > from), (y) => setTo(y === years.at(-1) ? NEWEST : y), "max-sm:col-span-2 max-sm:max-w-[260px] sm:w-[250px]")}
        </Controls>
      )}
      <div data-view-body>{view === "costs" ? <Costs data={data} iso={iso} from={from} to={to} /> : <Basket checks={checks} iso={iso} />}</div>
      <Footer
        sources={view === "countries" ? office.office : sources}
        note={note || undefined}
        about={about}
        tab="inflation"
        title={view === "costs" ? words.footCosts : words.footCounts}
      />
    </>
  );
  return (
    <ChartSection data-chart="inflation" data-view={view} head={spotlight ?? headBlock("h1")}>
      {spotlight ? <div className="flip-compare-block">{compareHeader}{body}</div> : body}
    </ChartSection>
  );
}
