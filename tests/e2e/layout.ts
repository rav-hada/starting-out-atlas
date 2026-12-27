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

/** The rules every tab on both chart pages keeps, at every size. */
export async function checkTab(page: Page, id: string, words: number, { firstRow = true } = {}) {
  const panel = page.locator(`[data-panel="${id}"]`);
  await expect(panel).toBeVisible();
  const size = page.viewportSize()!;
  const m = await panel.evaluate((el) => {
    const shown = (e: Element) => (e instanceof SVGElement ? e.closest<HTMLElement>("span,div")! : (e as HTMLElement)).offsetParent !== null;
    const own = [...document.querySelectorAll("body *")].filter(
      (e) => shown(e) && !e.closest("noscript,script,style,option") && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()),
    );
    const left = (s: string) => [...el.querySelectorAll(s)].filter(shown).map((e) => Math.round(e.getBoundingClientRect().left));
    const names = [...el.querySelectorAll("[data-row]")].map((r) => {
      const [name, next] = [...r.children].filter(shown).slice(0, 2).map((c) => c.getBoundingClientRect());
      const text = document.createRange();
      text.selectNodeContents(r.children[0]);
      return next.top > name.top + 12 || text.getBoundingClientRect().right <= next.left;
    });
    // docs/page-template.md: title, subtitle, controls, chart, footer, in that order.
    // Since Phase 2 the one <h1> is the page title above the tabs; a panel's title is its first takeaway or comparison title.
    const title = el.querySelector<HTMLElement>("h1, [data-takeaway], .compare-title")!;
    const parts = [":scope > never", "[data-subtitle]", "[data-row],[data-verdict],[data-measure-row]", "[data-footer]"].map((q) => [...el.querySelectorAll<HTMLElement>(q)].filter(shown));
    parts[0] = [title].filter(shown);
    const choices = [...el.querySelectorAll<HTMLElement>("[data-controls]")].filter(shown)[0];
    return {
      parts: [parts[0].length, parts[1].length, parts[3].length],
      titles: [...el.querySelectorAll("[data-takeaway]")].filter(shown).length,
      // Order on the page and for a screen reader: each part comes after the one before it.
      ordered: [parts[0][0], parts[1][0], choices, parts[2][0], parts[3][0]].filter(Boolean).every((e, i, all) => !i || !!(all[i - 1].compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING)),
      setup: parts[1][0]?.innerText.replace(/\s+/g, " ") ?? "",
      // A figure wider than its column, or two parts of a row on top of each other.
      spills: [...el.querySelectorAll<HTMLElement>("[data-row] *,[data-measure-row] *,[data-increase] *,[data-answer] *")].filter((e) => shown(e) && !e.closest(".sr-only") && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline").map((e) => e.innerText.slice(0, 40)),
      sideways: document.documentElement.scrollWidth - window.innerWidth,
      // Nor may a figure run past the right edge of its row.
      past: [...el.querySelectorAll<HTMLElement>("[data-result],[data-change],[data-rise]")].filter(shown).filter((e) => e.getBoundingClientRect().right > e.closest("[role=listitem]")!.getBoundingClientRect().right + 1).map((e) => e.innerText),
      spot: (() => {
        const spot = el.querySelector("[data-spotlight]");
        const words = own.filter((e) => spot?.contains(e) && !e.closest(".kicker, .is-sizer"));
        const size = (e: Element) => parseFloat(getComputedStyle(e).fontSize);
        const drawn = (e: Element) => !!e.closest("[data-trend-svg]");
        const card = spot?.querySelector("[data-flip-card]")?.getBoundingClientRect();
        return spot && {
          smallest: Math.min(...words.filter((e) => !drawn(e)).map(size)),
          // The one exception to 16px: tick, legend and end labels drawn inside the trend chart, never below 13px (14px in a chart from 460px wide). tests/e2e/layout.spec.ts checks these.
          chart: Math.min(16, ...words.filter(drawn).map(size)),
          // The "Report an error" card beside it is a tool, not reading: its words do not count.
          words: (spot as HTMLElement).innerText.trim().split(/\s+/).length - [...spot.querySelectorAll<HTMLElement>("[data-report-card]")].reduce((n, r) => n + (r.innerText.trim() ? r.innerText.trim().split(/\s+/).length : 0), 0),
          fact: spot.querySelector("[data-fact-text]")!.getBoundingClientRect().bottom + window.scrollY,
          top: card!.top + window.scrollY, bottom: card!.bottom + window.scrollY,
        };
      })(),
      // The 11px small-capital kicker over the card is the one deliberate exception to the 16px floor; the bold figure of an answer card is the one size of its own.
      sizes: [...new Set(own.filter((e) => !e.closest("[data-spotlight],.flip-page-title,[data-footer],[data-strip],nav[data-top],.years-line-tag,.kicker") && !e.closest(":is(.spot, .verdict) :is([data-result],[data-change],[data-big],[data-hero],[data-verdict].answer)")).map((e) => parseFloat(getComputedStyle(e).fontSize)))],
      footer: Math.min(...[...el.querySelectorAll("[data-footer]"), ...document.querySelectorAll("[data-strip],nav[data-top],.years-line-tag")].filter(shown).map((e) => parseFloat(getComputedStyle(e).fontSize))),
      // The chrome this site once had and must not grow back.
      chrome: el.querySelectorAll("[data-pinned],[data-moved],[data-source],[data-bar-key] ~ [data-bar-key]").length,
      infos: [...el.querySelectorAll("[data-footer] button:not([data-report])")].filter(shown).length,
      // Counted on each ground: the dark card has its own lighter set.
      colours: Math.max(...[true, false].map((dark) => new Set([...el.querySelectorAll("[data-bar],[data-part]")].filter((e) => shown(e) && !!e.closest(".spot") === dark).map((e) => getComputedStyle(e).fill)).size)),
      // Every bar lies on a track, starts at a line, and has a scale above it in the same column.
      bars: [...el.querySelectorAll("[data-split],[data-diverge]")].filter(shown).map((e) => {
        const [track, zero] = ["[data-track]", "[data-zero]"].map((q) => e.querySelector(q)!.getBoundingClientRect());
        const scales = [...el.querySelectorAll("[data-scale]")].filter((s) => shown(s) && s.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING);
        const scale = scales.at(-1)?.querySelector("[data-steps-of-scale]")!.getBoundingClientRect();
        return !!scale && zero.width >= 2 && zero.height >= track.height - 1 && Math.abs(scale.left - track.left) <= 1 && Math.abs(scale.right - track.right) <= 1;
      }),
      crowded: [...el.querySelectorAll("[data-steps-of-scale]")].filter(shown).flatMap((s) => [...s.children].map((x) => x.getBoundingClientRect()).filter((x, i, all) => i && x.left < all[i - 1].right + 4)).length,
      edges: [...new Set(left("h1,h2,[data-subtitle],[data-board],[data-footer]"))],
      rowEdges: [...new Set(left("[data-board] [data-row]"))],
      firstRow: el.querySelector("[data-row],[data-verdict],[data-increase],[data-measure-row]")!.getBoundingClientRect().bottom + window.scrollY,
      rows: [...el.querySelectorAll("[data-row],[data-measure-row]")].filter(shown).map((e) => Math.round(e.getBoundingClientRect().height)),
      // Everything a finger has to hit: 48px or more. Links inside a sentence are read, not hunted for.
      small: [...document.querySelectorAll<HTMLElement>("button,select,summary,input,nav a,[data-next]")].filter(shown).map((e) => ({ what: (e.getAttribute("aria-label") ?? e.innerText ?? "").slice(0, 30) || e.tagName, high: Math.round(e.getBoundingClientRect().height) })).filter((e) => e.high < 48),
      closedWithoutArrow: [...document.querySelectorAll("summary")].filter((e) => shown(e) && getComputedStyle(e, "::after").content === "none").length,
      heading: title.textContent!.trim().split(/\s+/).length,
      // The subtitle and the footer have their own limits.
      words: [el as HTMLElement, parts[1][0], parts[3][0], el.querySelector<HTMLElement>("[data-spotlight]")].map((e) => (e && shown(e) ? e.innerText.trim().split(/\s+/).length : 0)).reduce((all, part) => all - part),
      names,
    };
  });
  expect(await collisions(panel), "no text on top of other text").toEqual([]);
  expect(m.parts[0], "one main title").toBe(1);
  expect([m.parts[1], m.parts[2], m.infos], "every title has one subtitle, and every chart one footer with one way in").toEqual([m.titles, m.parts[2], m.parts[2]]);
  expect(m.parts[2], "a footer").toBeGreaterThanOrEqual(1);
  expect(m.footer, "footer text").toBeGreaterThanOrEqual(14);
  expect(m.spills, "every figure fits its column").toEqual([]);
  expect(m.past, "no figure past its row").toEqual([]);
  expect(m.ordered, "the parts in the template's order").toBe(true);
  expect(m.setup).not.toMatch(/may be different/);
  expect(m.setup.split(" ").length, "subtitle words").toBeLessThanOrEqual(35);
  expect(m.sideways, "no sideways scroll").toBeLessThanOrEqual(1);
  expect(Math.min(...m.sizes), "smallest text").toBeGreaterThanOrEqual(16);
  expect(m.small, "every control is big enough to tap").toEqual([]);
  expect(m.chrome, "no pills, tags or floating bars").toBe(0);
  expect(m.colours, "grey, orange, blue and their light tints at most").toBeLessThanOrEqual(5);
  expect(m.closedWithoutArrow, "everything that opens has an arrow").toBe(0);
  expect(m.sizes.length, `text sizes ${m.sizes}`).toBeLessThanOrEqual(4);
  if (id !== "can-i-buy" && id !== "your-country") {
    if (size.width >= 640) expect(m.edges, "one left edge").toHaveLength(1);
    if (m.rowEdges.length) expect(m.rowEdges, "rows share one left edge").toHaveLength(1);
  }
  expect(m.bars.every(Boolean), "every bar has a track, a start line and a scale").toBe(true);
  expect(m.crowded, "no two numbers of a scale touch").toBe(0);
  expect(m.names.every(Boolean), "no name runs into its bar").toBe(true);
  expect(m.heading, "heading words").toBeLessThanOrEqual(19);
  expect(m.words, "words on the tab").toBeLessThanOrEqual(words);
  if (m.spot) {
    expect(m.spot.smallest, "smallest text on and around the card").toBeGreaterThanOrEqual(16);
    expect(m.spot.chart, "smallest label in the trend chart").toBeGreaterThanOrEqual(13);
    expect(m.spot.words, "words on and around the card").toBeLessThanOrEqual(140);
    // The finding comes first, then the card, whole on a computer's first screen; the chart of all countries follows it.
    expect(m.spot.fact, "the finding is above the card").toBeLessThanOrEqual(m.spot.top);
    if (size.width >= 1100 && size.height >= 800) expect(m.spot.bottom, "the card is on the first screen").toBeLessThanOrEqual(size.height);
  } else if (firstRow && size.width >= 1100 && size.height >= 800) {
    expect(m.firstRow, "first row on the first screen").toBeLessThanOrEqual(size.height);
  }
  // Gaurav, 24 Dec 2026: scrolling is fine, packed charts are not.
  if (size.width >= 1280) expect(Math.min(...m.rows), "room for every chart row").toBeGreaterThanOrEqual(56);
}
