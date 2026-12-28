import { useMemo, useState, type ReactNode } from "react";

import { ChapterSpotlight } from "@/components/ChapterSpotlight";
import { Board, ChartSection, CompareFootnote, CompareHeader, Estimate, Figures, Footer, GroupTitle, Heading, LINK, Legend, MARK_INFO_ICON, PageTabs, Row, Scale, Subtitle, ValueBar, sharedPeriodOf } from "@/components/Chart";
import { Handoff } from "@/components/CountryCard";
import Feedback from "@/components/Feedback";
import { FEEDBACK_ON } from "@/lib/feedbackOn";
import { joined } from "@/i18n/format";
import { setCountry, useCountry } from "@/lib/country";
import type { StepFile } from "@/lib/data";
import { buildJobCountryFlipModel, buildJobOpeningsFlipModel, buildJobRateFlipModel, factReserveTexts, type CountryAgeSlice, type SliceOption } from "@/lib/flipCard";
import type { Lang } from "@/i18n/lang";
import { useLang } from "@/i18n/react";
import { useFlipList } from "@/lib/motion";
import type { Shown } from "@/lib/metric";
import { unpackJob } from "@/lib/slim";
import { FEW_VACANCIES, OPENINGS, RATES, countryChart, footSources, heads, jobCountries, newSurvey, openingsChart, rateChart, signedSize, surveyChanges, type Broke, type Count, type OtherRow, type RateMeasure, type RateRow } from "@/lib/step1";
import { country, nameOf, type About, type Tone } from "@/lib/story";
import { useKept } from "@/lib/kept";
import { cn } from "@/lib/utils";

/** Per-tab spotlight state owned by JobStory so flip and details never leak across hidden tabs. */
interface SpotlightState {
  flipped: boolean;
  setFlipped: (v: boolean) => void;
  detailsOpen: boolean;
  setDetailsOpen: (v: boolean) => void;
  scrub: { key: string; index: number } | null;
  setScrub: (key: string, index: number | null) => void;
  tabSwitchSeq: number;
}

/** Countries with a figure made in another way: kept apart and left out of the count in the heading. With no `max` they do not compare, so the reason stands where the bar would. */
function Others({ rows, title, max, unit, className }: { rows: OtherRow[]; title: string; max?: number; unit?: string; className?: string }) {
  const { t, f } = useLang();
  if (!rows.length) return null;
  return (
    <div className={cn("group-of", className)} data-others>
      <GroupTitle>{title}</GroupTitle>
      <div role="list">
        {rows.map((r) => (
          <Row
            key={r.iso} data-other={r.iso} data-flip={r.iso}
            name={r.name} metric={r.metric} lead={<Was text={r.was} unit={unit} />} value={r.now} unit={unit} delta={r.change} tone={r.tone}
            bar={max
              ? <ValueBar metric={r.metric} {...r.value} max={max} tone={r.tone} label={t.job.bar(r.name, r.was, r.now, f.when(r.through))} />
              : <span className="row-bar self-center text-note text-ink-muted">{r.why}</span>}
          />
        ))}
      </div>
    </div>
  );
}

/** "2019: 54", under a name: what the black line stands for. */
function Was({ text, unit }: { text: string; unit?: string }) {
  const { t } = useLang();
  return <span data-was>{t.flip.fromShort(2019, unit ? `${text} ${unit}` : text)}</span>;
}

/** Tappable pill for surveys that ask about work only from age 16, revealing the full note inline. */
function FifteenPill({ label, note }: { label: string; note: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="block">
      <span className="mark-pills">
        <button type="button" className="mark-pill" data-fifteen-pill aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <span className="mark-pill-face"><span>{label}</span>{MARK_INFO_ICON}</span>
        </button>
      </span>
      {open && <span className="mark-note" role="note" data-fifteen>{note}</span>}
    </span>
  );
}

/** "shown to 2024", on a row a change of survey ends. */
function ShownTo({ year }: { year: number }) {
  const { t } = useLang();
  return <span className="block" data-shown-to>{t.paid.shownTo(year)}</span>;
}

/** The key of every chart on this page. */
function Marks({ tones }: { tones: Tone[] }) {
  const { t } = useLang();
  return <Legend tones={tones} line={t.legend.line(2019)} barLabel={t.legend.barIsLatest} words={{ better: t.legend.better(2019), worse: t.legend.worse(2019), same: t.legend.same }} />;
}

/** A chart's countries with the reader's own first: moved there, never repeated. `apart` says why theirs is not counted. */
function Ranked<R extends { iso: string }>({ iso, name, rows, broke, others, row, apart, max, unit }: {
  iso: string; name: string; rows: R[]; broke: Broke<R>[]; others: OtherRow[]; row: (r: R, slot?: string) => ReactNode; apart: { mine: string; group: string }; max?: number; unit?: string;
}) {
  const mine = rows.find((r) => r.iso === iso);
  const mineApart = others.find((r) => r.iso === iso);
  const mineBroke = broke.find((g) => g.rows.some((r) => r.iso === iso));
  const list = useFlipList();
  const { t } = useLang();
  return (
    <div ref={list} className="relative">
      {mine && (
        <div className="group-of mine" data-mine>
          <GroupTitle>{t.common.yourCountry}</GroupTitle>
          {/* One slot, whichever the country, so its bar moves when the choice does. */}
          <div role="list">{row(mine, "mine")}</div>
        </div>
      )}
      {mineApart && <div data-mine><Others className="mine" rows={[mineApart]} max={max} unit={unit} title={apart.mine} /></div>}
      {mineBroke && (
        <div className="group-of mine" data-mine data-broke>
          <GroupTitle>{mineBroke.mine}</GroupTitle>
          <div role="list">{row(mineBroke.rows.find((r) => r.iso === iso)!, "mine")}</div>
        </div>
      )}
      {!mine && !mineApart && !mineBroke && (
        <div className="group-of mine" data-mine>
          <GroupTitle>{t.common.yourCountry}</GroupTitle>
          <p className="text-row text-ink-muted" data-no-figure>{t.common.noFigureFor(name)}</p>
        </div>
      )}
      <div className="group-of">
        <GroupTitle>{t.common.otherCountries}</GroupTitle>
        <div role="list">{rows.filter((r) => r !== mine).map((r) => row(r))}</div>
      </div>
      <Others rows={others.filter((r) => r !== mineApart)} max={max} unit={unit} title={apart.group} />
      {broke.map((g) => {
        const left = g.rows.filter((r) => r.iso !== iso);
        return left.length > 0 && (
          <div className="group-of" key={g.title} data-broke>
            <GroupTitle>{g.title}</GroupTitle>
            <div role="list">{left.map((r) => row(r))}</div>
          </div>
        );
      })}
    </div>
  );
}

function Hunting({ data, about, measure, setMeasure, spot }: { data: StepFile; about: About; measure: RateMeasure; setMeasure: (m: RateMeasure) => void; spot: SpotlightState }) {
  const L = useLang();
  const c = rateChart(L, data, measure);
  const iso = useCountry(data.countries);
  const scrubKey = `${iso}|job-hunting|${measure}`;
  const activeScrub = spot.scrub?.key === scrubKey ? spot.scrub.index : null;
  const { model, factFor } = buildJobRateFlipModel(L, data, about, iso, measure);
  const reserveFactTexts = factReserveTexts(factFor, model.points);
  const slices: SliceOption<RateMeasure>[] = [
    { id: "jobless_per_1000", label: L.t.flip.sliceLabels.ages1524, ariaLabel: L.t.job.showOption(L.t.job.rates.jobless_per_1000.label, "15–24") },
    { id: "jobless_per_1000_25_34", label: L.t.flip.sliceLabels.ages2534, ariaLabel: L.t.job.showOption(L.t.job.rates.jobless_per_1000_25_34.label, "25–34") },
    { id: "long_jobless_per_1000", label: L.t.flip.sliceLabels.long1524, ariaLabel: L.t.job.showOption(L.t.job.rates.long_jobless_per_1000.label, "15–24") },
    { id: "neet_per_1000", label: L.t.flip.sliceLabels.neet1524, ariaLabel: L.t.job.showOption(L.t.job.rates.neet_per_1000.label, "15–24") },
  ];
  const all = [...c.rows, ...c.broke.flatMap((g) => g.rows)];
  const allMetrics = [...all, ...c.others].map((r) => r.metric);
  const shared = sharedPeriodOf(allMetrics);
  const shown = [...all, ...c.others].map((r) => r.iso);
  const changed = surveyChanges(L, data, measure).map((x) => nameOf(L, x));
  const restarted = newSurvey(L, data, measure, "IND");
  const note = [...(restarted ? [restarted] : []), ...(changed.length ? [L.t.job.surveyChanged(L.f.list(changed))] : []), ...c.others.map((o) => L.t.job.whyNote(o.name, o.why)), ...(c.missing.length ? [L.t.common.noFigureList(L.f.list(c.missing))] : [])].map((s) => s.replace(/[.।]+$/, "")).join(" · ");
  const row = (r: RateRow, slot = r.iso) => (
    <Row
      key={slot} data-row={r.iso} data-flip={r.iso}
      name={r.name} metric={r.metric} lead={<Was text={r.wasText} unit={L.t.flip.units.per1000(L.f.num(1000))} />} dated={r.stopped ? "year" : undefined} more={r.stopped && <ShownTo year={r.year} />} value={r.nowText} unit={L.t.flip.units.per1000(L.f.num(1000))} delta={r.change} tone={r.tone}
      bar={<ValueBar metric={r.metric} now={r.now} was={r.was} max={c.max} tone={r.tone} label={L.t.job.bar(r.name, r.wasText, r.nowText, L.f.when(r.through))} />}
    />
  );
  return (
    <ChartSection data-chart="hunting" data-measure={measure} head={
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
        activeSlice={measure}
        onSliceChange={(next) => {
          setMeasure(next);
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
    }>
      <div className="flip-compare-block">
        <CompareHeader
          title={L.t.flip.compareAll(L.f.num(data.countries.length))}
          scope={L.t.flip.compareScope.hunting(RATES.find((r) => r.id === measure)!.age, measure !== "neet_per_1000")}
          sharedPeriod={shared}
        />
        <Figures of={allMetrics} sharedPeriod={shared}>
          <Board legend={<Marks tones={all.map((r) => r.tone)} />}>
            <Scale max={c.max} />
            <Ranked iso={iso} name={nameOf(L, iso)} rows={c.rows} broke={c.broke} others={c.others} row={row} apart={L.t.job.estimate(c.rows.length)} max={c.max} unit={L.t.flip.units.per1000(L.f.num(1000))} />
          </Board>
          <CompareFootnote metrics={allMetrics} />
          <Footer sources={footSources(L, data, [measure], shown)} note={note || undefined} about={about} tab="job-hunting" title={L.t.job.aboutHunting} />
        </Figures>
      </div>
    </ChartSection>
  );
}

function Openings({ data, about, spot }: { data: StepFile; about: About; spot: SpotlightState }) {
  const L = useLang();
  const c = openingsChart(L, data);
  const iso = useCountry(data.countries);
  const scrubKey = `${iso}|open-jobs`;
  const activeScrub = spot.scrub?.key === scrubKey ? spot.scrub.index : null;
  const { model, factFor } = buildJobOpeningsFlipModel(L, data, about, iso);
  const reserveFactTexts = factReserveTexts(factFor, model.points);
  const all = [...c.rows, ...c.broke.flatMap((g) => g.rows)];
  const allMetrics = [...all, ...c.others].map((r) => r.metric);
  const shared = sharedPeriodOf(allMetrics);
  const shown = [...all, ...c.others].map((r) => r.iso);
  const row = (r: (typeof c.rows)[number], slot = r.iso) => (
    <Row
      key={slot} data-row={r.iso} data-flip={r.iso}
      name={r.name} metric={r.metric} lead={<Was text={L.f.fixed(r.was, 1)} unit={L.t.flip.units.perJobs(L.f.fixed(r.was, 1))} />} dated={r.stopped ? "year" : undefined} more={r.stopped ? <ShownTo year={r.year} /> : FEW_VACANCIES.has(r.iso) && <span className="text-note text-ink-muted" data-few-vacancies>{L.t.job.fewVacancies}</span>} value={L.f.fixed(r.now, 1)} unit={L.t.flip.units.perJobs(L.f.fixed(r.now, 1))} delta={r.change} tone={r.tone}
      bar={<ValueBar metric={r.metric} now={r.now} was={r.was} max={c.max} tone={r.tone} label={L.t.job.bar(r.name, L.f.fixed(r.was, 1), L.f.fixed(r.now, 1), L.f.when(r.through))} />}
    />
  );
  return (
    <ChartSection data-chart="openings" head={
      /* Single slice: LiquidGlassSelector hides itself automatically. */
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
        slices={[{ id: "openings", label: L.t.job.tabs.openings }]}
        activeSlice="openings"
        onSliceChange={() => {}}
        selectorLabel={L.t.flip.selectorLabel}
        flipped={spot.flipped}
        onFlippedChange={spot.setFlipped}
        scrubbedIndex={activeScrub}
        onScrubChange={(idx) => spot.setScrub(scrubKey, idx)}
        detailsOpen={spot.detailsOpen}
        onDetailsOpenChange={spot.setDetailsOpen}
        tabSwitchSeq={spot.tabSwitchSeq}
      />
    }>
      <div className="flip-compare-block">
        <CompareHeader
          title={L.t.flip.compareAll(L.f.num(data.countries.length))}
          scope={L.t.flip.compareScope.openings(L.f.num(10))}
          sharedPeriod={shared}
        />
        <Figures of={allMetrics} sharedPeriod={shared}>
          <Board legend={<Marks tones={all.map((r) => r.tone)} />}>
            <Scale max={c.max} />
            <Ranked iso={iso} name={nameOf(L, iso)} rows={c.rows} broke={c.broke} others={c.others} row={row} apart={L.t.job.otherWay(c.rows.length)} unit={L.t.flip.units.perJobs("")} />
          </Board>
          <CompareFootnote metrics={allMetrics} />
          <Footer sources={footSources(L, data, [OPENINGS, "jobless_people_all_ages"], shown)} note={c.missing.length ? L.t.common.noFigureList(c.missingLine) : undefined} about={about} tab="open-jobs" title={L.t.job.aboutOpenings} />
        </Figures>
      </div>
    </ChartSection>
  );
}

/** A step of a scale of people, short enough to stand under a chart. */
const short = ({ t, f }: Lang, v: number) => (v >= 1e6 ? t.units.million(v / 1e6, f.num(v / 1e6)) : f.num(v));

/** A labelled count of people or jobs; all bars of a block share one scale. */
function CountRow({ id, label, count, max, unit, strong, children }: { id: string; label: string; count: Count & { metric: Shown }; max: number; unit?: string; strong?: boolean; children?: ReactNode }) {
  const gap = Math.abs(count.now - count.was);
  const L = useLang();
  return (
    <Row
      data-measure-row={id} strong={strong} name={label} tone={count.tone} compactDelta
      metric={count.metric} lead={<Was text={heads(L, count.was)} unit={unit} />} more={children && <span className="dot-line block">{children}</span>}
      value={heads(L, count.now)}
      unit={unit}
      delta={!gap ? L.t.common.noChange : count.tone === "same" ? L.t.common.aboutSame : signedSize(heads(L, gap), count.now > count.was)}
      bar={<ValueBar metric={count.metric} now={count.now} was={count.was} max={max} tone={count.tone} label={L.t.job.bar(label, heads(L, count.was), heads(L, count.now), L.f.when(count.metric.period))} />}
    />
  );
}

/** Kept in place of a year: whatever is newest. */
const NEWEST = 9999;

const BY_AGE = ["jobless_people", "jobless_people_25_34", "jobless_per_1000", "jobless_per_1000_25_34"];
const AGAINST_JOBS = ["jobless_people_all_ages", "job_openings", OPENINGS];

function Country({ data, about, ageSlice, setAgeSlice, spot }: { data: StepFile; about: About; ageSlice: CountryAgeSlice; setAgeSlice: (s: CountryAgeSlice) => void; spot: SpotlightState }) {
  const L = useLang();
  const words = L.t.job;
  const iso = useCountry(data.countries);
  const scrubKey = `${iso}|your-country|${ageSlice}`;
  const activeScrub = spot.scrub?.key === scrubKey ? spot.scrub.index : null;
  const { model, factFor } = buildJobCountryFlipModel(L, data, about, iso, ageSlice);
  const reserveFactTexts = factReserveTexts(factFor, model.points);
  const slices: SliceOption<CountryAgeSlice>[] = [
    { id: "15-24", label: L.t.flip.sliceLabels.ages1524 },
    { id: "25-34", label: L.t.flip.sliceLabels.ages2534 },
    { id: "15-34", label: L.t.flip.sliceLabels.ages1534 },
  ];
  // Each figure is its own newest one.
  const c = countryChart(L, data, iso, NEWEST);
  const restarted = newSurvey(L, data, "jobless_per_1000", iso);
  const inCountry = country(L, iso).in;
  const t = c.together;
  const hasCount = jobCountries(data).some((x) => x.iso3 === iso);
  const counts = c.ages.flatMap((a) => (a.people ? [a.people] : []));
  const youngMetrics = [...counts.map((x) => x.metric), ...(t ? [t.metric] : [])];
  const estimateOnly = data.comparison.some((s) => s.country === iso && s.measure === "jobless_per_1000" && !s.comparable);
  const mospiUnderCount = data.comparison.some((s) => s.country === iso && BY_AGE.includes(s.measure) && s.coverage.source === "MoSPI");

  return (
    <ChartSection data-chart="your-country" head={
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
        activeSlice={ageSlice}
        onSliceChange={(next) => {
          setAgeSlice(next);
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
    }>
      <div className="flip-compare-block">
        {!hasCount ? (
          <>
            <Heading as="h2">{words.noCountHeading(country(L, iso).object)}</Heading>
            <Subtitle>{estimateOnly ? words.noCountEstimate(nameOf(L, iso)) : words.noCountOther}</Subtitle>
            <div className="mt-g3" data-verdict>
              <a href="#job-hunting" className={LINK}>{words.goHunting} <span aria-hidden>→</span></a>
            </div>
            <Footer sources={footSources(L, data, ["jobless_per_1000"], [iso])} about={about} tab="your-country" title={words.aboutCountry} />
          </>
        ) : (
          <>
            <CompareHeader
              title={L.t.flip.compareCountryTitle(nameOf(L, iso), joined(`${c.first}–34`))}
              scope={L.t.flip.compareScope.jobCountry(L.t.flip.compareLatest(L.f.through(c.through)))}
              sharedPeriod={null}
            />
            {c.note && <p className="mt-g2 text-row text-ink-muted" data-broke>{c.note}</p>}
            <Figures of={youngMetrics} sharedPeriod={sharedPeriodOf(youngMetrics)}>
              <Board legend={<Marks tones={(t ? [...counts, t] : counts).map((x) => x.tone)} />}>
                <Scale max={c.max} text={(v) => short(L, v)} />
                <div role="list">
                  {c.ages.map((a) =>
                    a.people && a.rate ? (
                      <CountRow key={a.id} id={a.id} label={words.aged(a.ages)} count={a.people} max={c.max} unit={L.t.flip.units.people}>
                        {words.ofAged(a.rate.nowText, a.rate.wasText, L.f.num(1000), a.rateAges)}<Estimate metric={a.rate.metric} />
                        {a.id === c.ages[0].id && c.first === 16 && <FifteenPill key={iso} label={L.t.passport.badges.from16} note={words.fifteen} />}
                      </CountRow>
                    ) : (
                      <div role="listitem" key={a.id} className="row py-g2 text-row text-ink-muted" data-measure-row={a.id}>{words.agedNoFigure(a.ages)}</div>
                    ),
                  )}
                  {t && <CountRow id="together" label={words.bothAges(`${c.first}–34`)} count={t} max={c.max} unit={L.t.flip.units.people} strong />}
                </div>
              </Board>
              <CompareFootnote metrics={youngMetrics} notes={c.first === 16 ? [words.fifteen] : undefined} />
              <Footer sources={footSources(L, data, BY_AGE, [iso])} note={[restarted, mospiUnderCount && words.indiaNote, !c.openings && (openingsChart(L, data).others.some((o) => o.iso === iso) ? words.openElsewhere(inCountry) : words.openMissing(inCountry))].filter(Boolean).map((s) => String(s).replace(/[.।]+$/, "")).join(" · ") || undefined} about={about} tab="your-country" title={words.aboutYoung}>
                {c.first === 16 && <p data-fifteen-details>{words.fifteen}</p>}
              </Footer>
            </Figures>
            {c.openings && (
              <div className="mt-g6">
                <CompareHeader
                  title={L.t.flip.compareOpeningsTitle}
                  scope={L.t.flip.compareScope.jobCountryOpenings(
                    L.t.flip.compareLatest(c.openings.metric.period_label),
                    L.f.num(10),
                    L.t.flip.baselineShort(2019, `${L.f.fixed(c.openings.was, 1)} ${L.t.flip.units.perJobs(L.f.fixed(c.openings.was, 1))}`),
                  )}
                  sharedPeriod={null}
                />
                {c.openings.note && !c.note && <p className="mt-g2 text-row text-ink-muted" data-broke>{c.openings.note}</p>}
                <Figures of={[c.openings.everyone.metric, c.openings.jobs.metric]} sharedPeriod={sharedPeriodOf([c.openings.everyone.metric, c.openings.jobs.metric])}>
                  <Board legend={<Marks tones={[c.openings.everyone.tone, c.openings.jobs.tone]} />}>
                    <Scale max={c.maxAll} text={(v) => short(L, v)} />
                    <div role="list">
                      <CountRow id="everyone" label={words.everyone} count={c.openings.everyone} max={c.maxAll} unit={L.t.flip.units.people} />
                      <CountRow id="jobs" label={words.openJobs} count={c.openings.jobs} max={c.maxAll} unit={L.t.flip.units.jobs} />
                    </div>
                  </Board>
                  <CompareFootnote metrics={[c.openings.everyone.metric, c.openings.jobs.metric]} />
                  <Footer sources={footSources(L, data, AGAINST_JOBS, [iso])} about={about} tab="your-country" title={words.aboutPeopleJobs} />
                </Figures>
              </div>
            )}
          </>
        )}
      </div>
    </ChartSection>
  );
}

export default function JobStory({ packed }: { packed: string }) {
  const { data, about, passport } = useMemo(() => unpackJob(packed), [packed]);
  const [measure, setMeasure] = useKept<RateMeasure>("measure", "jobless_per_1000");
  const [ageSlice, setAgeSlice] = useKept<CountryAgeSlice>("age-slice", "15-24");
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
  const { tabs } = L.t.job;
  return (
    <>
      <PageTabs
        variant="spotlight"
        label={L.t.pages.job}
        header={<h1 className="flip-page-title">{L.t.pages.job}</h1>}
        onTabChange={() => {
          setScrubState(null);
          setTabSwitchSeq((n) => n + 1);
        }}
        handoff={(from) => <Handoff passport={passport} countries={data.countries} from={from} />}
        tabs={[
          { id: "job-hunting", act: "job", label: tabs.hunting, body: <Hunting data={data} about={about} measure={measure} setMeasure={setMeasure} spot={spotFor("job-hunting")} /> },
          { id: "open-jobs", act: "job", label: tabs.openings, body: <Openings data={data} about={about} spot={spotFor("open-jobs")} /> },
          { id: "your-country", act: "job", label: tabs.yourCountry, body: <Country data={data} about={about} ageSlice={ageSlice} setAgeSlice={setAgeSlice} spot={spotFor("your-country")} /> },
        ]}
      />
      {FEEDBACK_ON && <Feedback countries={data.countries} own="jobs-your-country" />}
    </>
  );
}
