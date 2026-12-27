/**
 * Consolidated layout guardrails at phone (320/360/375/390/412), tablet (507/768/1024) and desktop (1280) widths across en, de and hi.
 *
 * setup only (whole file): a layout sweep. Controls are proven in flip-card.spec.ts and controls-touch.spec.ts.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { faults } from "./faults";
import { checkTab, collisions, open, pickCountry } from "./layout";

const PAGES: [string, string[]][] = [
  ["/", ["job-hunting", "open-jobs", "your-country"]],
  ["/getting-paid/", ["pay", "inflation", "renting", "buying", "can-i-buy", "your-country"]],
];
const SIGN = /^sign .+ off the line of /;
const HUGE = "99999999999999";
const CHART_TEXT = { narrow: 13, wide: 14, from: 460 };

/** The one page grid: full-width boxes share edges, bar scales match, and no line stacks beside spare room. */
function grid() {
  const out: string[] = [];
  const panel = document.querySelector<HTMLElement>("[data-panel][data-active]")!;
  const shown = (e: Element) => e.checkVisibility({ visibilityProperty: true });
  const all = (q: string, root: ParentNode = panel) => [...root.querySelectorAll<HTMLElement>(q)].filter(shown);
  const R = (e: Element) => e.getBoundingClientRect();
  const near = (a: number, b: number) => Math.abs(a - b) <= 1;
  const want = R(panel);
  const edges = (e: HTMLElement) => {
    const r = R(e);
    if (!e.matches(".board") || innerWidth >= 640) return [r.left, r.right];
    const inner = e.firstElementChild!, s = getComputedStyle(inner);
    return [R(inner).left + parseFloat(s.paddingLeft), R(inner).right - parseFloat(s.paddingRight)];
  };
  for (const e of all('.board, .verdict, .apple-sheet, .card, .choice, [data-controls]:not(.sheet-controls), [data-chart="your-country"] > [data-rest] > input[type="range"]')) {
    const [left, right] = edges(e);
    if (!near(left, want.left) || !near(right, want.right)) out.push(`edges ${Math.round(left)}..${Math.round(right)}, not ${Math.round(want.left)}..${Math.round(want.right)}: ${e.className || e.tagName}`);
  }
  for (const board of all(".board")) {
    const bars = all("[data-steps-of-scale], [data-track]", board).map(R);
    if (bars.some((b) => !near(b.left, bars[0].left) || !near(b.width, bars[0].width))) out.push("bars of one chart differ in start or length");
    if (board.closest('[data-chart="rent"], [data-chart="buy"], [data-chart="inflation"]')) {
      const lines = all("[data-was-line]", board).map((e) => R(e).left);
      if (lines.length && Math.max(...lines) - Math.min(...lines) > 1) out.push(`2019 marks spread over ${(Math.max(...lines) - Math.min(...lines)).toFixed(1)}px`);
    }
  }
  return out;
}

/** The tab strip, shared row columns and 66ch running-text measure. */
function frame() {
  const out: string[] = [];
  const shown = (e: Element) => e.checkVisibility({ visibilityProperty: true }) && !e.closest(".sr-only");
  const R = (e: Element) => e.getBoundingClientRect();
  const say = (e: Element) => (e.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40);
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
  for (const board of [...document.querySelectorAll<HTMLElement>("[data-panel][data-active] [data-board]")].filter(shown)) {
    if (R(board.firstElementChild!).width < 824) continue;
    const rows = [...board.querySelectorAll<HTMLElement>(".row.cols")].filter(shown).map((row) => ({ row, tracks: getComputedStyle(row).gridTemplateColumns.split(" ").map(parseFloat) }));
    const name = parseFloat(getComputedStyle(document.documentElement).fontSize);
    for (const { row, tracks } of rows) {
      if (tracks.length !== 3) out.push(`${tracks.length} columns, not 3: ${say(row)}`);
      else if (Math.abs(tracks[2] - 11.25 * name) > 1) out.push(`figure column ${tracks[2]}px, not ${11.25 * name}px: ${say(row)}`);
      else if (tracks.some((t, i) => Math.abs(t - rows[0].tracks[i]) > 0.5)) out.push(`columns differ: ${say(row)}`);
    }
  }
  const ink = document.createElement("canvas").getContext("2d")!;
  for (const e of [...document.querySelectorAll<HTMLElement>("p, li, dd")].filter(shown)) {
    if (e.matches("[data-bar-key], .answer") || (e.textContent ?? "").trim().length < 66) continue;
    const s = getComputedStyle(e);
    ink.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    const most = 66 * ink.measureText("0").width;
    const lines = new Map<number, [number, number]>();
    const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let node = walk.nextNode(); node; node = walk.nextNode()) {
      if (!node.textContent!.trim() || !shown(node.parentElement!)) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) {
        if (r.width <= 0) continue;
        const key = [...lines.keys()].find((top) => Math.abs(top - r.top) < 8) ?? r.top;
        const [left, right] = lines.get(key) ?? [Math.max(r.left, R(e).left), r.right];
        lines.set(key, [Math.min(left, Math.max(r.left, R(e).left)), Math.max(right, r.right)]);
      }
    }
    const longest = Math.max(0, ...[...lines.values()].map(([left, right]) => right - left));
    if (longest > most + 1) out.push(`line ${Math.round(longest)}px, over 66ch (${Math.round(most)}px): ${say(e)}`);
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

/** Verifies GBR Aged 16-24 row does not collapse into a cramped narrow pillar beside its badge. */
async function checkPillar(page: Page, width: number, label: string) {
  await pickCountry(page, "GBR");
  const row15 = page.locator('[data-panel="your-country"] [data-measure-row="jobless_per_1000"]');
  await expect(row15).toBeVisible();
  const pillar = await row15.evaluate((el) => {
    const name = el.querySelector<HTMLElement>(".name")!;
    const holder = el.querySelector<HTMLElement>(".row-name")!;
    const badge = el.querySelector<HTMLElement>(".badge")!;
    const nr = name.getBoundingClientRect();
    const hr = holder.getBoundingClientRect();
    return {
      shape: el.getAttribute("data-shape"),
      nameRight: nr.right,
      nameHeight: nr.height,
      lineHeight: parseFloat(getComputedStyle(name).lineHeight),
      holderWidth: hr.width,
      badgeLeft: badge.getBoundingClientRect().left,
      rowWidth: el.getBoundingClientRect().width,
    };
  });
  expect(pillar.nameHeight, `${label} Aged 16-24 lines`).toBeLessThanOrEqual(pillar.lineHeight * 1.8);
  expect(pillar.holderWidth, `${label} Aged 16-24 holder width`).toBeGreaterThanOrEqual(Math.min(140, pillar.rowWidth * 0.44));
  if (width < 824) {
    expect(["stack", "inline"], `${label} shape`).toContain(pillar.shape);
    if (pillar.shape === "inline") expect(pillar.nameRight, `${label} inline clearance`).toBeLessThanOrEqual(pillar.badgeLeft - 8);
    else expect(Math.abs(pillar.holderWidth - pillar.rowWidth), `${label} stack spans full width`).toBeLessThanOrEqual(1);
  }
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

async function aligned(page: Page, where: string) {
  await expect.poll(() => page.evaluate(() => {
    const off = (a: Element, b: Element) => {
      const [p, q] = [a.getBoundingClientRect(), b.getBoundingClientRect()];
      return Math.max(Math.abs(p.left - q.left), Math.abs(p.right - q.right), Math.abs(p.bottom - q.bottom));
    };
    const line = off(document.querySelector("[data-tab-ink]")!, document.querySelector('[data-page-tabs] [role="tab"][data-active]')!);
    const thumbs = [...document.querySelectorAll("[data-thumb]")].filter((t) => t.checkVisibility())
      .map((t) => off(t, t.parentElement!.querySelector('[aria-pressed="true"],[aria-current="page"]')!));
    return Math.max(line, ...thumbs);
  }), { message: where }).toBeLessThanOrEqual(1);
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

async function sweepLangAt(page: Page, prefix: string, width: number, { checkHeadline = false, checkHindi = false, checkDesktop = false, checkPillarAndPrice = false } = {}) {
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
      note(where, await page.evaluate(grid));
      const allFaults = await page.evaluate(faults);
      note(where, tab === "can-i-buy" && prefix === "" ? allFaults : allFaults.filter((f) => !SIGN.test(f)));
      note(where, await collisions(panel));
      if (width < 640) note(where, await dock(page));
      if (checkHeadline && tab === tabs[0]) note(where, await headlineAboveCard(page));
      if (checkHindi) note(where, await page.evaluate(hindiFaults));
      if (checkDesktop) {
        note(where, await page.evaluate(intoBars));
        if (prefix === "" && tab === "pay") await checkTab(page, tab, 450);
        if (prefix === "" && tab === "job-hunting") await checkTab(page, tab, 355);
      }
      if (width < 640) {
        const small = await panel.evaluate(() => [...document.querySelectorAll<HTMLElement>("button,select,summary,input,nav a,[data-next]")].filter((e) => e.checkVisibility({ visibilityProperty: true }) && Math.round(e.getBoundingClientRect().height) < 48).map((e) => e.textContent?.trim().slice(0, 25) || e.tagName));
        if (small.length) note(where, small.map((s) => `tap target <48px: ${s}`));
      }
      if (checkPillarAndPrice && path === "/" && tab === "your-country") {
        await checkPillar(page, width, where);
        await pickCountry(page, "DEU");
      }
      if (checkPillarAndPrice && tab === "buying") {
        await panel.locator('[data-lg-option="price"]').filter({ visible: true }).click();
        note(`${where} price`, await page.evaluate(frame));
        note(`${where} price`, await page.evaluate(grid));
        note(`${where} price`, await collisions(panel));
        if (width < 640) note(`${where} price`, await dock(page));
      }
    }
    if (prefix === "" && path === "/getting-paid/") {
      await page.evaluate(() => document.querySelectorAll("details[data-details], details[data-details] details").forEach((d) => d.setAttribute("open", "")));
      note(`${path} method open`, await page.evaluate(frame));
    }
  }
  await open(page, `${prefix}/credits/`);
  note(`${prefix}/credits/`, await page.evaluate(frame));
  if (checkHindi) note(`${prefix}/credits/`, await page.evaluate(hindiFaults));
  expect([...found].map(([fault, where]) => `${fault}  [${where}]`)).toEqual([]);
}

test("en at 390 phone: grid, tabs, overflow, dock clearance, headline above card, and currency sign alignment", { tag: "@phone" }, async ({ page }) => {
  test.setTimeout(90_000);
  await sweepLangAt(page, "", 390, { checkHeadline: true, checkPillarAndPrice: true });
});

test("de at 390 phone: grid, tabs, overflow and dock clearance", { tag: "@phone" }, async ({ page }) => {
  test.setTimeout(90_000);
  await sweepLangAt(page, "/de", 390);
});

test("hi at 390 phone: Devanagari font loads cleanly without clipped marks", { tag: "@phone" }, async ({ page }) => {
  test.setTimeout(90_000);
  await sweepLangAt(page, "/hi", 390, { checkHindi: true });
});

test("narrow phone 320: tabs fit, Flip Card text and chart labels fit, and Can I buy? has no sideways scroll", { tag: "@phone" }, async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 320, height: 568 });
  for (const [code, prefix, isos] of [
    ["en", "", ["DEU", "GBR", "FRA", "IND"]],
    ["de", "/de", ["DEU", "GBR"]],
    ["hi", "/hi", ["DEU", "IND"]],
  ] as const) {
    await open(page, `${prefix}/`);
    await page.evaluate(() => document.fonts.ready);
    const tabsCut = await page.locator("[data-page-tabs]").evaluate((list) => {
      const box = list.getBoundingClientRect();
      return [...list.querySelectorAll<HTMLElement>("[role=tab]")].filter((t) => t.scrollWidth > t.clientWidth || t.getBoundingClientRect().left < box.left - 0.5 || t.getBoundingClientRect().right > box.right + 0.5).map((t) => t.textContent);
    });
    expect(tabsCut, `${code} tabs at 320`).toEqual([]);
    expect(await flipCardTextFaults(page, [...isos], `${code}@320`), `${code} flip card`).toEqual([]);
    await open(page, `${prefix}/getting-paid/#can-i-buy`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${code} can-i-buy`).toBeLessThanOrEqual(1);
  }
});

test("fluid phone widths (360, 375, 412): zero cramped pillars, zero clipping, and bottom-dock clearance", { tag: "@phone" }, async ({ page }) => {
  test.setTimeout(90_000);
  for (const vp of [{ width: 360, height: 800 }, { width: 375, height: 667 }, { width: 412, height: 915 }]) {
    await page.setViewportSize(vp);
    const label = `${vp.width}x${vp.height}`;

    await open(page, "/");
    for (const tabId of ["job-hunting", "your-country"] as const) {
      await page.locator(`#tab-${tabId}`).click();
      const panel = page.locator(`[data-panel="${tabId}"]`);
      await expect(panel).toBeVisible();
      if (tabId === "your-country") await checkPillar(page, vp.width, label);
      const where = `${tabId} @${label}`;
      expect(await page.evaluate(frame), where).toEqual([]);
      expect(await page.evaluate(grid), where).toEqual([]);
      expect(await collisions(panel), where).toEqual([]);
      expect(await dock(page), where).toEqual([]);
    }

    await open(page, "/getting-paid/");
    for (const [tabId, switchPrice] of [["pay", false], ["buying", true], ["can-i-buy", false]] as const) {
      await page.locator(`#tab-${tabId}`).click();
      const panel = page.locator(`[data-panel="${tabId}"]`);
      await expect(panel).toBeVisible();
      if (switchPrice) await panel.locator('[data-lg-option="price"]').filter({ visible: true }).click();
      const where = `${tabId} @${label}`;
      expect(await page.evaluate(frame), where).toEqual([]);
      expect(await page.evaluate(grid), where).toEqual([]);
      expect(await collisions(panel), where).toEqual([]);
      expect(await dock(page), where).toEqual([]);
    }
  }
});

test("iPad 768, 1024 and 507: all 9 tabs fit, bars >=240px, taps >=48px, pills aligned, and drawer widths match", { tag: "@tablet" }, async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 768, height: 1024 });
  for (const [path, tabs] of PAGES) {
    await open(page, path);
    for (const id of tabs) {
      await page.locator(`#tab-${id}`).tap();
      const panel = page.locator(`[data-panel="${id}"]`);
      await expect(panel).toBeVisible();
      const check = async (label: string) => {
        const m = await tabletLayout(panel);
        expect(m.sideways, label).toBeLessThanOrEqual(1);
        expect(m.narrow, label).toEqual([]);
        expect(m.small, label).toEqual([]);
        expect(m.zooms, label).toBe(0);
        expect(await collisions(panel), label).toEqual([]);
        await aligned(page, label);
      };
      await check(`${id}`);
      const tallest = await page.evaluate(() => Math.max(0, ...[...document.querySelectorAll("[role=listitem][data-row]")].map((r) => r.getBoundingClientRect().height)));
      expect(tallest, `${id} tallest row`).toBeLessThan(188);
      if (path === "/" && id === "your-country") {
        await checkPillar(page, 768, "768x1024");
        await pickCountry(page, "DEU");
      }
      if (id === "inflation") {
        await panel.getByRole("radio", { name: "What it counts" }).filter({ visible: true }).tap();
        await check("inflation counts");
      }
      if (id === "buying") {
        await panel.locator('[data-lg-option="price"]').filter({ visible: true }).tap();
        await check("buying price");
      }
      if (id === "can-i-buy") {
        await panel.getByRole("button", { name: "Over time" }).tap();
        await panel.locator("[data-more] > summary").tap();
        await check("can-i-buy over time + more");
      }
    }
  }
  await page.locator('[data-panel="your-country"]').getByRole("button", { name: /^Details: / }).tap();
  expect(Math.round((await page.locator("[data-drawer]").boundingBox())!.width)).toBe(520);
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).tap();

  await page.setViewportSize({ width: 1024, height: 768 });
  await open(page, "/getting-paid/#pay");
  expect(await page.evaluate(frame)).toEqual([]);

  await page.setViewportSize({ width: 507, height: 1024 });
  await open(page, "/getting-paid/#your-country");
  await page.locator('[data-panel="your-country"]').getByRole("button", { name: /^Details: / }).tap();
  expect(Math.round((await page.locator("[data-drawer]").boundingBox())!.width)).toBe(507);
});

test("iPad orientation changes keep tab, typed Savings, view and pill alignment", { tag: "@tablet" }, async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  await open(page, "/getting-paid/");
  await page.getByRole("tab", { name: "Can I buy?" }).tap();
  const panel = page.locator('[data-panel="can-i-buy"]');
  await panel.getByLabel(/^Savings/).tap();
  await page.keyboard.type("55000");
  await panel.getByRole("button", { name: "Over time" }).tap();
  for (const [width, height] of [[1180, 820], [507, 1024], [768, 1024]] as const) {
    await page.setViewportSize({ width, height });
    await expect(panel).toBeVisible();
    await expect(panel.getByLabel(/^Savings/)).toHaveValue("55,000");
    await expect(panel.getByRole("button", { name: "Over time" })).toHaveAttribute("aria-pressed", "true");
    await aligned(page, `${width}x${height}`);
  }
});

test("desktop 1280: en, de and hi keep one grid, shared bar columns, >=56px rows and clean Flip Card text", async ({ page }) => {
  test.setTimeout(120_000);
  await sweepLangAt(page, "", 1280, { checkDesktop: true, checkPillarAndPrice: true });
  await sweepLangAt(page, "/de", 1280, { checkDesktop: true });
  await sweepLangAt(page, "/hi", 1280, { checkDesktop: true });
});

test("extreme amounts stay inside cards at 320 and 1280 on My pay and Can I buy?", async ({ page }) => {
  test.setTimeout(90_000);
  for (const width of [320, 1280]) {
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
        await expect(mine.locator("[data-steps-of-scale] > span").filter({ hasText: /^0%$/ }), where).toHaveCount(1);
      }
    }

    await open(page, "/getting-paid/#can-i-buy");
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
