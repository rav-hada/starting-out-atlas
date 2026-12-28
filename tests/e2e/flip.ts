/** What a reader sees on the Country Flip Card, and the raw rows it has to agree with. */
import { expect, type Page } from "@playwright/test";

import type { LangCode } from "../../src/i18n/languages";
import { pageLang } from "../../src/i18n/server";
import { loadStep } from "../../src/lib/data";
import { choose, hit, settle, still } from "./hands";

export const data = loadStep("getting-a-job");
export type JobTab = "job-hunting" | "open-jobs" | "your-country";
/** Any tab with a Country Flip Card: chapter 1, and since Phase 2 Pay & living and Own a home. */
export type Tab = JobTab | "pay" | "prices" | "rent" | "move" | "home-price" | "can-i-afford";

export const panelOf = (page: Page, tab: Tab) => page.locator(`[data-panel="${tab}"]`);
export const flipCard = (page: Page, tab: Tab = "job-hunting") => panelOf(page, tab).locator("[data-flip-card]");
export const front = (page: Page, tab: Tab = "job-hunting") => flipCard(page, tab).locator("[data-flip-front]");
export const back = (page: Page, tab: Tab = "job-hunting") => flipCard(page, tab).locator("[data-flip-back]");
export const plot = (page: Page, tab: Tab = "job-hunting") => back(page, tab).locator("[data-trend-scrub]");

/** Only the words on show: the copies that hold room are hidden and left out. */
export const seen = (page: Page, tab: Tab = "job-hunting") => panelOf(page, tab).evaluate((el) => {
  const say = (q: string) => [...el.querySelectorAll<HTMLElement>(q)].filter((e) => e.checkVisibility({ visibilityProperty: true }))
    .map((e) => e.innerText.replace(/\u2060/g, "").replace(/\s+/g, " ").trim()).join(" | ");
  return {
    fact: say("[data-fact-text]"), hero: say("[data-flip-hero]"), pill: say("[data-flip-delta]"), missing: say("[data-flip-front] [data-no-figure]"),
    value: say("[data-trend-value]"), period: say(".trend-readout:not(.is-sizer) [data-trend-period]"), delta: say(".trend-readout:not(.is-sizer) [data-trend-delta]"),
    marker: el.querySelectorAll("[data-trend-hairline]").length, line: [...el.querySelectorAll("[data-trend-line]")].map((e) => e.getAttribute("stroke")).join(),
  };
});

/** Where the card and its chart stand on the page, whatever the scroll. */
export const place = (page: Page, tab: Tab = "job-hunting") => panelOf(page, tab).evaluate((el) => {
  const at = (q: string) => { const r = el.querySelector(q)!.getBoundingClientRect(); return { top: r.top + scrollY, height: r.height }; };
  return { card: at("[data-flip-card]"), chart: at("[data-trend-svg]"), foot: at("[data-flip-back] .flip-actions"), page: document.documentElement.scrollHeight };
});
export const moved = (a: Awaited<ReturnType<typeof place>>, b: Awaited<ReturnType<typeof place>>) =>
  Math.max(...(["card", "chart", "foot"] as const).flatMap((k) => [Math.abs(a[k].top - b[k].top), Math.abs(a[k].height - b[k].height)]));

export async function pickOnCard(page: Page, iso: string, tab: Tab = "job-hunting", lang: LangCode = "en") {
  await choose(front(page, tab).getByRole("combobox", { name: pageLang(lang).t.common.yourCountry }), iso);
  await expect(front(page, tab).locator("[data-country-select]")).toHaveValue(iso);
  await settle(page);
}

/** The pill of the selector that is on show: the phone and the computer each have their own copy. */
export const pill = (page: Page, id: string, tab: Tab = "job-hunting") => panelOf(page, tab).locator(`[data-lg-option="${id}"]`).filter({ visible: true });

export async function turnToBack(page: Page, tab: Tab = "job-hunting") {
  await hit(front(page, tab).locator("[data-flip-to-back]"));
  await expect(back(page, tab).locator("[data-trend-svg]")).toBeVisible();
  // Until the turn itself is over, whatever the card calls it.
  await flipCard(page, tab).locator(".flip-card-inner").evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished.catch(() => {}))));
  await still(plot(page, tab));
}

/** The raw yearly row behind a rate, as the reader should see it: whole people, or tenths where the series is small. */
export function rawRate(iso: string, measure: string) {
  const s = data.comparison.find((x) => x.country === iso && x.measure === measure)!;
  const from2019 = s.points.filter((p) => p.year >= 2019);
  const tenths = from2019.some((p) => p.value < 9.95);
  const print = (v: number) => (tenths ? Number(v.toFixed(1)) : Math.round(v));
  const was = print(from2019[0].value);
  const last = from2019.at(-1)!.year;
  return { first: 2019, last, share: (year: number) => (year - 2019) / (last - 2019), was, at: (year: number) => print(from2019.find((p) => p.year === year)!.value) };
}

/** Films the card on show, frame by frame, while `act` happens: the turn of the card (1 front, -1 back) and any animation on it. */
export async function film(page: Page, act: () => Promise<unknown>, ms = 900) {
  await page.evaluate(() => {
    const w = window as unknown as { reel: { panel: string; turn: number; running: number; top: number; height: number }[]; rolling: boolean };
    w.reel = []; w.rolling = true;
    const look = () => {
      const panel = [...document.querySelectorAll<HTMLElement>("[data-panel]")].find((e) => e.offsetParent);
      const inner = panel?.querySelector<HTMLElement>(".flip-card-inner");
      if (panel && inner) {
        const box = panel.querySelector("[data-flip-card]")!.getBoundingClientRect();
        w.reel.push({ panel: panel.dataset.panel!, turn: Math.round(new DOMMatrix(getComputedStyle(inner).transform).m11 * 100) / 100, running: inner.getAnimations().filter((a) => a.playState === "running").length, top: box.top + scrollY, height: box.height });
      }
      if (w.rolling) requestAnimationFrame(look);
    };
    look();
  });
  await act();
  await page.waitForTimeout(ms);
  return page.evaluate(() => {
    const w = window as unknown as { reel: { panel: string; turn: number; running: number; top: number; height: number }[]; rolling: boolean };
    w.rolling = false;
    return w.reel;
  });
}
