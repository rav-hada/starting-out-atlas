/**
 * Ultra-clean Country Flip Card with true hardware-accelerated 3D vertical-axis center flip.
 * - Front face: centered hero numeral, stacked delta pill ("↑ 27 since 2019 · Harder"),
 *   concise subtitle, exact period + baseline line, compact metadata badges,
 *   tactile "Flip for 2019–2026 trend" CTA, Share ticket, and Details (i).
 * - Back face: dark charcoal precision line graph (TrendLineGraph) with live scrub header,
 *   "Back to summary" button, Share ticket, and Details (i).
 * - Redundant 01 JOB / 02 RENT / 03 HOME tiles are removed (bottom chapter nav handles chapters).
 * - Hidden face is inert and aria-hidden; keyboard Escape flips back and restores focus.
 */
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type TransitionEvent } from "react";

import { Roll } from "@/components/Roll";
import { TrendLineGraph } from "@/components/TrendLineGraph";
import { useLang } from "@/i18n/react";
import type { StepFile } from "@/lib/data";
import { capitalizeFirst, chipOf, type FlipCardMetricModel } from "@/lib/flipCard";
import { ticketFile, type TicketExtra } from "@/lib/shareTicket";
import { country } from "@/lib/story";
import { useTicketShare } from "@/lib/useTicketShare";
import { lessMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface CountryFlipCardProps {
  model: FlipCardMetricModel;
  countries: StepFile["countries"];
  onCountryChange: (iso: string) => void;
  flipped: boolean;
  onFlippedChange: (flipped: boolean) => void;
  scrubbedIndex: number | null;
  onScrubChange: (index: number | null) => void;
  detailsOpen: boolean;
  detailsId: string;
  onToggleDetails: () => void;
  tabSwitchSeq?: number;
}

function FlipIcon({ size = 18 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 11a8 8 0 1 0-2.3 6.7M20 4v7h-7" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 15V3m-4 4 4-4 4 4M6 11H4v10h16V11h-2" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7.5v.1" />
    </svg>
  );
}

function ChevronLeft() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function ChevronDown() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function CountryFlipCard({
  model,
  countries,
  onCountryChange,
  flipped,
  onFlippedChange,
  scrubbedIndex,
  onScrubChange,
  detailsOpen,
  detailsId,
  onToggleDetails,
  tabSwitchSeq = 0,
}: CountryFlipCardProps) {
  const L = useLang();
  const { t } = L;
  const ticket = useTicketShare();
  // Two labelled figures: now, with its period, and the earlier year's, with a word. A chip that only restates that change
  // ("↑ 11 per 1,000 since 2019") goes; a chip that says something else ("Even after 24% price rise") stays.
  const word = model.periodWas && model.deltaPill !== t.flip.pills.splitCounts ? t.flip.word[model.tone] : null;
  const rawChip = chipOf(L, model.deltaPill, model.tone);
  const chip = word && rawChip && (rawChip === t.common.sameAs2019 || rawChip === t.common.aboutSame || /\b(2019|1995)\b/.test(rawChip)) ? null : rawChip;
  const [flipAnimate, setFlipAnimate] = useState(false);
  const flipBtnRef = useRef<HTMLButtonElement>(null);
  const returnBtnRef = useRef<HTMLButtonElement>(null);
  const pendingFocusRef = useRef<"front" | "back" | null>(null);

  // Clear animation flag synchronously on model or tab switch so returning to a tab never replays a flip.
  useLayoutEffect(() => {
    pendingFocusRef.current = null;
    setFlipAnimate(false);
  }, [model.id, tabSwitchSeq]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        pendingFocusRef.current = null;
        setFlipAnimate(false);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const validPointsCount = model.points.filter((p) => p.value !== null).length;
  const canFlip = validPointsCount >= 2;

  useEffect(() => {
    if (flipped && !canFlip) {
      pendingFocusRef.current = null;
      setFlipAnimate(false);
      onFlippedChange(false);
    }
  }, [flipped, canFlip, onFlippedChange]);

  // Under reduced motion, move focus as soon as the flipped face commits without waiting for a transition.
  useEffect(() => {
    const target = pendingFocusRef.current;
    if (!target || !lessMotion()) return;
    pendingFocusRef.current = null;
    if (flipped && target === "back") returnBtnRef.current?.focus({ preventScroll: true });
    else if (!flipped && target === "front") flipBtnRef.current?.focus({ preventScroll: true });
  }, [flipped]);

  const stepCountry = (delta: number) => {
    const idx = countries.findIndex((c) => c.iso3 === model.countryIso);
    const next = countries[(idx + delta + countries.length) % countries.length];
    onCountryChange(next.iso3);
  };

  const handleFlipToBack = () => {
    if (!canFlip) return;
    pendingFocusRef.current = "back";
    setFlipAnimate(!lessMotion());
    onFlippedChange(true);
  };

  const handleFlipToFront = () => {
    pendingFocusRef.current = "front";
    setFlipAnimate(!lessMotion());
    onFlippedChange(false);
    onScrubChange(null);
  };

  const handleTransitionEnd = (e: TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || e.propertyName !== "transform") return;
    const target = pendingFocusRef.current;
    pendingFocusRef.current = null;
    if (target === "back") returnBtnRef.current?.focus({ preventScroll: true });
    else if (target === "front") flipBtnRef.current?.focus({ preventScroll: true });
  };

  const handleBackKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && flipped) {
      e.preventDefault();
      handleFlipToFront();
    }
  };

  /** The ticket says what the front says, as one sentence, with the address of this country and view. */
  const ticketExtra = (): TicketExtra => {
    const where = capitalizeFirst(country(L, model.countryIso).in);
    const unit = model.heroUnit ? `${model.heroValue}\u00a0${model.heroUnit}` : (model.heroValue ?? "");
    const wasYear = model.wasYear ?? 2019;
    const wasValue = model.periodWas?.replace(/^[^:]*:\s*/, "") ?? "";
    const valid = model.points.filter((p) => p.value !== null);
    const [first, last] = [valid[0]?.value ?? null, valid.at(-1)?.value ?? null];
    const dir = model.tone === "same" || first === null || last === null || first === last ? "same" : last > first ? "up" : "down";
    const stop = L.code === "hi" ? "।" : ".";
    // A worked example (pay, rent, a loan) already is a sentence with both figures in it.
    const worked = !model.heroUnit && model.cardSubtitle && model.wasYear !== 1995;
    const what = model.id.startsWith("job:openings") ? `(${t.flip.heroWho.openings})` : model.heroUnit ? (model.cardSubtitle ?? "") : model.subtitle;
    const said = worked
      ? `${where}: ${model.cardSubtitle!.replace(/\s·\s(\S)/g, (_, c: string) => `, ${L.code === "de" ? c : c.toLowerCase()}`).replace(/[.।]?$/, stop)}`
      : t.passport.sentence({ where, now: unit, what, was: wasValue, year: wasYear, dir });
    const surveyLead = t.job.surveyChanged("").replace(/[\s:：]+$/, "");
    const changed = model.details.caveats.includes(t.job.surveyChangedHere(country(L, model.countryIso).in));
    const view = location.hash.slice(1) || model.report.place;
    const url = `${location.origin}${location.pathname}?c=${model.countryIso}#${view}`;
    return {
      badge: `${t.flip.now}\u00a0·\u00a0${model.periodLatest ?? ""}`,
      // What the front marks on the figure (an estimate, an early release) goes with it.
      sentence: [said, changed && `${surveyLead}${stop}`, model.badges.some((b) => b.kind === "estimate") && t.passport.jobEstimate, model.badges.some((b) => b.kind === "provisional") && t.flip.provisionalNote].filter(Boolean).join(" "),
      chip: chip ?? "",
      now: { name: t.flip.now, value: unit, line: model.periodLatest ?? "" },
      was: wasValue ? { name: t.flip.baselineShort(wasYear, "").replace(/[\s:：]+$/, ""), value: wasValue, line: word ?? "" } : null,
      link: `${t.passport.seeYours} ${url.replace(/^https?:\/\//, "")}`,
      url,
      seeYours: t.passport.seeYours,
      file: ticketFile(t.site.name, model.countryName, `${view}${wasYear === 1995 ? "-1995" : ""}`),
    };
  };
  const handleShare = () => {
    const share = model.onShare;
    if (share) void ticket.run(() => share(ticketExtra()));
  };

  const heroLen = model.heroValue?.length ?? 0;
  const heroClass = cn("flip-hero", heroLen > 8 ? "is-long" : heroLen > 4 ? "is-medium" : undefined);

  const renderActions = () => (
    <div className="flip-actions">
      <i aria-hidden="true" className="flip-notch flip-notch-l" />
      <i aria-hidden="true" className="flip-notch flip-notch-r" />
      {model.onShare ? (
        <button type="button" onClick={handleShare} disabled={ticket.busy} aria-busy={ticket.busy || undefined} className="flip-action-btn is-start" data-share-ticket>
          <ShareIcon />
          <span aria-live="polite">{ticket.label(t.passport.share)}</span>
        </button>
      ) : (
        <span />
      )}
      <button
        type="button"
        aria-expanded={detailsOpen}
        aria-controls={detailsId}
        onClick={onToggleDetails}
        className={cn("flip-action-btn is-end", detailsOpen && "is-active")}
        data-flip-details-toggle
      >
        <span>{t.common.details}</span>
        <InfoIcon />
      </button>
    </div>
  );

  return (
    <div className="flip-scene" data-flip-card data-card-tone={model.tone} data-polarity={model.polarity}>
      <div
        className="flip-card-inner"
        data-flipped={flipped ? "true" : "false"}
        data-flip-animate={flipAnimate ? "true" : undefined}
        data-card-tone={model.tone}
        onTransitionEnd={handleTransitionEnd}
      >
        {/* FRONT FACE */}
        <article
          className="flip-face flip-face-front spot"
          data-card-tone={model.tone}
          data-flip-front
          inert={flipped || undefined}
          aria-hidden={flipped || undefined}
        >
          <div className="flip-front-body">
            <div className="flip-country-bar">
              <button
                type="button"
                aria-label={t.passport.before}
                onClick={() => stepCountry(-1)}
                className="flip-circle-btn"
                data-country-prev
              >
                <ChevronLeft />
              </button>
              <div className="flip-country-pick">
                <select
                  aria-label={t.common.yourCountry}
                  value={model.countryIso}
                  onChange={(e) => onCountryChange(e.target.value)}
                  className="flip-country-select"
                  data-country-select
                >
                  {countries.map((c) => (
                    <option key={c.iso3} value={c.iso3}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <span aria-hidden="true" className="flip-country-label">
                  <span>{model.countryName}</span>
                  <ChevronDown />
                </span>
              </div>
              <button
                type="button"
                aria-label={t.passport.after}
                onClick={() => stepCountry(1)}
                className="flip-circle-btn"
                data-country-next
              >
                <ChevronRight />
              </button>
            </div>

            <div className="flip-hero-area">
              {model.heroValue !== null ? (
                <>
                  {model.periodLatest && <p className="flip-now" data-flip-now data-period={model.metric?.period}><span>{t.flip.now}{"\u00a0·\u00a0"}</span><span className="flip-period-latest">{model.periodLatest}</span></p>}
                  <div className="flip-hero-stack">
                    <div className="flip-hero-line">
                      <div className={heroClass} data-flip-hero data-hero>
                        <Roll text={model.heroValue} of={model.id.split(":").slice(0, 2).join(":")} />
                      </div>
                      {model.heroUnit && <span className="flip-hero-unit" data-flip-unit>{model.heroUnit}</span>}
                    </div>
                    {chip && (
                      <div className="flip-delta-pill" data-tone={model.tone} data-flip-delta>
                        {chip}
                      </div>
                    )}
                  </div>
                  <p className="flip-subtitle" data-flip-subtitle>{model.cardSubtitle ?? model.subtitle}</p>
                  {model.periodWas ? (
                    <p className="flip-period" data-flip-period data-flip-was>
                      <span className="flip-period-was">{model.periodWas}</span>
                      {word && (
                        <>
                          <span aria-hidden="true">{"\u00a0·\u00a0"}</span>
                          <b className="flip-word" data-flip-word>{word}</b>
                        </>
                      )}
                    </p>
                  ) : !model.periodLatest && model.periodLine ? (
                    <p className="flip-period" data-flip-period>{model.periodLine}</p>
                  ) : null}
                  {model.scopeLine && <p className="flip-scope" data-flip-scope>{model.scopeLine}</p>}
                  {model.secondaryLine && <p className="flip-secondary">{model.secondaryLine}</p>}
                  {model.badges.length > 0 && (
                    <div className="flip-badges" data-flip-badges>
                      {model.badges.map((b) => (
                        <span
                          key={b.key}
                          className="flip-badge"
                          data-badge-kind={b.kind}
                          data-age-mark={b.kind === "estimate" ? "" : undefined}
                          data-provisional={b.kind === "provisional" ? "" : undefined}
                        >
                          {b.text}
                        </span>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="flip-missing">
                  <div className="flip-hero is-missing" aria-hidden="true">—</div>
                  <p className="flip-subtitle" data-no-figure>{model.missingReason}</p>
                  {model.subtitle && <p className="flip-period">{model.subtitle}</p>}
                  {model.scopeLine && <p className="flip-scope" data-flip-scope>{model.scopeLine}</p>}
                  {model.back && (
                    <button type="button" onClick={model.back.go} className="flip-cta-btn mt-g2" data-flip-back-to>
                      <span>{model.back.label}</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {canFlip && (
              <button
                ref={flipBtnRef}
                type="button"
                onClick={handleFlipToBack}
                className="flip-cta-btn"
                data-flip-to-back
              >
                <span>{t.flip.flipToTrend(model.spanLabel)}</span>
                <FlipIcon size={19} />
              </button>
            )}
          </div>
          {renderActions()}
        </article>

        {/* BACK FACE */}
        <article
          className="flip-face flip-face-back"
          data-card-tone={model.tone}
          data-flip-back
          inert={!flipped || undefined}
          aria-hidden={!flipped || undefined}
          onKeyDown={handleBackKeyDown}
        >
          <div className="flip-back-body">
            <div className="flip-back-head">
              <p className="flip-back-title">
                <span className="flip-back-country">{model.countryName}</span>
                <span className="flip-back-sep" aria-hidden="true"> · </span>
                <span className="flip-back-span">{model.spanLabel}</span>
              </p>
              <button
                ref={returnBtnRef}
                type="button"
                onClick={handleFlipToFront}
                className="flip-return-btn"
                data-flip-to-front
              >
                <span className="flip-return-pill">
                  <FlipIcon size={14} />
                  <span>{t.flip.backToSummary}</span>
                </span>
              </button>
            </div>

            <TrendLineGraph model={model} activeIndex={scrubbedIndex} onActiveChange={onScrubChange} />
          </div>
          {renderActions()}
        </article>
      </div>
    </div>
  );
}
