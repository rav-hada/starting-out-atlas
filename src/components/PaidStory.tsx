import { useMemo, useState } from "react";

import { ChapterSpotlight } from "@/components/ChapterSpotlight";
import { Board, ChartSection, CompareFootnote, CompareHeader, Figures, Footer, GroupTitle, Legend, PageTabs, Row, Scale, Segmented, ValueBar, sharedPeriodOf } from "@/components/Chart";
import { Handoff } from "@/components/CountryCard";
import { Dot, dotted } from "@/components/Dot";
import CanIBuy, { MoveCheck } from "@/components/CanIBuy";
import Inflation, { type View } from "@/components/Inflation";
import PaidCountry from "@/components/PaidCountry";
import Feedback from "@/components/Feedback";
import { FEEDBACK_ON } from "@/lib/feedbackOn";
import { setCountry, useCountry } from "@/lib/country";
import type { PriceChecks, StepFile } from "@/lib/data";
import {
  buildBuyFlipModel,
  buildInflationFlipModel,
  buildPayFlipModel,
  buildRentFlipModel,
  buyPriceChart,
  factReserveTexts,
  type BuySlice,
  type SliceOption,
} from "@/lib/flipCard";
import type { Lang } from "@/i18n/lang";
import { useLang } from "@/i18n/react";
import { PERSON } from "@/lib/example";
import { longViewCard, longViewChart } from "@/lib/longView";
import { swap, toTop, useFlipList } from "@/lib/motion";
import { unpackPaid } from "@/lib/slim";
import { MEASURE, changeChart, moneyName, sum, type ChartId } from "@/lib/step3";
import { nameOf, publishers, type About } from "@/lib/story";
import { useKept } from "@/lib/kept";
import { TEXT } from "@/lib/tones";
import { cn } from "@/lib/utils";

/** Per-tab spotlight state owned by PaidStory so flip and details never leak across hidden tabs. */
interface SpotlightState {
  flipped: boolean;
  setFlipped: (v: boolean) => void;
  detailsOpen: boolean;
  setDetailsOpen: (v: boolean) => void;
  scrub: { key: string; index: number } | null;
  setScrub: (key: string, index: number | null) => void;
  tabSwitchSeq: number;
}

/** What each chart is made of, for the line that says who published it. */
const FOOT: Record<ChartId, { tab: string; measures: string[] }> = {
  pay: { tab: "pay", measures: [MEASURE.pay, MEASURE.cpi] },
  rent: { tab: "renting", measures: [MEASURE.pay, MEASURE.rentIndex] },
  buy: { tab: "buying", measures: [MEASURE.pay, MEASURE.house, MEASURE.payment, MEASURE.mortgageRate] },
};
/** The steps of the scale. The key names the 2019 line, so no step repeats the year and each has room. */
const STEP: Record<ChartId | "price", (L: Lang, v: number) => string> = {
  pay: (L, v) => L.f.num(v),
  rent: ({ f }, v) => f.percentOf(f.num(v)),
  buy: ({ f }, v) => f.percentOf(f.num(v)),
  price: (L, v) => L.f.num(v),
};

/** Pay, Renting and Buying are one chart with three sets of figures (plus home price years-of-pay slice on Buying). */
function Change({
  data,
  id,
  checks,
  about,
  rated,
  spot,
  buySlice = "loan",
  setBuySlice,
  era = 2019,
  setEra,
}: {
  data: StepFile;
  id: ChartId;
  checks: PriceChecks;
  about: About;
  rated: string[];
  spot: SpotlightState;
  buySlice?: BuySlice;
  setBuySlice?: (s: BuySlice) => void;
  /** Home price only: since 2019, or the long view since 1995. */
  era?: Era;
  setEra?: (e: Era) => void;
}) {
  const mine = useCountry(data.countries);
  const L = useLang();
  const { t } = L;
  const isPrice = id === "buy" && buySlice === "price";
  const tabId = id === "rent" ? "renting" : id === "buy" ? "buying" : "pay";
  const scrubKey = id === "buy" ? `${mine}|buying|${buySlice}|${era}` : `${mine}|${tabId}`;
  const activeScrub = spot.scrub?.key === scrubKey ? spot.scrub.index : null;
  // Home price since 1995: the card, its back and the chart all read the long view, so a country has one value on screen.
  const long = isPrice && era === 1995 && !!data.long_view;
  const { model, factFor } = id === "pay"
    ? buildPayFlipModel(L, data, checks, about, mine, "pay")
    : id === "rent"
      ? buildRentFlipModel(L, data, checks, about, mine)
      : long
        ? longViewCard(L, data, mine, about, () => setEra?.(2019))
        : buildBuyFlipModel(L, data, checks, about, mine, rated, buySlice, "buying");
  const reserveFactTexts = factReserveTexts(factFor, model.points);
  const slices: SliceOption<string>[] = id === "buy" && setBuySlice
    ? [
        { id: "loan", label: t.flip.sliceLabels.buyLoan },
        { id: "price", label: t.flip.sliceLabels.buyPrice },
      ]
    : [{ id, label: t.paid.tabs[tabId] }];
  const c = isPrice ? buyPriceChart(L, data, checks, mine) : changeChart(L, data, id, checks, mine, rated);
  const foot = isPrice ? { tab: "buying", measures: [MEASURE.pay, MEASURE.house] } : FOOT[id];
  const list = useFlipList();
  const all = c.groups.flatMap((g) => g.rows);
  const allMetrics = all.map((r) => r.metric);
  const shared = sharedPeriodOf(allMetrics);
  const scopeBase = id === "pay"
    ? t.flip.compareScope.pay()
    : id === "rent"
      ? t.flip.compareScope.rent()
      : isPrice
        ? t.flip.compareScope.buyPrice()
        : t.flip.compareScope.buyLoan();
  // "All ages" is said once in the header; a row names its group only where it differs.
  const allAges = t.paid.short.all;
  const ownWho = (r: { who?: string; second: boolean }) => (r.second ? r.who : r.who?.split(" · ").filter((w) => w !== allAges).join(" · ") || undefined);
  const scopeAges = all.some((r) => !r.second && r.who?.split(" · ").includes(allAges)) ? `${scopeBase} · ${t.flip.allAgesUnlessNoted}` : scopeBase;
  // Rows show today's home price; where it started is the same for every country, so it is said once here.
  const scopeLabel = id === "buy" && !isPrice && all.some((r) => r.price) ? `${scopeAges} · ${t.flip.homeExample(L.f.num(PERSON.homeYears), PERSON.year)}` : scopeAges;
  const sources = publishers(L, data, foot.measures, all.map((r) => r.iso), [...(all.some((r) => r.second) ? [t.officialStatistics] : [])]);
  const words = id === "pay" ? { better: t.paid.pay.right, worse: t.paid.pay.left, same: t.paid.group.even } : { better: t.legend.better(PERSON.year), worse: t.legend.worse(PERSON.year), same: t.legend.same };
  // Grey can also mean that the two pay counts disagree, and then the key says both.
  if (all.some((r) => r.differ)) words.same = t.legend.sameOrSplit;
  // Home price only: the long view since 1995, where official series reach back that far.
  // One switch, in the card's header: it moves the card and the chart together.
  const eraSwitch = isPrice && setEra && data.long_view ? (
    <div className="flip-compare-row"><span className="flip-compare-label" aria-hidden="true">{t.longView.switchLabel}</span><Segmented label={t.longView.switchLabel} options={ERAS.map((y) => ({ id: String(y), label: y === 1995 ? t.longView.parents(y) : String(y) }))} value={String(era)} pick={(y) => swap("view", () => setEra(Number(y) as Era))} className="era-switch" /></div>
  ) : null;
  return (
    <ChartSection data-chart={id} head={
      <ChapterSpotlight
        sectionTitle={t.common.yourCountry}
        factText={factFor(activeScrub)}
        reserveFactTexts={reserveFactTexts}
        model={model}
        countries={data.countries}
        onCountryChange={(nextIso) => {
          setCountry(nextIso);
          spot.setScrub(scrubKey, null);
        }}
        slices={slices}
        activeSlice={id === "buy" && setBuySlice ? buySlice : id}
        onSliceChange={(next) => {
          if (id === "buy" && setBuySlice && (next === "loan" || next === "price")) {
            setBuySlice(next);
          }
          spot.setScrub(scrubKey, null);
        }}
        selectorLabel={t.flip.selectorLabel}
        flipped={spot.flipped}
        onFlippedChange={spot.setFlipped}
        scrubbedIndex={activeScrub}
        onScrubChange={(idx) => spot.setScrub(scrubKey, idx)}
        detailsOpen={spot.detailsOpen}
        onDetailsOpenChange={spot.setDetailsOpen}
        tabSwitchSeq={spot.tabSwitchSeq}
        compare={eraSwitch}
      />
    }>
      <div className="flip-compare-block">
        {long ? <LongBoard data={data} about={about} mine={mine} /> : <>
        <CompareHeader
          title={t.flip.compareAll(L.f.num(data.countries.length))}
          scope={scopeLabel}
          sharedPeriod={shared}
          tickYear={id === "pay" ? null : 2019}
        />
        <Figures of={allMetrics} sharedPeriod={shared}>
          <Board className={id === "buy" && !isPrice ? "with-extra" : undefined} legend={<Legend tones={all.filter((r) => r.pay !== null).map((r) => r.tone)} line={c.line === undefined ? undefined : t.legend.line(PERSON.year)} barLabel={t.legend.barIsLatest} words={words} note={id === "pay" || isPrice ? undefined : t.paid.pointsNote} />}>
            <Scale max={c.max} text={(v) => STEP[isPrice ? "price" : id](L, v)} main={c.line} />
            <div ref={list} className="relative">
              {c.groups.map((g) => (
                <div key={g.id} data-group={g.id} className={cn("group-of", g.id === "mine" && "mine")}>
                  <GroupTitle>{g.title}</GroupTitle>
                  {!g.rows.length && <p className="text-row text-ink-muted" data-no-figure>{t.common.noFigureFor(nameOf(L, mine))}</p>}
                  <div role="list">
                    {g.rows.map((r, i) => (
                      <Row
                        // The reader's own rows are slots: choosing another country moves their bars.
                        key={g.id === "mine" ? i : `${r.iso}${r.second}`}
                        className={cn(r.second && "row-second", g.rows[i + 1]?.second && "row-pair")}
                        data-row={r.iso}
                        data-flip={`${r.iso}${r.second}`}
                        data-second={String(r.second)}
                        name={r.second && r.who ? dotted(r.who) : r.name}
                        metric={r.metric}
                        lead={!r.second && ownWho(r) ? dotted(ownWho(r)!) : undefined}
                        leadHooks={!r.second && ownWho(r) ? { "data-who": true } : undefined}
                        // A row a change of survey ends already names its year. A count of other years has no period of ours.
                        dated={r.otherYears ? "other years" : r.stopped ? "year" : undefined}
                        more={
                          <>
                            {r.note && <span className="block" data-row-note>{r.note}</span>}
                            {!isPrice && r.priceOnly ? null : r.pay === null || (!isPrice && r.cost === null) ? <span data-earns>{t.paid.otherYears}</span> : isPrice ? null : (
                              <span className="dot-line block" title={t.paid.amountsIn(moneyName(L, r.iso))}>
                                <span className="whitespace-nowrap" data-earns>{t.paid.earns} {sum(L, r.iso, r.pay)}</span><Dot><span className="inline-block whitespace-nowrap" data-costs>{t.paid[id].costShort}{"\u00a0"}{sum(L, r.iso, r.cost!)}</span></Dot>
                              </span>
                            )}
                          </>
                        }
                        // No bar where there is no figure for these years: an empty one would read as "no change".
                        bar={r.pay === null || (!isPrice && r.priceOnly) ? undefined : <ValueBar metric={r.metric} {...c.bar(r)} max={c.max} tone={r.tone} label={t.paid.bar(r.name, r.who, r.result)} />}
                        value={r.result}
                        delta={r.changeLong ?? r.change}
                        tone={r.tone}
                        hooks={{ "data-result": "" }}
                        extra={
                          !isPrice && r.price && (
                            <>
                              <span className={r.priceOnly ? TEXT[r.tone] : "text-ink"} data-price>{t.paid.buy.price(r.price.text)}</span>
                            </>
                          )
                        }
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Board>
          <CompareFootnote metrics={allMetrics} />
          <Footer sources={sources} note={c.note} about={about} tab={foot.tab} title={t.paid[id].footTitle}>
            <p>{c.whose}</p>
          </Footer>
        </Figures>
        </>}
      </div>
    </ChartSection>
  );
}

type Era = 2019 | 1995;
const ERAS: Era[] = [2019, 1995];

/** Home price since 1995: the same rows and bars, against the example home of 1995; countries whose series start later are named with that year. */
function LongBoard({ data, about, mine }: { data: StepFile; about: About; mine: string }) {
  const L = useLang();
  const { t } = L;
  const c = longViewChart(L, data, mine);
  const list = useFlipList();
  const shared = sharedPeriodOf(c.metrics);
  const tones = c.groups.flatMap((g) => g.rows).filter((r) => r.now !== null).map((r) => r.tone);
  return (
    <>
      <CompareHeader title={c.title} scope={t.longView.scope(L.f.num(PERSON.homeYears), c.from)} sharedPeriod={shared} tickYear={c.from} />
      <Figures of={c.metrics} sharedPeriod={shared}>
        <Board legend={<Legend tones={tones} line={t.legend.line(c.from)} barLabel={t.legend.barIsLatest} words={{ better: t.legend.better(c.from), worse: t.legend.worse(c.from), same: t.legend.same }} />}>
          <Scale max={c.max} text={(v) => L.f.num(v)} main={c.line} />
          <div ref={list} className="relative" data-long-view>
            {c.groups.map((g) => (
              <div key={g.id} data-group={g.id} className={cn("group-of", g.id === "mine" && "mine")}>
                <GroupTitle>{g.title}</GroupTitle>
                <div role="list">
                  {g.rows.map((r, i) => (
                    <Row
                      key={g.id === "mine" ? i : r.iso}
                      data-row={r.iso}
                      data-flip={r.iso}
                      name={r.name}
                      metric={r.metric}
                      baseYear={c.from}
                      more={r.why ? <span className="block" data-why>{r.why}</span> : undefined}
                      bar={r.now === null || !r.metric ? undefined : <ValueBar metric={r.metric} now={r.now} was={c.line} max={c.max} tone={r.tone} label={t.paid.bar(r.name, t.paid.short.all, r.result)} />}
                      value={r.result}
                      delta={r.change}
                      tone={r.tone}
                      hooks={{ "data-result": "" }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Board>
        <CompareFootnote metrics={c.metrics} />
        <Footer sources={t.longView.sources} about={about} tab="buying" title={t.paid.buy.footTitle}>
          <p>{t.longView.whose(c.from)}</p>
        </Footer>
      </Figures>
    </>
  );
}

function InflationSpot({
  data,
  checks,
  view,
  setView,
  about,
  spot,
}: {
  data: StepFile;
  checks: PriceChecks;
  view: View;
  setView: (v: View) => void;
  about: About;
  spot: SpotlightState;
}) {
  const L = useLang();
  const iso = useCountry(data.countries);
  const scrubKey = `${iso}|inflation|${view}`;
  const activeScrub = spot.scrub?.key === scrubKey ? spot.scrub.index : null;
  const { model, factFor } = buildInflationFlipModel(L, data, checks, about, iso, view);
  const reserveFactTexts = factReserveTexts(factFor, model.points);
  const slices: SliceOption<View>[] = [
    { id: "costs", label: L.t.flip.sliceLabels.inflationCosts },
    { id: "countries", label: L.t.flip.sliceLabels.inflationCounts },
  ];
  return (
    <Inflation
      data={data}
      checks={checks}
      view={view}
      setView={(v) => swap("view", () => setView(v))}
      about={about}
      spotlight={
        <ChapterSpotlight
          sectionTitle={L.t.common.yourCountry}
          factText={factFor(activeScrub)}
          reserveFactTexts={reserveFactTexts}
          model={model}
          countries={data.countries}
          onCountryChange={(nextIso) => {
            setCountry(nextIso);
            spot.setScrub(scrubKey, null);
          }}
          slices={slices}
          activeSlice={view}
          onSliceChange={(next) => {
            setView(next);
            spot.setScrub(scrubKey, null);
          }}
          selectorLabel={L.t.flip.selectorLabel}
          flipped={spot.flipped}
          onFlippedChange={spot.setFlipped}
          scrubbedIndex={activeScrub}
          onScrubChange={(idx) => spot.setScrub(scrubKey, idx)}
          detailsOpen={spot.detailsOpen}
          onDetailsOpenChange={spot.setDetailsOpen}
          tabSwitchSeq={spot.tabSwitchSeq}
        />
      }
    />
  );
}

export default function PaidStory({ packed, chapter = "pay" }: { packed: string; chapter?: "pay" | "home" }) {
  const { data, home, checks, about, passport } = useMemo(() => unpackPaid(packed), [packed]);
  // Which half of the Inflation tab is showing: its "Next" goes to the other half first.
  const [view, setView] = useKept<View>("inflation-view", "costs");
  const [buySlice, setBuySlice] = useKept<BuySlice>("buy-slice", "loan");
  const [era, setEra] = useKept<Era>("buy-era", 2019);
  const [flippedByTab, setFlippedByTab] = useState<Record<string, boolean>>({});
  const [detailsByTab, setDetailsByTab] = useState<Record<string, boolean>>({});
  const [scrub, setScrubState] = useState<{ key: string; index: number } | null>(null);
  const [tabSwitchSeq, setTabSwitchSeq] = useState(0);
  const spotFor = (tabId: string): SpotlightState => ({
    flipped: !!flippedByTab[tabId],
    setFlipped: (v) => setFlippedByTab((prev) => (prev[tabId] === v ? prev : { ...prev, [tabId]: v })),
    detailsOpen: !!detailsByTab[tabId],
    setDetailsOpen: (v) => setDetailsByTab((prev) => (prev[tabId] === v ? prev : { ...prev, [tabId]: v })),
    scrub,
    setScrub: (key, index) => setScrubState(index === null ? null : { key, index }),
    tabSwitchSeq,
  });
  const L = useLang();
  const { tabs } = L.t.paid;
  const rated = home.countries.map((c) => c.iso3);
  const pay = [
    {
      id: "pay", act: "pay" as const, label: tabs.pay,
      body: (
        <>
          <Change data={data} id="pay" checks={checks} about={about} rated={rated} spot={spotFor("pay")} />
          {/* The reader's own pay, typed: a step of Pay, not a tab of its own, so the country card is never shown twice. */}
          <PaidCountry data={data} checks={checks} about={about} step />
        </>
      ),
    },
    { id: "prices", act: "pay" as const, label: tabs.inflation, body: <InflationSpot data={data} checks={checks} view={view} setView={setView} about={about} spot={spotFor("inflation")} />, next: view === "costs" ? { label: L.t.inflation.next, go: () => swap("view", () => setView("countries")) } : undefined },
    { id: "rent", act: "pay" as const, label: tabs.renting, body: <Change data={data} id="rent" checks={checks} about={about} rated={rated} spot={spotFor("renting")} /> },
    { id: "move", act: "pay" as const, label: L.t.move.view, body: <MoveCheck home={home} countries={data.countries} about={about} /> },
  ];
  const own = [
    { id: "home-price", act: "home" as const, label: tabs.buying, body: <Change data={data} id="buy" checks={checks} about={about} rated={rated} spot={spotFor("buying")} buySlice={buySlice} setBuySlice={setBuySlice} era={era} setEra={setEra} /> },
    {
      id: "can-i-afford",
      act: "home" as const,
      label: tabs.canIBuy,
      body: (
        <CanIBuy
          home={home}
          countries={data.countries}
          about={about}
          passport={passport}
          onViewHomePrices={() => {
            setBuySlice("price");
            window.location.hash = "home-price";
            toTop();
          }}
        />
      ),
    },
  ];
  return (
    <>
      <PageTabs
        variant="spotlight"
        label={chapter === "home" ? L.t.pages.home : L.t.pages.pay}
        header={<h1 className="flip-page-title">{chapter === "home" ? L.t.pages.home : L.t.pages.pay}</h1>}
        onTabChange={() => {
          setScrubState(null);
          setTabSwitchSeq((n) => n + 1);
        }}
        handoff={(from) => <Handoff passport={passport} countries={data.countries} from={from} />}
        tabs={chapter === "home" ? own : pay}
      />
      {FEEDBACK_ON && <Feedback countries={data.countries} own="pay-your-country" />}
    </>
  );
}
