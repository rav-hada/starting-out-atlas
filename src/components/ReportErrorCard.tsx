/**
 * Dedicated standalone Report an Error section.
 * Restrained editorial ink-on-paper craft: crisp hairline borders, monochrome flag mark,
 * structured specification ledger on desktop, compact hairline bar on mobile/tablet.
 * Both buttons trigger the existing Feedback.tsx drawer via `data-report`, prefilled with country & tab.
 */
import { dotted } from "@/components/Dot";
import { useLang } from "@/i18n/react";
import type { FlipCardReportData } from "@/lib/flipCard";

export interface ReportErrorCardProps {
  report: FlipCardReportData;
}

function FlagMark({ size = 15 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 21V4m0 1c4.5-3.2 9.5 3.2 14 0v10c-4.5 3.2-9.5-3.2-14 0" />
    </svg>
  );
}

function ArrowRight() {
  return (
    <svg aria-hidden="true" className="report-cta-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export function ReportErrorCard({ report, figure }: ReportErrorCardProps & { figure?: string }) {
  const { t } = useLang();

  return (
    <aside className="report-rail" aria-label={t.flip.reportTitle} data-report-card>
      {/* Desktop dedicated editorial side card */}
      <section className="report-desktop">
        <div className="report-desktop-top">
          <div className="report-desktop-head">
            <span className="report-flag-mark">
              <FlagMark size={15} />
            </span>
            <p className="report-title">{t.flip.reportTitle}</p>
          </div>
          <p className="report-desc">{t.flip.reportPrompt}</p>
        </div>

        <dl className="report-ledger">
          <div className="report-ledger-row">
            <dt>{t.feedback.country}</dt>
            <dd>{report.countryName}</dd>
          </div>
          {report.periodLabel && (
            <div className="report-ledger-row">
              <dt>{t.flip.metaLabels.latest}</dt>
              <dd>{report.periodLabel}</dd>
            </div>
          )}
          {/* What the reader is looking at, with its unit: never a label without a value. */}
          <div className="report-ledger-row" data-report-figure>
            <dt className="dot-line">{dotted(report.contextLabel)}</dt>
            <dd>{figure ?? "—"}</dd>
          </div>
        </dl>

        <button
          type="button"
          aria-haspopup="dialog"
          data-report
          data-category="data_error"
          data-place={report.place}
          data-country={report.countryIso}
          className="report-cta-btn"
          data-report-trigger
        >
          <span>{t.flip.reportCta}</span>
          <ArrowRight />
        </button>
      </section>

      {/* Mobile / tablet dedicated bottom hairline bar */}
      <button
        type="button"
        aria-haspopup="dialog"
        data-report
        data-category="data_error"
        data-place={report.place}
        data-country={report.countryIso}
        className="report-mobile"
        data-report-trigger-mobile
      >
        <span className="report-flag-mark is-mobile">
          <FlagMark size={16} />
        </span>
        <span className="report-mobile-copy">
          <strong>{t.flip.reportTitle}</strong>
          <span>{t.flip.reportPromptShort}</span>
        </span>
        <span className="report-mobile-chevron">
          <ChevronRight />
        </span>
      </button>
    </aside>
  );
}
