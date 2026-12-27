/** How views, tabs and rows move. Every movement is short, on one curve, and off for a reader who asked for less of it. */
import { useLayoutEffect, useRef } from "react";
import { flushSync } from "react-dom";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const SWAP = 220;
const GLIDE = 240;

export const lessMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** At once: Safari ends a smooth scroll when the page changes under it, and left the reader at the foot of the next tab. */
export const toTop = () => window.scrollTo({ top: 0, behavior: "instant" });

type Part = "panel" | "view";
const OPEN = "[data-panel][data-active]";
const FIND: Record<Part, string> = { panel: OPEN, view: `${OPEN} [data-view-body]` };
let latest: ViewTransition | null = null;

/**
 * Changes a tab (`panel`) or one of its views (`view`): the old one fades out while the new one fades in. The browser's own
 * view transition does it, for that part alone, so the rest of the page stays live (see `data-swap` in global.css). Where
 * there is none, a copy of the old part fades out over the new one.
 */
export function swap(part: Part, change: () => void) {
  if (lessMotion()) return change();
  const update = part === "panel" ? () => ranked(change) : change;
  const root = document.documentElement;
  if (part === "panel" && document.querySelector("[data-flip-shell]")) {
    update();
    const now = document.querySelector<HTMLElement>(FIND[part]);
    for (const el of now?.querySelectorAll<HTMLElement>(".fact-card, .flip-sectionbar, .flip-compare-block") ?? []) {
      for (const a of el.getAnimations()) if (a.id === "swap") a.cancel();
      el.animate([{ opacity: 0.25 }, { opacity: 1 }], { id: "swap", duration: 160, easing: EASE });
    }
    return;
  }
  if (document.startViewTransition) {
    root.dataset.swap = part;
    let mine: ViewTransition;
    try {
      mine = document.startViewTransition(() => flushSync(update));
    } catch {
      // The browser could not start one (a hidden tab, say): change the page without it.
      delete root.dataset.swap;
      return flushSync(update);
    }
    latest = mine;
    // A newer change cuts this one short (Chromium rejects with InvalidStateError); the page itself is already right.
    const quiet = () => {};
    mine.ready.catch(quiet);
    mine.updateCallbackDone.catch(quiet);
    mine.finished.catch(quiet).finally(() => {
      if (latest === mine) delete root.dataset.swap;
    });
    return;
  }
  const old = document.querySelector<HTMLElement>(FIND[part]);
  const copy = old?.cloneNode(true) as HTMLElement | undefined;
  const box = old?.getBoundingClientRect();
  flushSync(update);
  const now = document.querySelector<HTMLElement>(FIND[part]);
  const timing = { duration: SWAP, easing: EASE };
  if (copy && box) {
    copy.inert = true;
    copy.ariaHidden = "true";
    for (const e of [copy, ...copy.querySelectorAll("[id]")]) e.removeAttribute("id");
    copy.removeAttribute("data-panel");
    Object.assign(copy.style, { position: "absolute", top: `${box.top + window.scrollY}px`, left: `${box.left + window.scrollX}px`, width: `${box.width}px`, margin: "0", pointerEvents: "none" });
    document.body.append(copy);
    copy.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(-4px)" }], timing).finished.finally(() => copy.remove()).catch(() => {});
  }
  now?.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], timing);
}

/** Each row of the open tab: how far down the screen it stands and how long its bar is, by the row's lasting name. */
function standings() {
  const rows = [...document.querySelectorAll<HTMLElement>(`${OPEN} [data-flip]`)];
  return new Map(rows.map((row) => [row.dataset.flip!, { row, top: row.getBoundingClientRect().top, bar: row.querySelector<SVGRectElement>("[data-bar]") }]));
}

/** From one tab to the next a country keeps its row: it glides to its new rank and its bar runs to its new length. */
function ranked(change: () => void) {
  const was = new Map([...standings()].map(([name, x]) => [name, { top: x.top, wide: x.bar?.getBoundingClientRect().width }]));
  flushSync(change);
  for (const [name, x] of standings()) {
    const from = was.get(name);
    if (!from) continue;
    const timing = { id: "flip", duration: GLIDE, easing: EASE };
    if (Math.abs(from.top - x.top) > 1) x.row.animate([{ transform: `translateY(${from.top - x.top}px)` }, { transform: "none" }], timing);
    const wide = x.bar?.getBoundingClientRect().width;
    if (wide && from.wide && Math.abs(wide - from.wide) > 1) {
      const targetScale = Number(/scaleX\(([\d.]+)\)/.exec(x.bar!.style.transform)?.[1] ?? "1");
      if (targetScale > 0) x.bar!.animate([{ transform: `scaleX(${(targetScale * (from.wide / wide)).toFixed(5)})` }, { transform: `scaleX(${targetScale.toFixed(5)})` }], timing);
    }
  }
}

/**
 * Rows that change places glide there. Put the ref on what holds them, and `data-flip` with a lasting name on each row.
 * A row that was not there before fades in. A new `scope` is another list: nothing moves.
 */
export function useFlipList<T extends HTMLElement = HTMLDivElement>(scope = "") {
  const box = useRef<T>(null);
  const places = useRef(new Map<string, number>());
  const last = useRef(scope);
  const watch = useRef<{ on: T | null; by?: ResizeObserver }>({ on: null });
  const read = () => {
    const root = box.current;
    const now = new Map<string, number>();
    // Places in the layout, which a movement still under way does not change.
    if (root?.offsetParent) for (const row of root.querySelectorAll<HTMLElement>("[data-flip]")) now.set(row.dataset.flip!, row.offsetTop);
    return now;
  };
  useLayoutEffect(() => {
    // Fonts, a turned phone or an opened tab move rows without a change of ours. The list may come and go.
    if (watch.current.on !== box.current) {
      watch.current.by?.disconnect();
      const by = new ResizeObserver(() => { places.current = read(); });
      if (box.current) by.observe(box.current);
      watch.current = { on: box.current, by };
    }
    const [was, now] = [places.current, read()];
    places.current = now;
    const same = last.current === scope;
    last.current = scope;
    if (!same || !was.size || !now.size || !("ready" in document.documentElement.dataset) || lessMotion()) return;
    const rows = [...box.current!.querySelectorAll<HTMLElement>("[data-flip]")];
    if (rows.every((row) => was.get(row.dataset.flip!) === row.offsetTop)) return;
    for (const row of rows) {
      const from = was.get(row.dataset.flip!);
      const by = from === undefined ? 0 : from - row.offsetTop;
      if (!by && from !== undefined) continue;
      for (const a of row.getAnimations()) if (a.id === "flip") a.cancel();
      const start = from === undefined ? { opacity: 0 } : { transform: `translateY(${by}px)` };
      const end = from === undefined ? { opacity: 1 } : { transform: "none" };
      row.animate([start, end], { id: "flip", duration: GLIDE, easing: EASE });
    }
  });
  useLayoutEffect(() => () => {
    watch.current.by?.disconnect();
    watch.current = { on: null };
  }, []);
  return box;
}
