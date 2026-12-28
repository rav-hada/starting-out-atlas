/** The one chart system of the site: title, subtitle, chart, footer. Every page is built from these pieces and no others. */
import { Dot, dotted } from "@/components/Dot";
import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";
import type { Lang } from "@/i18n/lang";
import { useLang } from "@/i18n/react";
import { ACT_PATH, ACTS, OLD_TABS, actHref, markAct, type Act } from "@/lib/acts";
import { lessMotion, swap, toTop } from "@/lib/motion";
import type { Shown } from "@/lib/metric";
import { FEEDBACK_ON } from "@/lib/feedbackOn";
import { ticks } from "@/lib/scale";
import { FILL, KEY, TINT } from "@/lib/tones";
import type { About, Tone } from "@/lib/story";

export const FIELD = "mt-1 block h-[48px] w-full rounded-md border border-field bg-surface px-3 text-row text-ink";

/** Inline 16 px exclamation icon for form and calculator validation alerts. */
export function AlertIcon() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="h-[16px] w-[16px] shrink-0" fill="none">
      <circle cx="8" cy="8" r="6.75" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 4.5v4.25" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="8" cy="11.4" r="0.9" fill="currentColor" />
    </svg>
  );
}

/** Smaller digits for a very long typed amount only, so none is cut off in its box. `spare` is the box's padding and border in pixels. */
export function fitted(text: string | undefined, spare: number, size: string) {
  if (!text || text.length <= 9) return undefined;
  const ems = [...text].reduce((w, c) => w + (/\d/.test(c) ? 0.64 : 0.32), 0);
  return { fontSize: `min(${size}, calc((100cqi - ${spare}px) / ${ems.toFixed(2)}))` };
}

/** One look per job, on every page. A box is a field or a button; underlined text is a way on; everything else is only read. */
export const LINK = "press inline-block min-h-[48px] min-w-[48px] w-fit rounded-sm cursor-pointer py-[12px] text-row font-semibold text-ink underline decoration-data-base decoration-1 underline-offset-4 hover:text-accent hover:decoration-accent";

/** A way on inside a footer's small line: 48px to hit, without making the line taller. */
const FOOT_BUTTON = "break-inside-avoid rounded-sm -my-[14px] inline-flex min-h-[48px] min-w-[48px] cursor-pointer items-center gap-x-1.5 whitespace-nowrap align-middle text-ink underline decoration-data-base underline-offset-4";

/** The three chapters of the site, named once: the bar at the top (at the foot of a phone), the site footer and the hand-over cards. */
export const chapters = (L: Lang) => ACTS.map((id, i) => ({ id, number: `0${i + 1}`, href: actHref(L, id), label: L.t.pages[id] }));

const SEGMENTS = "switch grid auto-cols-fr grid-flow-col gap-x-1";
const SEGMENT = "relative flex min-h-[48px] min-w-[48px] cursor-pointer items-center justify-center rounded-full px-g2 py-1 text-center text-row leading-tight max-sm:px-1.5";
const SEGMENT_ON = "font-semibold text-ink";

/** The white part of a switch. None where nothing is chosen. */
function Thumb({ at, of }: { at: number; of: number }) {
  return at < 0 ? null : <span aria-hidden className="thumb" style={{ "--i": at, "--n": of } as CSSProperties} data-thumb />;
}

/** Pick one of a few views. The only switch on the site: the chosen part is the white one. */
export function Segmented<T extends string>({ options, value, pick, label, className }: { options: readonly { id: T; label: string }[]; value: T; pick: (id: T) => void; label: string; className?: string }) {
  return (
    <div className={cn(SEGMENTS, "w-full", className)} role="group" aria-label={label} data-choices>
      <Thumb at={options.findIndex((o) => o.id === value)} of={options.length} />
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={o.id === value} onClick={(e) => { if (!e.defaultPrevented && o.id !== value) pick(o.id); }} className={cn(SEGMENT, o.id === value ? SEGMENT_ON : "text-ink-muted")}><span className="hold" data-text={o.label}>{o.label}</span></button>
      ))}
    </div>
  );
}

/**
 * A field whose row shares three lines: label, box, error. An error then hangs below without moving any box. Its grid has
 * no gap between rows: the space above each field is its own.
 */
export const LINED = "row-span-3 grid grid-cols-[minmax(0,1fr)] grid-rows-subgrid items-end gap-y-0 pt-g1";

/**
 * Everything a reader can change on a view, in one row under its subtitle. Labels stand above their field. `lined` is for
 * fields that can show an error: each child is then `LINED`.
 */
export function Controls({ children, className, lined }: { children: ReactNode; className?: string; lined?: boolean }) {
  const row = lined ? "mt-0 grid grid-cols-2 gap-x-g2 sm:gap-x-g3" : "mt-g3 grid grid-cols-2 items-end gap-x-g2 gap-y-g2 sm:flex sm:flex-wrap sm:gap-x-g3";
  return <div className={cn(row, className)} data-controls>{children}</div>;
}

/** A labelled list. */
export function Select({ label, value, pick, options, className, ...rest }: { label: ReactNode; value: string | number; pick: (v: string) => void; options: { value: string | number; label: string }[]; className?: string; id?: string }) {
  return (
    <label className={cn("block text-note text-ink-muted", className)}>
      {label}
      <select {...rest} value={value} onChange={(e) => pick(e.target.value)} className={FIELD}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

/** The three chapters: a switch in the masthead, and on a phone the bar at the foot of the screen. The open tab says which chapter is on (`markAct`). */
export function ChapterBar({ L, current }: { L: Lang; current?: Act }) {
  const all = chapters(L);
  return (
    <nav aria-label={L.t.pages.label} className="chapters" style={{ "--i": Math.max(0, all.findIndex((c) => c.id === current)), "--n": all.length } as CSSProperties} data-top data-none={current ? undefined : ""}>
      <span aria-hidden className="thumb" data-thumb />
      {all.map((c) => (
        <a key={c.id} href={c.href} aria-current={c.id === current ? "page" : undefined} data-act={c.id}>
          <span aria-hidden className="chapter-no">{c.number}</span>
          <span className="hold" data-text={c.label}>{c.label}</span>
        </a>
      ))}
    </nav>
  );
}

interface Tab {
  id: string;
  act: Act;
  label: string;
  body: ReactNode;
  /** Something on this tab to see before the next one. */
  next?: { label: string; go: () => void };
}

/** The tabs of a page, by the WAI-ARIA pattern: arrows, Home and End move between them. Each ends with a way on: the next tab, or at a chapter's end the card into the next chapter. The reader's country stands beside them all. */
export function PageTabs({ label, tabs, aside, handoff, variant = "rail", header, onTabChange }: { label: string; tabs: Tab[]; aside?: (tab: string, act: Act) => ReactNode; handoff: (from: Act) => ReactNode; variant?: "rail" | "spotlight"; header?: ReactNode | ((act: Act) => ReactNode); onTabChange?: (tabId: string) => void }) {
  const L = useLang();
  const [tab, setTab] = useState(tabs[0].id);
  const asked = useRef(tabs[0].id); // the tab last asked for: the state follows a moment later, when the cross-fade starts
  const { act } = tabs.find((t) => t.id === tab)!;
  const list = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  /** Movement starts with the reader's first change of tab, never while the page is arriving. */
  const go = () => list.current?.setAttribute("data-go", "");
  // The pill is measured behind the open tab, and again when the tabs change size: fonts, a turned phone, two rows.
  useLayoutEffect(() => {
    const el = list.current!;
    const place = () => {
      // Its place in the layout, so a tab still springing back from a press is measured at its full size.
      const open = el.querySelector<HTMLElement>('[role="tab"][data-active]');
      if (!open?.offsetWidth) return;
      // GPU-only composited transform: translate3d + scale against fixed 100x48 base box (zero width/height/left transitions).
      line.current!.style.transform = `translate3d(${open.offsetLeft}px, ${open.offsetTop}px, 0) scale(${(open.offsetWidth / 100).toFixed(5)}, ${(open.offsetHeight / 48).toFixed(5)})`;
      // The stretch would pull the round ends into ovals: the radius across is shrunk by as much.
      line.current!.style.borderRadius = `${((open.offsetHeight * 50) / open.offsetWidth).toFixed(3)}px / 24px`;
      el.setAttribute("data-slide", "");
    };
    place();
    const watch = new ResizeObserver(place);
    for (const part of [el, ...el.querySelectorAll('[role="tab"]')]) watch.observe(part);
    markAct(act);
    return () => watch.disconnect();
  }, [tab, act]);
  // Two frames on, the open tab and the kept country are drawn: from here a change is the reader's own, and may move.
  useEffect(() => {
    requestAnimationFrame(() => requestAnimationFrame(() => { document.documentElement.dataset.ready = ""; }));
  }, []);
  // The open tab lives in the address, so a link or the back button lands on the same chart.
  useEffect(() => {
    const read = () => {
      const raw = window.location.hash.slice(1);
      // A tab's old address, from before each chapter had its own page: on the other page it goes there.
      // An old address only where this page has no tab of that name: "your-country" is still a tab of Get a job.
      const was = tabs.some((t) => t.id === raw) ? undefined : OLD_TABS[raw];
      if (was && !tabs.some((t) => t.id === was.tab)) {
        location.replace(`${L.prefix}${ACT_PATH[was.act]}${location.search}#${was.tab}`);
        return;
      }
      const id = was?.tab ?? raw;
      if (was) history.replaceState(history.state, "", `${location.pathname}${location.search}#${id}`);
      asked.current = tabs.some((t) => t.id === id) ? id : tabs[0].id;
      setTab(asked.current);
    };
    read();
    // Any link to a tab (the chapter bar, the site footer, a Next or See all link, Back and Forward) opens it at the top,
    // as a page would: the reader may have been at the foot of the last one.
    const change = () => {
      go();
      swap("panel", () => {
        read();
        onTabChange?.(asked.current);
      });
      toTop();
    };
    // A link to the very place the reader is on changes nothing in the address, and a browser may then keep the scroll:
    // it goes back to the top of that tab instead.
    const here = (e: globalThis.MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !a || a.target || a.origin !== location.origin) return;
      if (a.pathname !== location.pathname || a.search !== location.search || a.hash !== location.hash) return;
      e.preventDefault();
      toTop();
    };
    window.addEventListener("hashchange", change);
    document.addEventListener("click", here);
    return () => {
      window.removeEventListener("hashchange", change);
      document.removeEventListener("click", here);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const pick = (id: string) => {
    if (id === asked.current) return;
    asked.current = id;
    go();
    window.history.pushState(null, "", `#${id}`);
    swap("panel", () => {
      setTab(id);
      onTabChange?.(id);
    });
  };
  const keys = (e: KeyboardEvent, at: number) => {
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const { id } = tabs[(to + tabs.length) % tabs.length];
    document.getElementById(`tab-${id}`)?.focus();
    pick(id);
  };
  const tabList = (
    <div ref={list} role="tablist" aria-label={label} className="tabs" data-page-tabs>
      {tabs.map((t, i) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          id={`tab-${t.id}`}
          aria-selected={t.id === tab}
          aria-controls={`panel-${t.id}`}
          tabIndex={t.id === tab ? 0 : -1}
          data-active={t.id === tab ? "" : undefined}
          onClick={(e) => { if (!e.defaultPrevented) pick(t.id); }}
          onKeyDown={(e) => keys(e, i)}
          className={cn("tab", i > 0 && tabs[i - 1].act !== t.act && "tab-act")}
        >
          <span className="hold" data-text={t.label}>{t.label}</span>
        </button>
      ))}
      <span ref={line} aria-hidden className="tab-ink" data-tab-ink />
    </div>
  );
  const panels = tabs.map((t, i) => (
    <div key={t.id} role="tabpanel" id={`panel-${t.id}`} aria-labelledby={`tab-${t.id}`} tabIndex={0} hidden={t.id !== tab} data-panel={t.id} data-active={t.id === tab ? "" : undefined}>
      {t.body}
      {t.next ? (
        <button type="button" onClick={(e) => { if (e.defaultPrevented) return; t.next!.go(); toTop(); }} className="go press" data-next>{L.t.common.next(t.next.label)} <span aria-hidden>→</span></button>
      ) : tabs[i + 1]?.act === t.act ? (
        <a href={`#${tabs[i + 1].id}`} className="go press" data-next>{L.t.common.next(tabs[i + 1].label)} <span aria-hidden>→</span></a>
      ) : handoff(t.act)}
    </div>
  ));
  if (variant === "spotlight") {
    return (
      <div className="flip-shell" data-flip-shell>
        <div className="flip-top-bar">
          {header && <div className="flip-top-heading">{typeof header === "function" ? header(act) : header}</div>}
          {tabList}
        </div>
        <div className="flip-stage">{panels}</div>
      </div>
    );
  }
  return (
    <div className="shell">
      {tabList}
      {aside?.(tab, act)}
      <div className="stage">{panels}</div>
    </div>
  );
}

/**
 * A chart on a tab: `head` is its finding and subtitle, then everything else. On a phone the country card stands between
 * the two, so the finding is on the first screen (global.css).
 */
export function ChartSection({ head, children, ...hooks }: { head: ReactNode; children: ReactNode; [key: `data-${string}`]: string }) {
  return (
    <section {...hooks}>
      <div data-head>{head}</div>
      <div data-rest>{children}</div>
    </section>
  );
}

/** Part 1 of a chart: the finding in one line. The first on a tab is its h1; a second chart, or a tool's view, takes h2. */
export function Heading({ children, as: Tag = "h1" }: { children: ReactNode; as?: "h1" | "h2" }) {
  return <Tag className={cn("font-display font-bold text-ink text-pretty", Tag === "h1" ? "text-title tracking-[-0.03em]" : "text-result tracking-[-0.02em]")} data-takeaway>{children}</Tag>;
}

/** Part 2: unit, scope and baseline, said once for the whole chart. */
export function Subtitle({ children }: { children: ReactNode }) {
  return <p className="mt-g1 text-row text-pretty text-ink-muted" data-subtitle>{children}</p>;
}

/** Returns the modal period shared by at least two metrics (tie-broken to the lexicographically latest period), or null. */
export function sharedPeriodOf(metrics: (Shown | null | undefined)[]): { period: string; label: string } | null {
  const counts = new Map<string, { label: string; count: number }>();
  for (const m of metrics) {
    if (!m) continue;
    const prev = counts.get(m.period);
    if (prev) prev.count += 1;
    else counts.set(m.period, { label: m.period_label, count: 1 });
  }
  let best: { period: string; label: string; count: number } | null = null;
  for (const [period, { label, count }] of counts) {
    if (count < 2) continue;
    if (!best || count > best.count || (count === best.count && period > best.period)) {
      best = { period, label, count };
    }
  }
  return best ? { period: best.period, label: best.label } : null;
}

/** True where every figure of a chart is an estimate: its footer says so once, and its rows do not repeat it. */
const EveryEstimate = createContext(false);
/** The shared period already stated in a comparison header, so matching rows do not repeat it. */
const SharedPeriodContext = createContext<{ period: string; label: string } | null>(null);
/** One chart, from its board to its footer, with the metrics of all its figures. */
export function Figures({ of, sharedPeriod, children }: { of: Shown[]; sharedPeriod?: { period: string; label: string } | null; children: ReactNode }) {
  return (
    <EveryEstimate.Provider value={of.length > 1 && of.every((m) => m.is_estimate)}>
      <SharedPeriodContext.Provider value={sharedPeriod ?? null}>
        {sharedPeriod ? (
          <div data-shared-period={sharedPeriod.period} data-shared-period-label={sharedPeriod.label}>
            {children}
          </div>
        ) : (
          children
        )}
      </SharedPeriodContext.Provider>
    </EveryEstimate.Provider>
  );
}

/** Unified header above a multi-country comparison board: plain count heading plus latest shared period, scope, and baseline tick note. */
export function CompareHeader({ title, scope, sharedPeriod, tickYear = 2019 }: { title: string; scope: string; sharedPeriod?: { period: string; label: string } | null; tickYear?: number | null }) {
  const L = useLang();
  return (
    <div className="compare-header" data-compare-header>
      <h2 className="compare-title">{title}</h2>
      <p className="compare-meta dot-line">
        {sharedPeriod ? (
          <>
            <span data-shared-period={sharedPeriod.period}>{L.t.flip.compareLatest(sharedPeriod.label)}</span>
            {scope.split(" · ").map((part, i) => <Dot key={i}>{part}</Dot>)}
          </>
        ) : (
          dotted(scope)
        )}
        {tickYear != null && <Dot><span>{L.t.flip.compareTick(tickYear)}</span></Dot>}
      </p>
    </div>
  );
}

/** Footnote under a comparison board explaining any provisional or estimate pills shown on its rows, plus optional notes. */
export function CompareFootnote({ metrics, notes = [] }: { metrics: Shown[]; notes?: string[] }) {
  const { t } = useLang();
  const allEstimates = useContext(EveryEstimate);
  const hasProv = metrics.some((m) => m.is_provisional);
  const hasEst = !allEstimates && metrics.some((m) => m.is_estimate);
  const items = [
    ...(hasProv ? [t.flip.footnote.provisional] : []),
    ...(hasEst ? [t.flip.footnote.estimate] : []),
    ...notes.filter(Boolean),
  ];
  if (!items.length) return null;
  return (
    <p className="compare-footnote dot-line" data-compare-footnote>
      {items.map((text, i) => (i === 0 ? <span key={i}>{text}</span> : <Dot key={i}><span>{text}</span></Dot>))}
    </p>
  );
}

/** The period of a figure. It comes from its data (lib/metric.ts), never from a caller's words. */
function Period({ metric }: { metric: Shown }) {
  // A date never breaks in the middle: where the line is too long for its column, the whole of it goes down.
  return <span className="whitespace-nowrap" data-period={metric.period}>{metric.period_label}</span>;
}
export const MARK_INFO_ICON = (
  <svg aria-hidden viewBox="0 0 16 16" className="h-[13px] w-[13px] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
    <circle cx="8" cy="8" r="6.75" />
    <path d="M8 7v4M8 5v.01" strokeLinecap="round" />
  </svg>
);
/** "estimate" and "provisional", as tappable pills that expand inline to explain themselves. "estimate" is said once in the footer where every figure of the chart is one. */
export function Marks({ metric }: { metric: Pick<Shown, "is_estimate" | "is_provisional"> }) {
  const { t } = useLang();
  const said = useContext(EveryEstimate);
  const [open, setOpen] = useState<"estimate" | "provisional" | null>(null);
  const estimate = metric.is_estimate && !said;
  if (!estimate && !metric.is_provisional) return null;
  const activeOpen = open === "estimate" && estimate ? "estimate" : open === "provisional" && metric.is_provisional ? "provisional" : null;
  const early = metric.is_provisional && (
    <button type="button" className="mark-pill" data-provisional aria-expanded={activeOpen === "provisional"} onClick={() => setOpen(activeOpen === "provisional" ? null : "provisional")}>
      <span className="mark-pill-face"><span>{t.paid.provisional}</span>{MARK_INFO_ICON}</span>
    </button>
  );
  return (
    <span className="block">
      <span className="mark-pills">
        {estimate && (
          <button type="button" className="mark-pill" data-age-mark aria-expanded={activeOpen === "estimate"} onClick={() => setOpen(activeOpen === "estimate" ? null : "estimate")}>
            <span className="mark-pill-face"><span>{t.job.estimated}</span>{MARK_INFO_ICON}</span>
          </button>
        )}
        {early}
      </span>
      {activeOpen !== null && <span className="mark-note" role="note">{t.flip.markExplain[activeOpen]}</span>}
    </span>
  );
}
/** "estimate" after a figure inside a line, where the others of the chart are none. */
export function Estimate({ metric }: { metric: Shown }) {
  const { t } = useLang();
  const said = useContext(EveryEstimate);
  return metric.is_estimate && !said ? <Dot><span data-age-mark>{t.job.estimated}</span></Dot> : null;
}

/** What opens behind "Details": the browser's own dialog, from the right, or from below on a phone. It is there only while it is open. */
export function Drawer({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  const name = useId();
  useLayoutEffect(() => box.current!.showModal(), []);
  const { t } = useLang();
  const leave = async () => {
    const el = box.current;
    if (!el || el.hasAttribute("data-closing")) return;
    el.setAttribute("data-closing", "");
    if (!lessMotion()) await Promise.allSettled(el.getAnimations().map((a) => a.finished));
    el.close();
  };
  // A press on the page behind lands on the dialog itself, outside its box.
  const outside = (e: MouseEvent<HTMLDialogElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (e.target === e.currentTarget && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) void leave();
  };
  return (
    <dialog ref={box} aria-labelledby={name} onCancel={(e) => { e.preventDefault(); void leave(); }} onClose={close} onClick={outside} className="drawer fixed m-0 overflow-y-auto overscroll-contain bg-surface text-note text-ink-muted outline-none max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:max-h-[86dvh] max-sm:w-full max-sm:max-w-none max-sm:rounded-t-lg sm:inset-y-0 sm:left-auto sm:right-0 sm:h-dvh sm:max-h-none sm:w-[520px]" data-drawer>
      <div className="drawer-head sticky top-0 z-10 flex items-center justify-between gap-x-g2 border-b border-hairline bg-surface py-1 pl-g3 pr-g2 max-sm:pt-g2">
        <h2 id={name} className="text-row font-semibold text-ink">{title}</h2>
        <button type="button" onClick={() => void leave()} className="min-h-[48px] min-w-[48px] cursor-pointer rounded-full px-g1 text-row text-ink underline underline-offset-4">{t.common.close}</button>
      </div>
      <div className="space-y-g3 px-g3 pb-g4 pt-g2">{children}</div>
    </dialog>
  );
}

/** Part 4: one small grey line. Who published it, the scope a reader must know, one way into everything else, and one to tell us it is wrong (Feedback.tsx). */
export function Footer({ sources, note, about, tab, title, country, children }: { sources: string; note?: string; about: About; tab: string; title: string; country?: string; children?: ReactNode }) {
  const L = useLang();
  const { t } = L;
  const estimates = useContext(EveryEstimate);
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const notes = about.notes.filter((n) => n.tabs.includes(tab));
  const credits = about.credits.filter((c) => c.tabs.includes(tab));
  const close = () => {
    setOpen(false);
    // Safari gives a clicked button no focus, so the dialog has nothing to go back to by itself.
    button.current?.focus({ preventScroll: true });
  };
  return (
    // One visible line: the sources and Details. Longer caveats (country lists, survey changes) open in Details, one per line.
    <p className="dot-line mt-g2 text-foot text-ink-muted" data-footer>
      {dotted(t.common.sources(sources))}{estimates && <Dot><span data-all-estimates>{t.common.allEstimates}</span></Dot>}
      <Dot><span className="whitespace-nowrap"><button ref={button} type="button" aria-haspopup="dialog" aria-label={t.common.detailsAbout(title)} onClick={(e) => { if (!e.defaultPrevented) setOpen(true); }} className={FOOT_BUTTON}>
        {t.common.details}
        <svg aria-hidden viewBox="0 0 18 18" className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="9" cy="9" r="8" /><path d="M9 8v4.5M9 5.5v.01" strokeLinecap="round" /></svg>
      </button>
      {FEEDBACK_ON && <span data-report-foot><Dot><button type="button" aria-haspopup="dialog" aria-label={`${t.common.report}: ${title}`} data-report data-category="data_error" data-place={tab} data-country={country} className={FOOT_BUTTON}>{t.common.report}</button></Dot></span>}</span></Dot>
      {open && createPortal(
        <Drawer title={title} close={close}>
          {note && <ul className="space-y-g1" data-foot-notes>{note.split(" · ").map((n) => <li key={n}>{n}</li>)}</ul>}
          {children}
          {notes.length > 0 && (
            <dl className="space-y-g2">
              {notes.map((n) => <div key={n.label}><dt className="font-semibold text-ink">{n.label}</dt><dd>{n.text}</dd></div>)}
            </dl>
          )}
          <dl className="space-y-g2">
            {credits.map((c) => (
              <div key={c.label} data-credit>
                <dt className="font-semibold text-ink">{c.label}</dt>
                <dd><ul>{c.sources.map((x) => <li key={x.name + x.url}>{x.before}<a className="underline decoration-data-base underline-offset-2 hover:text-accent" href={x.url} lang={x.lang} data-inline-cite>{x.name}</a></li>)}</ul></dd>
              </div>
            ))}
            <div><dt className="font-semibold text-ink">{t.common.updated}</dt><dd>{L.f.date(about.built)}</dd></div>
          </dl>
        </Drawer>,
        document.body,
      )}
    </p>
  );
}

/** Names a group of rows, quietly: the chart's title carries the finding. */
export function GroupTitle({ children }: { children: ReactNode }) {
  // It stands under the chart's h1, so it is announced as level 2.
  return <h3 aria-level={2} className="group-title dot-line" data-title>{typeof children === "string" ? dotted(children) : children}</h3>;
}

/**
 * What the marks mean, once per chart, right above the bars: a colour for better, one for worse, and the black line.
 * Only what is in use is named.
 */
export function Legend({ tones, line, words, note, barLabel }: { tones: Tone[]; line?: string; words: Record<Tone, string>; note?: string; barLabel?: string }) {
  return (
    <p className="legend" data-bar-key>
      {(["better", "worse", "same"] as const).filter((t) => tones.includes(t)).map((t) => (
        <span key={t}><span aria-hidden className={cn("key", KEY[t])} />{words[t]}</span>
      ))}
      {line && <span><span aria-hidden className="key-line" />{line}</span>}
      {barLabel && <span data-bar-label>{barLabel}</span>}
      {note && <span>{note}</span>}
    </p>
  );
}

/** The one white surface a chart stands on: its key, its scale, then its rows in groups. */
export function Board({ children, legend, className }: { children: ReactNode; legend?: ReactNode; className?: string }) {
  const board = useRef<HTMLDivElement>(null);
  // Whether the rows of this chart have room for name, figure and change on one line. It only matters on a phone.
  useLayoutEffect(() => {
    const box = board.current!;
    const fit = () => {
      // A hidden chart has no widths; it is measured when it shows.
      if (!box.clientWidth) return;
      box.dataset.rows = "fit";
      const rows = [...box.querySelectorAll<HTMLElement>(".row")]
        .filter((row) => row.querySelector(".name") && row.querySelector(".row-name") && row.querySelector(".badge"))
        .map((row) => {
          const [name, holder, badge] = [".name", ".row-name", ".badge"].map((part) => row.querySelector<HTMLElement>(part)!);
          const indent = parseFloat(getComputedStyle(holder).paddingLeft) + holder.clientLeft;
          const room = row.clientWidth - indent - 12 - badge.offsetWidth;
          const roomOk = room >= Math.max(140, row.clientWidth * 0.44) && badge.offsetWidth <= row.clientWidth * 0.54;
          return { row, name, room, roomOk, fits: name.offsetWidth <= room && roomOk, second: row.classList.contains("row-second") };
        });
      // The main rows decide the chart's shape. One long name among them takes two lines rather than move them all.
      const long = rows.filter((r) => !r.second && !r.fits);
      let fits = long.length === 0;
      if (long.length === 1 && long[0].roomOk) {
        const [{ name, room }] = long;
        name.style.cssText = `width:${room}px;white-space:normal`;
        fits = name.scrollWidth <= Math.ceil(room) && name.offsetHeight < 2.5 * parseFloat(getComputedStyle(name).lineHeight);
        name.style.cssText = "";
      }
      for (const r of rows) r.row.dataset.shape = (r.second ? r.fits : fits) ? "inline" : "stack";
      box.dataset.rows = fits ? "inline" : "stack";
    };
    fit();
    let width = box.clientWidth;
    const watch = new ResizeObserver(() => {
      if (box.clientWidth !== width) fit();
      width = box.clientWidth;
    });
    watch.observe(box);
    void document.fonts.ready.then(fit);
    return () => watch.disconnect();
  });
  return <div ref={board} className={cn("board", className)} data-board><div className="board-in">{legend}{children}</div></div>;
}

/** Name, bar, badge: the columns every chart of the site shares. On a narrow board the bar goes under the other two. */
export const COLS = "cols";

/**
 * One row of a chart: who, the bar, and a badge with today's figure and its change. `metric` is required: the row writes the
 * figure's period, "provisional" and "estimate" from it. Null only where there is no figure.
 */
export function Row({ name, code, metric, lead, leadHooks, dated, after, more, bar, value, unit, delta, baseYear = 2019, tone, strong, hooks, extra, className, compactDelta, ...rest }: {
  name: ReactNode; code?: string; metric: Shown | null;
  /** What stands before the period on its line, and what follows it there. */
  lead?: ReactNode; after?: ReactNode; leadHooks?: Record<`data-${string}`, string | boolean>;
  /** The row already says its year ("shown to 2024"), or its figure is of other years. */
  dated?: "year" | "other years";
  /** Lines under that one. */
  more?: ReactNode; bar?: ReactNode; value: ReactNode;
  /** The unit written right after the figure, so it never stands bare: "41 per 1,000". Money carries its sign in `value`. */
  unit?: string;
  delta?: string | null; baseYear?: number; tone: Tone; strong?: boolean; className?: string;
  /** Hide "since 2019" in the delta pill when a comparison header already names the baseline. Defaults to whether a shared period is set. */
  compactDelta?: boolean;
  /** A second, separate figure: its own column on a wide screen, its own line elsewhere. */
  extra?: ReactNode;
  /** What tests and other code find the badge's figure by. */
  hooks?: Record<`data-${string}`, string | boolean>;
} & { [key: `data-${string}`]: string | number | boolean | undefined }) {
  const { t } = useLang();
  const shared = useContext(SharedPeriodContext);
  const allEst = useContext(EveryEstimate);
  // A calendar year that is the row's own name, or that the row has already said, is not said twice. Any other period always is.
  const matchesShared = !!metric && !!shared && metric.period === shared.period && dated !== "other years";
  const said = !metric || dated === "other years" || matchesShared || (metric.period_type === "year" && (dated === "year" || String(name) === metric.period_label));
  const compact = compactDelta ?? !!shared;
  const sameAsBase = baseYear === 2019 ? t.common.sameAs2019 : t.common.sameAsYear(baseYear);
  const sinceBase = baseYear === 2019 ? t.common.since2019 : t.common.sinceYear(baseYear);
  // A change carries the figure's unit too where it is a plain count ("↑ 11 per 1,000"); signed words or money pass as they are.
  const withUnit = unit && delta && /^[↑↓]\u00a0?[\d.,\u202f\s]+$/.test(delta.replace(/\s?(million|millionen|millones|millions|milioni|लाख|करोड़).*$/i, "").trim()) ? `${delta} ${unit}` : delta;
  const showLeadLine = Boolean(lead || !said || after);
  const hasMarks = Boolean(metric && ((metric.is_estimate && !allEst) || metric.is_provisional));
  const showSub = showLeadLine || hasMarks || Boolean(more);
  return (
    <div role="listitem" className={cn(COLS, "row", className)} data-tone={tone} {...rest}>
      <span className="row-name">
        <span className={cn("name", strong && "font-semibold")}>{name}{code && <> <span className="font-normal text-note text-ink-muted" data-code>{code}</span></>}</span>
        {showSub && (
          <span className="row-sub">
            {showLeadLine && <span className="dot-line block" {...leadHooks}>{!said && metric && <Period metric={metric} />}{lead && (!said && metric ? <Dot>{lead}</Dot> : lead)}{after}</span>}
            {metric && <Marks metric={metric} />}
            {more}
          </span>
        )}
      </span>
      {bar ?? <span className="row-bar" />}
      <span className="badge" data-badge>
        {unit ? (
          <span className="badge-figure"><b {...(hooks ?? { "data-now": "" })}>{value}</b> <span className="badge-unit" data-unit>{unit}</span></span>
        ) : (
          <b {...(hooks ?? { "data-now": "" })}>{value}</b>
        )}
        {delta && (
          <span className="badge-delta">
            {delta === t.common.noChange ? <span data-change>{sameAsBase}</span> : delta === t.common.aboutSame ? <span data-change>{delta}</span> : compact ? <span data-change>{withUnit}</span> : t.flip.withSince("|", "#").startsWith("#") ? <><span className="whitespace-nowrap">{sinceBase}</span> <span data-change>{withUnit}</span></> : <><span data-change>{withUnit}</span> <span className="whitespace-nowrap">{sinceBase}</span></>}
          </span>
        )}
      </span>
      {extra && <span className="row-extra">{extra}</span>}
    </div>
  );
}

/** A place or length in a drawing, in percent of its width: as CSS, so it moves when a figure changes. */
const pc = (v: number) => `${Number(v.toFixed(3))}%`;

type Mark = { v: number; at: number };
/**
 * The drawing of one bar, as tall as its row: a thin line at each step of the scale, so the lines run down the whole
 * chart, then the bar, then the line it starts from.
 */
/** `zero` is where the bars start, in percent from the left: only a chart with falls moves it. */
export function Plot({ marks, label, zero = 0, children }: { marks: Mark[]; label: string; zero?: number; children: ReactNode }) {
  return (
    <svg role="img" aria-label={label} className="plot">
      <rect className="track" data-track />
      {marks.map((m, i) => <rect key={i} className="tick" style={{ x: m.at > 99.9 ? "calc(100% - 1px)" : pc(m.at) } as CSSProperties} />)}
      {children}
      <rect className="bar-zero" style={{ x: zero ? `calc(${pc(zero)} - 1px)` : "0px" } as CSSProperties} data-zero="" />
    </svg>
  );
}

/** One piece of a bar, GPU-scaled from `from` to `from + size` percent via transform: translate3d + scaleX. */
export function Piece({ from, size, className, ...hooks }: { from: number; size: number; className: string; "data-bar"?: boolean; "data-gap"?: boolean }) {
  const s = Math.max(0, size) / 100;
  const xform = from > 0 ? `translate3d(${pc(from)}, 0, 0) scaleX(${s.toFixed(5)})` : `scaleX(${s.toFixed(5)})`;
  return <rect {...hooks} x="0" width="100%" className={cn("bar-x", className)} style={{ transform: xform } as CSSProperties} />;
}
/** The cell a bar sits in. */
export const CELL = "cell";

export const marksTo = (max: number): Mark[] => ticks(0, max).map((v) => ({ v, at: (100 * v) / max }));

/**
 * The one bar of the site. It always starts at zero on the left and runs to today's figure; the black line is where 2019
 * was. Short of the line, the light part shows what is missing. Colour says better or worse for a young person.
 * An index against 2019 (`axis_baseline` 100) is drawn as what it did to the example, whose 2019 level is the line, or as
 * its distance from that level; it is never a bar of the bare index cut off below 100.
 */
export function ValueBar({ metric, now, was, max, tone, label, fill, marks = marksTo(max) }: { metric: Shown; now: number; was?: number; max: number; tone: Tone; label: string; fill?: string; marks?: Mark[] }) {
  const [at, line] = [(100 * now) / max, was === undefined ? null : (100 * was) / max];
  return (
    <span className={cn(CELL, "row-bar")} data-split={(now / max).toFixed(4)} data-axis={metric.axis_baseline}>
      <Plot marks={marks} label={label}>
        {line !== null && <Piece from={Math.min(at, line)} size={Math.max(0, line - at)} className={TINT[tone]} data-gap />}
        <Piece from={0} size={at} className={cn("end-r", fill ?? FILL[tone])} data-bar />
        {line !== null && <rect className="was-line" x="-1.5" style={{ transform: `translate3d(${pc(line)}, 0, 0)` } as CSSProperties} data-was-line="" />}
      </Plot>
    </span>
  );
}

type Step = Mark & { text: string; main: boolean };
/** A rise or a fall from the 0% line: a rise runs to the right of it, a fall to the left. */
export function ChangeBar({ metric, value, lo, hi, marks, fill, label }: { metric: Shown; value: number; lo: number; hi: number; marks: Mark[]; fill: string; label: string }) {
  const [at, zero] = [(100 * (value - lo)) / (hi - lo), (100 * -lo) / (hi - lo)];
  return (
    <span className={cn(CELL, "row-bar")} data-split={(at / 100).toFixed(4)} data-axis={metric.axis_baseline}>
      <Plot marks={marks} zero={zero} label={label}>
        <Piece from={Math.min(at, zero)} size={Math.abs(at - zero)} className={cn(value < 0 ? "end-l" : "end-r", fill)} data-bar />
        <rect className="was-line" x="-1.5" style={{ transform: `translate3d(${pc(zero)}, 0, 0)` } as CSSProperties} data-was-line="" />
      </Plot>
    </span>
  );
}

/**
 * Very long numbers ("+200 thousand%", "1,5 millones") would run into each other on a small phone. Then keep the named line
 * and the last number, and only the others that have room. A letter is taken as a share of the narrowest bar column; nothing
 * is measured.
 */
function thinned(marks: Step[]): Step[] {
  const percents = marks.some((m) => !m.main && m.text.length > 5 && m.text.endsWith("%"));
  if (!percents && marks.length <= 5 && !marks.some((m) => m.text.length > 6)) return marks;
  const span = (m: Step) => {
    const wide = (percents ? 4.3 : m.text.length > 7 ? 3.2 : 2.9) * m.text.length;
    const from = m.at > 92 ? m.at - wide : m.at > 4 ? m.at - wide / 2 : m.at;
    return [from, from + wide];
  };
  const kept: Step[] = [];
  for (const m of [...marks.filter((x) => x.main), ...marks.slice(0, 1), ...marks.slice(-1), ...marks]) {
    const [a, b] = span(m);
    if (kept.includes(m)) continue;
    if (m.main || kept.every((k) => b + 2 < span(k)[0] || a > span(k)[1] + 2)) kept.push(m);
  }
  return marks.filter((m) => kept.includes(m));
}

/** The numbers of the scale, once per chart, above the bars. They stay on top of the screen while the rows scroll by. `main` is the step the black line stands on. */
export function Scale({ max, marks = marksTo(max), text = String, main, grid = COLS, place = "row-bar" }: { max: number; marks?: Mark[]; text?: (v: number) => string; main?: number; grid?: string; place?: string }) {
  return (
    <div className={cn(grid, "scale")} data-scale>
      <span aria-hidden className={cn("relative block h-[32px]", place)} data-steps-of-scale>
        {thinned(marks.map((m) => ({ ...m, text: text(m.v), main: m.v === main }))).map((m) => (
          <span
            key={m.v}
            className={cn("tick absolute bottom-0 whitespace-nowrap pb-[6px] text-note", m.at > 92 ? "-translate-x-full" : m.at > 4 && "-translate-x-1/2", m.main ? "font-semibold text-ink" : "text-ink-muted")}
            style={{ left: `${m.at}%` }}
            data-end={m.at > 92 ? "" : undefined}
          >
            {m.text}
            <span className={cn("absolute bottom-0 h-[6px]", m.main ? "w-[3px] bg-ink" : "w-px bg-data-neutral", m.at > 92 ? "right-0" : m.at > 4 ? "left-1/2 -translate-x-1/2" : "left-0")} />
          </span>
        ))}
      </span>
    </div>
  );
}
