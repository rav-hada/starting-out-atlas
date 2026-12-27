/**
 * Top Fact-Check banner displayed directly beneath the chapter tabs.
 * Highlights key figures in bold and comparative takeaways in italic,
 * synced 100% with the selected country, slice, and scrubbed year.
 * On desktop (>=1024px) optionally hosts the inline Liquid Glass selector.
 */
import type { ReactNode } from "react";

import { useLang } from "@/i18n/react";
import { parseFactText } from "@/lib/flipCard";
import type { Tone } from "@/lib/story";

export interface FactCheckBannerProps {
  text: string;
  reserveTexts?: readonly string[];
  tone: Tone;
  desktopSelector?: ReactNode;
}

function renderFactSegments(text: string) {
  return parseFactText(text).map((seg, i) =>
    seg.kind === "bold" ? (
      <strong key={i}>{seg.text}</strong>
    ) : seg.kind === "italic" ? (
      <em key={i}>{seg.text}</em>
    ) : (
      <span key={i}>{seg.text}</span>
    ),
  );
}

export function FactCheckBanner({ text, reserveTexts, tone, desktopSelector }: FactCheckBannerProps) {
  const { t } = useLang();

  return (
    <section className="fact-card" data-fact-check data-tone={tone}>
      <span aria-hidden="true" className="fact-rail" />
      <div className="fact-copy">
        <p className="fact-kicker kicker">{t.flip.factCheck}</p>
        <div className="fact-text-stack">
          <p className="fact-text" aria-live="polite" data-fact-text>
            {renderFactSegments(text)}
          </p>
          {reserveTexts?.map((candidate, idx) => (
            <p key={idx} aria-hidden="true" className="fact-text fact-text-sizer is-sizer">
              {renderFactSegments(candidate)}
            </p>
          ))}
        </div>
      </div>
      {desktopSelector && <div className="fact-selector-desktop">{desktopSelector}</div>}
    </section>
  );
}
