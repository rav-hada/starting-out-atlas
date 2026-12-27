/**
 * Expandable Details (i) panel holding sources, methodology, provisional/estimate notes,
 * and structured metadata rows cleanly outside the Country Flip Card.
 */
import { useEffect, useId, useRef } from "react";

import { dotted } from "@/components/Dot";
import { useLang } from "@/i18n/react";
import type { FlipCardDetailsData } from "@/lib/flipCard";

export interface CardDetailsPanelProps {
  id: string;
  details: FlipCardDetailsData;
  onClose: () => void;
}

function InfoCircle() {
  return (
    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7.5v.1" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

function ExternalArrow() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 17 17 7M7 7h10v10" />
    </svg>
  );
}

export function CardDetailsPanel({ id, details, onClose }: CardDetailsPanelProps) {
  const { t } = useLang();
  const titleId = useId();
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    panelRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <aside
      ref={panelRef}
      id={id}
      tabIndex={-1}
      className="details-panel"
      aria-labelledby={titleId}
      data-details-panel
    >
      <div className="details-head">
        <div>
          <p className="details-eyebrow kicker dot-line">{dotted(details.eyebrow)}</p>
          <p id={titleId} className="details-title">
            <span>{t.common.details}</span>
            <InfoCircle />
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="details-close-btn"
          aria-label={t.common.close}
          data-details-close
        >
          <CloseIcon />
        </button>
      </div>

      <div className="details-body">
        {details.sources.length > 0 && (
          <div className="details-sources-block">
            <p className="details-sources-heading">{t.flip.sourcesHeading}</p>
            <div className="details-sources-list">
              {details.sources.map((src) => (
                <a
                  key={`${src.name}|${src.url}`}
                  href={src.url}
                  lang={src.lang}
                  rel={src.url.startsWith("http") ? "noopener" : undefined}
                  className="details-source-card"
                >
                  <div>
                    <strong>{src.name}</strong>
                    {src.subtitle && <small>{src.subtitle}</small>}
                  </div>
                  <ExternalArrow />
                </a>
              ))}
            </div>
          </div>
        )}

        <p className="details-method">{details.methodology}</p>

        {details.caveats.length > 0 && (
          <ul className="details-caveats" data-details-caveats>
            {details.caveats.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        )}

        <dl className="details-meta-list">
          {details.rows.map((row) => (
            <div key={row.label} className="details-meta-row">
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>

        <div className="details-foot dot-line">{dotted(details.footerContext)}</div>
      </div>
    </aside>
  );
}
