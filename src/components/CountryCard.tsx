/**
 * Chapter-end handoff card and shared GPU-only 3D hover tilt hook.
 * (The V1 CountryCard was retired in favour of V2 CountryFlipCard.)
 */
import { useRef, type PointerEvent } from "react";

import { chapters } from "@/components/Chart";
import { useLang } from "@/i18n/react";
import { actHref, nextAct, type Act } from "@/lib/acts";
import { useCountry } from "@/lib/country";
import type { StepFile } from "@/lib/data";
import { lessMotion } from "@/lib/motion";
import { ownMarks, type Passport } from "@/lib/passport";
import { country } from "@/lib/story";

/** Gentle GPU-only 3D hover tilt for the desktop glass cards; off on touch and reduced motion. */
export function useMetallicTilt(maxTilt = 3.2) {
  const cardRef = useRef<HTMLDivElement>(null);
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || lessMotion()) return;
    const card = cardRef.current;
    if (!card) return;
    const r = card.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const rx = ((0.5 - y / r.height) * maxTilt).toFixed(2);
    const ry = ((x / r.width - 0.5) * maxTilt).toFixed(2);
    card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  };
  const onPointerLeave = () => {
    if (cardRef.current) cardRef.current.style.transform = "";
  };
  return { cardRef, onPointerMove, onPointerLeave };
}

/** The end of a chapter: what it showed for the reader's country, and the question the next one answers. */
export function Handoff({ passport, countries, from }: { passport: Passport; countries: StepFile["countries"]; from: Act }) {
  const L = useLang();
  const iso = useCountry(countries);
  const words = L.t.handoff;
  const mine = passport.countries.find((c) => c.iso === iso)!;
  const id = ({ job: "job", pay: "rent", home: "buy" } as const)[from];
  const x = mine[id];
  const to = nextAct(from);
  const chapter = chapters(L).find((c) => c.id === to)!;
  const { in: inCountry } = country(L, iso);
  return (
    <a href={actHref(L, to)} onClick={() => window.scrollTo({ top: 0, behavior: "instant" })} className="handoff press" data-next data-handoff={to}>
      <span className="handoff-text">
        <span className="handoff-chapter"><span className="chapter-no" aria-hidden>{chapter.number}</span> {chapter.label}</span>
        {/* A figure that needs a caveat stays on the card, where the caveat is. */}
        <span className="handoff-seen" data-takeaway-line>{x && !x.note && !Object.values(ownMarks(L, passport, id, x)).some(Boolean) ? words.seen[id]({ inCountry, value: x.value, was: x.was, when: L.f.when(x.through), ages: x.who ?? "15–24" }) : words.plain[id](inCountry)}</span>
        <span className="handoff-ask">{words.ask[to]}</span>
      </span>
      <span aria-hidden className="handoff-go">→</span>
    </a>
  );
}
