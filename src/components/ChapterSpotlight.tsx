/**
 * Reusable Phase 1 chapter spotlight layout combining:
 * 1. Top Fact-Check banner (with inline Liquid Glass selector on desktop >=1024px)
 * 2. Section bar + horizontally scrollable Liquid Glass selector on phone/tablet (<1024px)
 *    (selector automatically hides when options.length <= 1)
 * 3. Responsive stage grid: Flip Card + expandable Details (i) panel + dedicated Report an Error card
 */
import { useCallback, useEffect, useId, useRef } from "react";

import { CardDetailsPanel } from "@/components/CardDetailsPanel";
import { CountryFlipCard } from "@/components/CountryFlipCard";
import { FactCheckBanner } from "@/components/FactCheckBanner";
import { LiquidGlassSelector } from "@/components/LiquidGlassSelector";
import { ReportErrorCard } from "@/components/ReportErrorCard";
import type { StepFile } from "@/lib/data";
import { FEEDBACK_ON } from "@/lib/feedbackOn";
import type { FlipCardMetricModel, SliceOption } from "@/lib/flipCard";
import { lessMotion } from "@/lib/motion";

export interface ChapterSpotlightProps<T extends string> {
  sectionTitle: string;
  factText: string;
  reserveFactTexts?: readonly string[];
  model: FlipCardMetricModel;
  countries: StepFile["countries"];
  onCountryChange: (iso: string) => void;
  slices?: readonly SliceOption<T>[];
  activeSlice?: T;
  onSliceChange?: (slice: T) => void;
  selectorLabel: string;
  flipped: boolean;
  onFlippedChange: (flipped: boolean) => void;
  scrubbedIndex: number | null;
  onScrubChange: (index: number | null) => void;
  detailsOpen: boolean;
  onDetailsOpenChange: (open: boolean) => void;
  tabSwitchSeq?: number;
}

export function ChapterSpotlight<T extends string>({
  sectionTitle,
  factText,
  reserveFactTexts,
  model,
  countries,
  onCountryChange,
  slices = [],
  activeSlice,
  onSliceChange,
  selectorLabel,
  flipped,
  onFlippedChange,
  scrubbedIndex,
  onScrubChange,
  detailsOpen,
  onDetailsOpenChange,
  tabSwitchSeq = 0,
}: ChapterSpotlightProps<T>) {
  const detailsId = useId();
  const cardHostRef = useRef<HTMLDivElement>(null);
  const detailsWrapRef = useRef<HTMLDivElement>(null);
  const wasDetailsOpenRef = useRef(detailsOpen);
  const hasMultipleSlices = slices.length > 1 && activeSlice !== undefined && onSliceChange !== undefined;

  const handleCloseDetails = useCallback(() => {
    onDetailsOpenChange(false);
    requestAnimationFrame(() => {
      const faceSel = flipped ? "[data-flip-back]" : "[data-flip-front]";
      cardHostRef.current?.querySelector<HTMLButtonElement>(`${faceSel} [data-flip-details-toggle]`)?.focus({ preventScroll: true });
    });
  }, [flipped, onDetailsOpenChange]);

  // On phone/tablet, smoothly reveal the Details (i) panel when toggled open so it never hides below the fold.
  useEffect(() => {
    if (detailsOpen && !wasDetailsOpenRef.current && typeof window !== "undefined" && window.matchMedia("(width < 1024px)").matches) {
      detailsWrapRef.current?.scrollIntoView({
        behavior: lessMotion() ? "instant" : "smooth",
        block: "nearest",
      });
    }
    wasDetailsOpenRef.current = detailsOpen;
  }, [detailsOpen]);

  const selectorNode = hasMultipleSlices ? (
    <LiquidGlassSelector
      options={slices}
      value={activeSlice}
      onChange={onSliceChange}
      label={selectorLabel}
    />
  ) : null;

  return (
    <div className="flip-spotlight" data-spotlight>
      <FactCheckBanner text={factText} reserveTexts={reserveFactTexts} tone={model.tone} desktopSelector={selectorNode} />

      <div className="flip-sectionbar" data-has-selector={hasMultipleSlices ? "true" : undefined}>
        <p className="flip-section-title">{sectionTitle}</p>
        {selectorNode && <div className="flip-selector-mobile">{selectorNode}</div>}
      </div>

      <div className="flip-stage-grid" data-details-open={detailsOpen ? "true" : undefined} data-has-report={FEEDBACK_ON ? "true" : undefined}>
        <div ref={cardHostRef} className="flip-card-host">
          <CountryFlipCard
            model={model}
            countries={countries}
            onCountryChange={onCountryChange}
            flipped={flipped}
            onFlippedChange={onFlippedChange}
            scrubbedIndex={scrubbedIndex}
            onScrubChange={onScrubChange}
            detailsOpen={detailsOpen}
            detailsId={detailsId}
            onToggleDetails={() => (detailsOpen ? handleCloseDetails() : onDetailsOpenChange(true))}
            tabSwitchSeq={tabSwitchSeq}
          />
        </div>

        {detailsOpen && (
          <div ref={detailsWrapRef} className="details-slot">
            <CardDetailsPanel
              id={detailsId}
              details={model.details}
              onClose={handleCloseDetails}
            />
          </div>
        )}

        {FEEDBACK_ON && <ReportErrorCard report={model.report} figure={model.heroValue ? [model.heroValue, model.heroUnit].filter(Boolean).join(" ") : undefined} />}
      </div>
    </div>
  );
}
