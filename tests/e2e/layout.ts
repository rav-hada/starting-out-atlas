import { expect, type Locator, type Page } from "@playwright/test";

import type { LangCode } from "../../src/i18n/languages";
import { pageLang } from "../../src/i18n/server";

/** Opens a page and waits until its buttons and tabs respond (Astro drops `ssr` once an island is live). */
export async function open(page: Page, url: string) {
  await page.goto(url);
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  // The chart says when its first drawing is done; before that nothing moves.
  if (await page.locator("astro-island").count()) await expect(page.locator("html[data-ready]")).toHaveCount(1);
}

/** Chooses the reader's country on the tab that is open: every tab that uses it has the same first field. */
export async function pickCountry(page: Page, iso: string, lang: LangCode = "en") {
  await page.getByRole("combobox", { name: pageLang(lang).t.common.yourCountry }).selectOption(iso);
}

/**
 * Pairs of texts that sit on top of each other (by more than 1px) in the scales, column heads, legends and rows.
 * A scale stays on screen while rows pass under it, so its numbers are only held against its own.
 */
export function collisions(panel: Locator): Promise<string[]> {
  return panel.evaluate((el) => {
    const boxes: { text: string; by: Element; scale: Element | null; r: DOMRect }[] = [];
    const seen = new Set<Node>();
    for (const part of el.querySelectorAll("[data-scale],[data-columns],[data-bar-key],[data-row],[data-measure-row],[data-increase],[data-other]")) {
      const walk = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
      for (let node = walk.nextNode(); node; node = walk.nextNode()) {
        const by = node.parentElement!;
        if (seen.has(node) || !node.textContent!.trim() || by.closest(".sr-only") || !by.checkVisibility({ visibilityProperty: true })) continue;
        seen.add(node);
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) if (r.width > 0) boxes.push({ text: node.textContent!.trim(), by, scale: by.closest("[data-scale]"), r });
      }
    }
    return boxes.flatMap((a, i) => boxes.slice(i + 1)
      .filter((b) => a.by !== b.by && a.scale === b.scale && Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 1 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 1)
      .map((b) => `"${a.text}" on "${b.text}"`));
  });
}

/** What every tab on both chart pages keeps, at every size: nothing on top of anything, nothing cut or sideways, text a person can read, and taps a finger can hit. */
export async function checkTab(page: Page, id: string) {
  const panel = page.locator(`[data-panel="${id}"]`);
  await expect(panel).toBeVisible();
  const size = page.viewportSize()!;
  const m = await panel.evaluate((el) => {
    const shown = (e: Element) => (e instanceof SVGElement ? e.closest<HTMLElement>("span,div")! : (e as HTMLElement)).offsetParent !== null;
    const own = [...document.querySelectorAll("body *")].filter(
      (e) => shown(e) && !e.closest("noscript,script,style,option") && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()),
    );
    const names = [...el.querySelectorAll("[data-row]")].map((r) => {
      const [name, next] = [...r.children].filter(shown).slice(0, 2).map((c) => c.getBoundingClientRect());
      const text = document.createRange();
      text.selectNodeContents(r.children[0]);
      return next.top > name.top + 12 || text.getBoundingClientRect().right <= next.left;
    });
    return {
      // A figure wider than its column, or two parts of a row on top of each other.
      spills: [...el.querySelectorAll<HTMLElement>("[data-row] *,[data-measure-row] *,[data-increase] *,[data-answer] *")].filter((e) => shown(e) && !e.closest(".sr-only") && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline").map((e) => e.innerText.slice(0, 40)),
      sideways: document.documentElement.scrollWidth - window.innerWidth,
      // Nor may a figure run past the right edge of its row.
      past: [...el.querySelectorAll<HTMLElement>("[data-result],[data-change],[data-rise]")].filter(shown).filter((e) => e.getBoundingClientRect().right > e.closest("[role=listitem]")!.getBoundingClientRect().right + 1).map((e) => e.innerText),
      // The small-capital kicker over the card and the labels drawn inside a trend chart are the exceptions to the 16px floor.
      smallest: Math.min(...own.filter((e) => !e.closest("[data-footer],[data-strip],nav[data-top],.years-line-tag,.kicker,.is-sizer,[data-trend-svg]")).map((e) => parseFloat(getComputedStyle(e).fontSize))),
      // Everything a finger has to hit: 48px or more. Links inside a sentence are read, not hunted for.
      small: [...document.querySelectorAll<HTMLElement>("button,select,summary,input,nav a,[data-next]")].filter(shown).map((e) => ({ what: (e.getAttribute("aria-label") ?? e.innerText ?? "").slice(0, 30) || e.tagName, high: Math.round(e.getBoundingClientRect().height) })).filter((e) => e.high < 48),
      rows: [...el.querySelectorAll("[data-row],[data-measure-row]")].filter(shown).map((e) => Math.round(e.getBoundingClientRect().height)),
      names,
    };
  });
  expect(await collisions(panel), "no text on top of other text").toEqual([]);
  expect(m.spills, "every figure fits its column").toEqual([]);
  expect(m.past, "no figure past its row").toEqual([]);
  expect(m.sideways, "no sideways scroll").toBeLessThanOrEqual(1);
  expect(m.smallest, "smallest text").toBeGreaterThanOrEqual(16);
  expect(m.small, "every control is big enough to tap").toEqual([]);
  expect(m.names.every(Boolean), "no name runs into its bar").toBe(true);
  // Gaurav, 24 Dec 2026: scrolling is fine, packed charts are not.
  if (size.width >= 1280) expect(Math.min(...m.rows), "room for every chart row").toBeGreaterThanOrEqual(56);
}
