/**
 * Layout guardrails: no overflow, clipping, overlap or small tap target at phone 390 (WebKit, en, de, hi), desktop 1280
 * (Chromium) and one tablet 768 smoke. Controls are proven in flip-card.spec.ts and controls-touch.spec.ts.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { faults } from "./faults";
import { checkTab, collisions, open, pickCountry } from "./layout";

const PAGES: [string, string[]][] = [
  ["/", ["job-hunting", "open-jobs", "your-country"]],
  ["/getting-paid/", ["pay", "prices", "rent", "move"]],
  ["/own-a-home/", ["home-price", "can-i-afford"]],
];
const SIGN = /^sign .+ off the line of /;
const HUGE = "99999999999999";
const CHART_TEXT = { narrow: 13, wide: 14, from: 460 };

/** The page does not scroll sideways, and the tab strip fits. */
function frame() {
  const out: string[] = [];
  const R = (e: Element) => e.getBoundingClientRect();
  for (const e of [document.documentElement, document.body]) {
    if (e.scrollWidth > e.clientWidth) out.push(`sideways: ${e.tagName} is ${e.scrollWidth - e.clientWidth}px too wide`);
  }
  const list = document.querySelector<HTMLElement>("[data-page-tabs]");
  if (list) {
    const box = R(list);
    if (list.scrollWidth > list.clientWidth || list.scrollLeft) out.push(`tab strip slides: ${list.scrollWidth - list.clientWidth}px`);
    for (const tab of list.querySelectorAll<HTMLElement>("[role=tab]")) {
      const range = document.createRange();
      range.selectNodeContents(tab.firstElementChild ?? tab);
      const own = R(tab);
      const spills = [...range.getClientRects()].some((r) => r.width > 0 && (r.left < own.left - 0.5 || r.right > own.right + 0.5));
      if (spills || tab.scrollWidth > tab.clientWidth || own.left < box.left - 0.5 || own.right > box.right + 0.5 || own.left < 0 || own.right > innerWidth) out.push(`tab cut: ${tab.textContent}`);
    }
    const rows = new Set([...list.querySelectorAll("[role=tab]")].map((t) => Math.round(R(t).top))).size;
    if (rows > (innerWidth < 640 ? 2 : 1)) out.push(`tabs on ${rows} rows`);
  }
  return out;
}

/** The phone dock must not cover the last footer content, footnotes, coverage notice or Next button. */
function dock(page: Page) {
  return page.evaluate(() => {
    const bar = document.querySelector<HTMLElement>("nav.chapters")!;
    if (getComputedStyle(bar).position !== "fixed") return [];
    scrollTo(0, document.documentElement.scrollHeight);
    const top = bar.getBoundingClientRect().top;
    const under = [...document.querySelectorAll<HTMLElement>(
      "footer a, footer p, [data-panel][data-active] [data-footer], [data-panel][data-active] [data-next], [data-panel][data-active] [data-compare-footnote], [data-panel][data-active] [data-city-coverage]",
    )].filter((e) => e.checkVisibility() && e.getBoundingClientRect().bottom > top + 0.5 && e.getBoundingClientRect().top < innerHeight);
    scrollTo(0, 0);
    return under.map((e) => `under the dock: ${e.textContent!.trim().slice(0, 40)}`);
  });
}

/** A row's words stay out of its bar column on laptop widths. */
function intoBars() {
  return [...document.querySelectorAll<HTMLElement>("[data-panel][data-active] [role=listitem]")].flatMap((row) => {
    const [name, bar] = [row.querySelector(".row-name"), row.querySelector(".row-bar")];
    if (!row.checkVisibility() || !name || !bar) return [];
    const box = bar.getBoundingClientRect();
    const out: string[] = [];
    const walk = document.createTreeWalker(name, NodeFilter.SHOW_TEXT);
    for (let node = walk.nextNode(); node; node = walk.nextNode()) {
      if (!node.textContent!.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) {
        const beside = Math.min(r.bottom, box.bottom) - Math.max(r.top, box.top) > 1;
        if (beside && r.width > 0 && r.right > box.left + 0.5 && r.left < box.right) out.push(`${row.dataset.row ?? name.textContent!.trim().slice(0, 30)}: runs into bar`);
      }
    }
    return out;
  });
}

/** Devanagari ascender/descender clip and line-height check. */
function hindiFaults() {
  const out: string[] = [];
  if (document.documentElement.scrollWidth > innerWidth) out.push(`page ${document.documentElement.scrollWidth}px wide in ${innerWidth}px`);
  const ink = document.createElement("canvas").getContext("2d")!;
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let seen = 0;
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    const text = node.textContent!.trim(), by = node.parentElement!;
    if (!/[\u0900-\u097f]/.test(text) || by.closest("script,style,noscript,option,.sr-only") || !by.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    let unseen = false;
    for (let box: HTMLElement | null = by; box; box = box.parentElement) {
      unseen ||= box.offsetWidth <= 1 && box.offsetHeight <= 1 && getComputedStyle(box).overflow !== "visible";
    }
    if (unseen) continue;
    seen++;
    const s = getComputedStyle(by), range = document.createRange();
    range.selectNodeContents(node);
    const lines = [...range.getClientRects()].filter((r) => r.width > 1);
    if (!lines.length) continue;
    ink.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    const m = ink.measureText(text), say = `"${text.slice(0, 40)}"`;
    const high = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    if (lines.length > 1 && s.lineHeight !== "normal" && parseFloat(s.lineHeight) < high - 0.5) out.push(`lines ${s.lineHeight} apart, letters ${high.toFixed(1)}px high: ${say}`);
    for (let box: HTMLElement | null = by; box && box !== document.body; box = box.parentElement) {
      const c = getComputedStyle(box);
      if (c.display === "inline") continue;
      if (box.matches("[data-lg-selector], [data-lg-track]")) break;
      const b = box.getBoundingClientRect();
      const cut = (axis: string) => axis === "hidden" || axis === "clip";
      for (const r of lines) {
        const base = r.top + m.fontBoundingBoxAscent, top = base - m.actualBoundingBoxAscent, bottom = base + m.actualBoundingBoxDescent;
        if (cut(c.overflowY) && (top < b.top - 1 || bottom > b.bottom + 1)) out.push(`cut vertically: ${say}`);
        if (cut(c.overflowX) && (r.left < b.left - 1 || r.right > b.right + 1)) out.push(`cut horizontally: ${say}`);
      }
    }
  }
  if (!seen) out.push("no Hindi on the page");
  return [...new Set(out)];
}

/** Checks Flip Card front and back text & SVG chart labels for cut, overlap and font-size floors. */
async function flipCardTextFaults(page: Page, isos: string[], where: string) {
  return page.evaluate(async ({ isos, where, CHART }) => {
    const waitFrame = () => new Promise<void>((done) => requestAnimationFrame(() => done()));
    const out = new Set<string>();
    const on = (e: Element) => e.checkVisibility({ visibilityProperty: true }) && e.getClientRects().length > 0;
    type Box = { text: string; left: number; right: number; top: number; bottom: number };
    const meet = (a: Box, b: Box) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;
    const panel = document.querySelector<HTMLElement>('[data-panel="job-hunting"]')!;
    const select = panel.querySelector<HTMLSelectElement>("[data-country-select]")!;
    const checkFace = (face: string, label: string) => {
      const card = panel.querySelector<HTMLElement>(face)!, edge = card.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(card.firstElementChild!).paddingLeft);
      const boxes: Box[] = [];
      for (const e of card.querySelectorAll<HTMLElement>("*")) {
        if (!on(e) || e.closest("svg, select, .is-sizer, .is-hidden") || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())) continue;
        if (parseFloat(getComputedStyle(e).fontSize) < 16) out.add(`${where} ${label}: "${e.textContent}" < 16px`);
        const range = document.createRange();
        range.selectNodeContents(e);
        for (const r of range.getClientRects()) {
          if (r.left < edge.left + pad - 13 || r.right > edge.right - pad + 13 || r.top < edge.top - 0.5 || r.bottom > edge.bottom + 0.5) out.add(`${where} ${label}: "${e.textContent}" cut`);
          boxes.push({ text: e.textContent!, left: r.left, right: r.right, top: r.top + r.height * 0.16, bottom: r.bottom - r.height * 0.16 });
        }
      }
      boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => { if (a.text !== b.text && meet(a, b)) out.add(`${where} ${label}: "${a.text}" on "${b.text}"`); }));
    };
    const checkChart = (svg: SVGSVGElement, label: string) => {
      const edge = svg.getBoundingClientRect(), scale = edge.width / svg.viewBox.baseVal.width;
      const least = edge.width < CHART.from ? CHART.narrow : CHART.wide;
      const boxes = [...svg.querySelectorAll("text")].map((t) => {
        const r = t.getBBox(), size = parseFloat(t.getAttribute("font-size")!), y = Number(t.getAttribute("y"));
        if (size * scale < least - 0.05) out.add(`${where} ${label}: "${t.textContent}" ${(size * scale).toFixed(1)}px`);
        return { text: t.textContent!, left: edge.left + r.x * scale, right: edge.left + (r.x + r.width) * scale, top: edge.top + (y - size * 0.74) * scale, bottom: edge.top + (y + size * 0.2) * scale };
      });
      boxes.forEach((a, i) => {
        if (a.left < edge.left - 0.6 || a.right > edge.right + 0.6 || a.top < edge.top - 0.6 || a.bottom > edge.bottom + 0.6) out.add(`${where} ${label}: "${a.text}" cut by chart`);
        boxes.slice(i + 1).forEach((b) => { if (meet(a, b)) out.add(`${where} ${label}: "${a.text}" on "${b.text}" in chart`); });
      });
    };
    for (const iso of isos) {
      select.value = iso;
      select.dispatchEvent(new Event("change", { bubbles: true }));
      await waitFrame();
      await waitFrame();
      checkFace("[data-flip-front]", `${iso} front`);
      const turn = panel.querySelector<HTMLElement>("[data-flip-to-back]");
      if (turn) {
        turn.click();
        await waitFrame();
        await waitFrame();
        checkFace("[data-flip-back]", `${iso} back`);
        checkChart(panel.querySelector<SVGSVGElement>("[data-trend-svg]")!, `${iso} svg`);
        panel.querySelector<HTMLElement>("[data-flip-to-front]")!.click();
        await waitFrame();
      }
    }
    return [...out];
  }, { isos, where, CHART: CHART_TEXT });
}

function tabletLayout(panel: Locator) {
  return panel.evaluate((el) => {
    const shown = (e: Element) => e.checkVisibility() && !e.closest(".sr-only");
    const all = <T extends Element = HTMLElement>(q: string, root: ParentNode = el) => [...root.querySelectorAll<T & HTMLElement>(q)].filter(shown);
    const wide = (e: Element) => e.getBoundingClientRect().width;
    return {
      sideways: document.documentElement.scrollWidth - window.innerWidth,
      narrow: all("[data-track]").map(wide).filter((w) => w < 240),
      small: all("button,select,summary,input,nav a,[data-next]", document).filter((e) => e.getBoundingClientRect().height < 48).map((e) => e.outerHTML.slice(0, 60)),
      zooms: all("input,select", document).filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16).length,
    };
  });
}

const headlineAboveCard = (page: Page) => page.evaluate(() => {
  const out: string[] = [];
  const panel = document.querySelector("[data-panel][data-active]")!;
  const tabs = document.querySelector("[data-page-tabs]")!.getBoundingClientRect();
  const spotlight = panel.querySelector("[data-spotlight]")!;
  const h1 = spotlight.querySelector("[data-fact-text]")!.getBoundingClientRect();
  const bar = document.querySelector("nav[data-top]")!.getBoundingClientRect();
  const card = spotlight.querySelector("[data-flip-card]")!.getBoundingClientRect();
  if (h1.top < tabs.bottom) out.push("headline above the tabs");
  if (bar.top - h1.bottom < 16) out.push(`headline ends ${Math.round(bar.top - h1.bottom)}px above the bar`);
  if (card.top < h1.bottom) out.push("card before the headline");
  return out;
});

async function sweepLangAt(page: Page, prefix: string, width: number, { checkHeadline = false, checkHindi = false, checkDesktop = false } = {}) {
  const found = new Map<string, string>();
  const note = (where: string, list: string[]) => list.forEach((f) => found.has(f) || found.set(f, where));
  for (const [path, tabs] of PAGES) {
    await open(page, `${prefix}${path}`);
    await page.evaluate(() => document.fonts.ready);
    if (checkHindi) {
      expect(await page.evaluate(async () => (await document.fonts.load('400 16px "Noto Sans Devanagari"', "नमस्ते")).length), "Hindi font loaded").toBe(1);
    }
    if (checkDesktop && prefix === "" && path === "/") {
      expect(await flipCardTextFaults(page, ["DEU", "GBR", "IND"], "en@1280")).toEqual([]);
      await pickCountry(page, "DEU");
    }
    for (const tab of tabs) {
      await page.locator(`#tab-${tab}`).click();
      const panel = page.locator(`[data-panel="${tab}"]`);
      await expect(panel).toBeVisible();
      await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);
      const where = `${prefix}${path}#${tab} @${width}`;
      note(where, await page.evaluate(frame));
      const allFaults = await page.evaluate(faults);
      note(where, tab === "can-i-afford" && prefix === "" ? allFaults : allFaults.filter((f) => !SIGN.test(f)));
      note(where, await collisions(panel));
      if (width < 640) note(where, await dock(page));
      if (checkHeadline && tab === tabs[0]) note(where, await headlineAboveCard(page));
      if (checkHindi) note(where, await page.evaluate(hindiFaults));
      if (checkDesktop) {
        note(where, await page.evaluate(intoBars));
        if (prefix === "" && (tab === "pay" || tab === "job-hunting")) await checkTab(page, tab);
      }
      if (width < 640) {
        const small = await panel.evaluate(() => [...document.querySelectorAll<HTMLElement>("button,select,summary,input,nav a,[data-next]")].filter((e) => e.checkVisibility({ visibilityProperty: true }) && Math.round(e.getBoundingClientRect().height) < 48).map((e) => e.textContent?.trim().slice(0, 25) || e.tagName));
        if (small.length) note(where, small.map((s) => `tap target <48px: ${s}`));
      }
    }
  }
  await open(page, `${prefix}/credits/`);
  note(`${prefix}/credits/`, await page.evaluate(frame));
  if (checkHindi) note(`${prefix}/credits/`, await page.evaluate(hindiFaults));
  expect([...found].map(([fault, where]) => `${fault}  [${where}]`)).toEqual([]);
}

test("en at 390 phone: tabs, overflow, dock clearance, headline above card and no small tap target", { tag: "@phone" }, async ({ page }) => {
  test.setTimeout(90_000);
  await sweepLangAt(page, "", 390, { checkHeadline: true });
});

test("de at 390 phone: tabs, overflow and dock clearance", { tag: "@phone" }, async ({ page }) => {
  test.setTimeout(90_000);
  await sweepLangAt(page, "/de", 390);
});

test("hi at 390 phone: Devanagari font loads cleanly without clipped marks", { tag: "@phone" }, async ({ page }) => {
  test.setTimeout(90_000);
  await sweepLangAt(page, "/hi", 390, { checkHindi: true });
});

test("iPad 768 smoke: every tab fits, bars are wide enough, taps are 48px and nothing overlaps", { tag: "@tablet" }, async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 768, height: 1024 });
  for (const [path, tabs] of PAGES) {
    await open(page, path);
    for (const id of tabs) {
      await page.locator(`#tab-${id}`).tap();
      const panel = page.locator(`[data-panel="${id}"]`);
      await expect(panel).toBeVisible();
      const m = await tabletLayout(panel);
      expect(m.sideways, id).toBeLessThanOrEqual(1);
      expect(m.narrow, id).toEqual([]);
      expect(m.small, id).toEqual([]);
      expect(m.zooms, id).toBe(0);
      expect(await collisions(panel), id).toEqual([]);
    }
  }
});

test("desktop 1280: one grid of rows, no words into bars, rows of 56px or more and clean Flip Card text", async ({ page }) => {
  test.setTimeout(120_000);
  await sweepLangAt(page, "", 1280, { checkDesktop: true });
});

test("extreme amounts stay inside cards at 390 and 1280 on your own pay and Can I afford it?", async ({ page }) => {
  test.setTimeout(90_000);
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page, "/getting-paid/#your-country");
    const mine = page.locator('[data-chart="your-country"]');
    await expect(mine).toBeVisible();
    for (const iso of ["DEU", "IND"]) {
      await pickCountry(page, iso);
      for (const [then, now] of [["1", HUGE], ["1000", "2"]]) {
        const where = `${width} my-pay ${iso} ${then}->${now}`;
        await mine.getByLabel(/^Monthly pay 2019, before tax/).fill(then);
        await mine.getByLabel(/^Monthly pay (now|in )/).fill(now);
        expect(await collisions(mine), where).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), where).toBeLessThanOrEqual(1);
      }
    }

    await open(page, "/own-a-home/#can-i-afford");
    const buy = page.locator('[data-chart="can-i-buy"]');
    const country = buy.getByRole("combobox", { name: "Country", exact: true });
    for (const iso of ["DEU", "IND"]) {
      await country.selectOption(iso);
      await buy.getByLabel(/^Monthly pay before tax/).fill(HUGE);
      await buy.getByLabel(/^Savings/).fill(HUGE);
      expect(await collisions(buy), `${width} buy ${iso}`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${width} buy ${iso}`).toBeLessThanOrEqual(1);
    }
  }
});
