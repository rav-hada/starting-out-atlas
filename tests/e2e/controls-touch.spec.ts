/**
 * Core controls, sliders, the Pay & living Flip Card, early hydration taps, and keyboard tab navigation.
 * tests/e2e/hands.ts says what each input can prove.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { pageLang } from "../../src/i18n/server";
import { along, changes, hit, pointer, press, settle, slide, still, touching } from "./hands";
import { front, plot, seen, turnToBack } from "./flip";
import { open } from "./layout";

test.use({ reducedMotion: "no-preference" });

const words = pageLang("en").t;
const panel = (page: Page, id: string) => page.locator(`[data-panel="${id}"]`);
const card = (page: Page) => front(page, "pay");

async function thumb(slider: Locator, share?: number): Promise<number> {
  const width = (await slider.boundingBox())!.width;
  const at = share ?? (await slider.evaluate((e: HTMLInputElement) => (Number(e.value) - Number(e.min)) / (Number(e.max) - Number(e.min))));
  return (11 + at * (width - 22)) / width;
}

async function offKnob(slider: Locator) {
  const knob = await thumb(slider);
  const width = (await slider.boundingBox())!.width;
  const start = await thumb(slider, knob < 0.5 ? 0.62 : 0.32);
  expect(Math.abs(start - knob) * width, "starts clear of the knob").toBeGreaterThan(30);
  return { start, stops: [await thumb(slider, 0.9), await thumb(slider, 0.08), await thumb(slider, 0.5)] };
}

test("representative Can I buy? slider responds to on-knob drag, off-knob drag, and track tap without shifting max", { tag: ["@touch", "@cdp"] }, async ({ page }) => {
  await open(page, "/getting-paid/#can-i-buy");
  const p = panel(page, "can-i-buy");
  const slider = p.getByRole("slider", { name: "Adjust home price", exact: true });
  const box = p.locator("#buy-price");
  const screen = async () => (await box.inputValue()) || (await box.getAttribute("placeholder"))!;
  const max = await slider.getAttribute("max");

  await expect(slider).toBeVisible();
  await slider.evaluate((e) => e.scrollIntoView({ block: "center" }));

  for (const where of ["on the knob", "off the knob"] as const) {
    const off = await offKnob(slider);
    const from = where === "on the knob" ? await thumb(slider) : off.start;
    const seen: string[] = [await screen()];
    const values: string[] = [];
    await slide(page, slider, from, off.stops, async () => {
      await expect.poll(screen, { message: `${where}: changes while sliding` }).not.toBe(seen.at(-1));
      seen.push(await screen());
      values.push(await slider.inputValue());
    }, { native: where === "on the knob" });
    expect(new Set(seen.slice(1)).size, where).toBe(3);
    await settle(page);
    await expect(slider).toHaveValue(values.at(-1)!);
    expect(await slider.getAttribute("max"), where).toBe(max);
  }

  // Dragging to the track end leaves max unchanged.
  await slide(page, slider, await thumb(slider), [1], async () => {}, { native: true });
  expect(await slider.getAttribute("max")).toBe(max);
  expect(await slider.inputValue()).toBe(max);

  // Track tap moves the knob close to where the finger landed.
  await still(slider);
  const { start } = await offKnob(slider);
  const before = await screen();
  await press(page, await along(slider, start));
  await expect.poll(screen, { message: "a tap moves it" }).not.toBe(before);
  const [min, limit, value] = await slider.evaluate((e: HTMLInputElement) => [Number(e.min), Number(e.max), Number(e.value)]);
  expect(Math.abs((await thumb(slider, (value - min) / (limit - min))) - start), "lands where tapped").toBeLessThan(0.05);
});

test("Can I buy? Over time chart scrubs, syncs with slider, and vertical swipes scroll the page", { tag: "@cdp-only" }, async ({ page }) => {
  await open(page, "/getting-paid/#can-i-buy");
  const p = panel(page, "can-i-buy");
  await hit(p.getByRole("button", { name: "Over time", exact: true }));
  const chart = p.locator("[data-own-chart]");
  const readout = p.locator("[data-own-readout]");
  const year = p.getByRole("slider", { name: "Years after buying" });
  const price = p.getByRole("slider", { name: "Adjust home price", exact: true });
  await expect(chart).toBeVisible();

  const stops = [0.25, 0.75];
  const seen: string[] = [];
  await slide(page, chart, 0.05, stops, async (i) => {
    const span = Number(await year.getAttribute("max"));
    await expect(year).toHaveValue(String(Math.round(stops[i] * span)));
    seen.push(await readout.innerText());
  });
  expect(new Set(seen).size).toBe(2);
  await settle(page);
  await expect(readout).toHaveText(seen.at(-1)!);

  // Real CDP vertical swipes over both controls scroll the page and leave their values intact.
  for (const [label, target, read] of [
    ["over-time chart", chart, () => readout.innerText()],
    ["home price slider", price, () => price.inputValue()],
  ] as const) {
    expect(await target.evaluate((e) => getComputedStyle(e).touchAction), label).toBe("pan-y");
    await target.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await settle(page);
    const before = await read();
    const by = await page.evaluate(() => (scrollY + innerHeight < document.documentElement.scrollHeight - 200 ? -160 : 160));
    const top = await page.evaluate(() => scrollY);
    const start = await along(target, label === "home price slider" ? (await offKnob(price)).start : 0.5);
    const hand = await pointer(page);
    await hand.down(start);
    for (let i = 1; i <= 10; i++) await hand.move({ x: start.x, y: start.y + (by * i) / 10 });
    await hand.up();
    await expect.poll(async () => Math.abs((await page.evaluate(() => scrollY)) - top), { message: `${label} scrolls page` }).toBeGreaterThan(20);
    await settle(page);
    expect(await read(), label).toBe(before);
  }
});

test("Pay & living Flip Card on /getting-paid/ follows a slide, tap-picks and clears, and survives a scroll", { tag: ["@touch", "@cdp"] }, async ({ page }) => {
  await open(page, "/getting-paid/#pay");
  await turnToBack(page, "pay");
  expect(await plot(page, "pay").evaluate((e) => getComputedStyle(e).touchAction)).toBe("pan-y");
  const rest = await seen(page, "pay");
  expect(rest.value).toMatch(/\d/);
  const stops = [0.1, 0.5, 0.95];
  const periods: string[] = [];
  await slide(page, plot(page, "pay"), 0.02, stops, async (i) => {
    await expect.poll(async () => (await seen(page, "pay")).period, { message: `stop ${stops[i]}` }).not.toBe(periods.at(-1) ?? "");
    const now = await seen(page, "pay");
    expect(now.value).toMatch(/\d/);
    periods.push(now.period);
  });
  expect(new Set(periods).size).toBe(stops.length);

  // A tap picks a year, a vertical swipe scrolls the page and keeps it, and a tap elsewhere lets it go.
  await settle(page);
  await press(page, await along(plot(page, "pay"), 0.42));
  await settle(page);
  const picked = await seen(page, "pay");
  expect(picked.marker).toBe(1);
  if (!touching() || page.context().browser()!.browserType().name() === "chromium") {
    await plot(page, "pay").evaluate((e) => e.scrollIntoView({ block: "center" }));
    await settle(page);
    const start = await along(plot(page, "pay"), 0.9);
    const top = await page.evaluate(() => scrollY);
    const hand = await pointer(page);
    await hand.down(start);
    for (let i = 1; i <= 10; i++) await hand.move({ x: start.x, y: start.y - 16 * i });
    await hand.up();
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(top + 20);
    await settle(page);
    expect(await seen(page, "pay")).toEqual(picked);
  }
  await press(page, await along(panel(page, "pay").locator("[data-fact-text]").first(), 0.5));
  await expect.poll(() => seen(page, "pay")).toEqual(rest);
});

test("early taps before JS hydration replay once for tabs and the Flip button", { tag: "@phone" }, async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { made: number };
    w.made = 0;
    addEventListener("click", (e) => { if (!e.isTrusted && (e.target as Element).closest("button")) w.made++; }, true);
  });
  await page.route("**/*.js", async (route) => {
    await new Promise((done) => setTimeout(done, process.env.CI ? 3_000 : 700)); // a slow runner needs longer to tap first
    await route.continue();
  });
  const made = () => page.evaluate(() => (window as unknown as { made: number }).made);

  await page.goto("/getting-paid/", { waitUntil: "commit" });
  await expect(page.locator("[data-page-tabs] [role=tab]").first()).toBeVisible();
  await hit(page.locator("#tab-renting"));
  await expect(page.locator("astro-island[ssr]")).toHaveCount(1);
  await expect(page.locator("html[data-ready]")).toHaveCount(1, { timeout: 20_000 });
  await settle(page);
  await expect(page.locator("#tab-renting")).toHaveAttribute("aria-selected", "true");
  await expect(panel(page, "renting")).toBeVisible();
  expect(await made()).toBe(1);

  await page.goto("/", { waitUntil: "commit" });
  await expect(page.locator("[data-flip-front] [data-flip-to-back]").first()).toBeVisible();
  await hit(page.locator('[data-panel="job-hunting"] [data-flip-front] [data-flip-to-back]'));
  await expect(page.locator("astro-island[ssr]")).toHaveCount(1);
  await expect(page.locator("html[data-ready]")).toHaveCount(1, { timeout: 20_000 });
  await settle(page);
  await expect(page.locator('[data-panel="job-hunting"] [data-trend-svg]')).toBeVisible();
  expect(await made()).toBe(1);
});

test("tabs follow the keyboard: arrows, Home and End", async ({ page }) => {
  await open(page, "/getting-paid/#pay");
  await page.getByRole("tab", { name: "Pay", exact: true }).focus();
  for (const [key, name] of [["ArrowRight", "Inflation"], ["End", "Can I buy?"], ["ArrowRight", "Pay"], ["ArrowLeft", "Can I buy?"], ["Home", "Pay"]]) {
    await page.keyboard.press(key);
    const tab = page.getByRole("tab", { name, exact: true });
    await expect(tab).toBeFocused();
    await expect(tab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("tabpanel", { name, exact: true })).toBeVisible();
    await expect(page.getByRole("tab", { selected: true })).toHaveCount(1);
  }
});

test("tabs, drawer, method, country arrows and Share persist after settling", async ({ page }) => {
  await page.addInitScript(() => {
    delete (Navigator.prototype as Partial<Navigator>).share;
    delete (Navigator.prototype as Partial<Navigator>).canShare;
  });
  await open(page, "/getting-paid/");
  const onShow = async () => `${await page.locator('[data-page-tabs] [role=tab][aria-selected="true"]').getAttribute("id")} | ${await page.locator("[data-panel][data-active] :is([data-takeaway], .compare-title)").first().innerText()}`;
  await changes(page, onShow, () => hit(page.locator("#tab-renting")), "renting tab");
  await changes(page, onShow, () => hit(page.locator("#tab-pay")), "pay tab");

  const list = card(page).getByRole("combobox", { name: words.common.yourCountry });
  const readCountry = async () => `${await list.inputValue()} | ${await card(page).locator("[data-flip-hero], [data-no-figure]").first().innerText()}`;
  const first = await readCountry();
  await changes(page, readCountry, () => hit(card(page).locator("[data-country-next]")), "next country");
  await changes(page, readCountry, () => hit(card(page).locator("[data-country-prev]")), "previous country");
  expect(await readCountry()).toBe(first);

  // Details drawer opens, stays, closes by Close and by clicking backdrop.
  const details = panel(page, "pay").getByRole("button", { name: /^Details: / });
  await hit(details);
  const drawer = page.locator("[data-drawer]");
  await expect(drawer).toBeVisible();
  await settle(page);
  await expect(drawer).toBeVisible();
  await hit(drawer.getByRole("button", { name: words.common.close }));
  await expect(drawer).toHaveCount(0);
  await hit(details);
  await expect(drawer).toBeVisible();
  await settle(page);
  await press(page, { x: 20, y: 20 });
  await expect(drawer).toHaveCount(0);

  // Full method fold stays open.
  const fold = page.locator("[data-details]");
  await changes(page, async () => `${(await fold.getAttribute("open")) !== null}`, () => hit(fold.locator(":scope > summary")), "method");

  // Share on Can I buy downloads a PNG and keeps "Shared".
  await hit(page.locator("#tab-can-i-buy"));
  const share = page.locator("[data-share-buy]").filter({ visible: true });
  const saved = page.waitForEvent("download");
  await hit(share);
  expect((await saved).suggestedFilename()).toMatch(/\.png$/);
  await expect(share).toHaveText(words.passport.shared);
  await settle(page);
  await expect(share).toHaveText(words.passport.shared);
});
