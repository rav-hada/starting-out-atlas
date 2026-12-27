/**
 * The Country Flip Card of "Get a job", worked by hand: turned, slid along, lifted, left and come back to.
 * Every figure is held against the raw rows. tests/e2e/hands.ts says what each input can prove.
 */
import { expect, test } from "@playwright/test";

import { LANGUAGES, type LangCode } from "../../src/i18n/languages";
import { pageLang } from "../../src/i18n/server";
import { back, data, film, flipCard, front, moved, panelOf, pickOnCard, pill, place, plot, rawRate, seen, turnToBack, type JobTab } from "./flip";
import { along, changes, hit, pointer, press, settle, slide, still, synthetic, touching } from "./hands";
import { open } from "./layout";

test.use({ reducedMotion: "no-preference" });

const words = pageLang("en").t;
const FLIP_TABS: JobTab[] = ["job-hunting", "open-jobs", "your-country"];
const figures = (text: string) => (text.match(/\d[\d,.]*/g) ?? []).map((v) => Number(v.replace(/,/g, "").replace(/\.$/, "")));
const prefixOf = (code: LangCode) => LANGUAGES.find((l) => l.code === code)!.prefix;

test("the card turns to its trend and back, says the same figure on both sides, and only one side can be used", { tag: "@both" }, async ({ page }) => {
  await open(page, "/");
  for (const tab of FLIP_TABS) {
    if (tab !== "job-hunting") await hit(page.locator(`#tab-${tab}`));
    await expect(panelOf(page, tab)).toBeVisible();
    const before = await seen(page, tab);
    expect(before.hero, tab).toMatch(/\d/);
    expect(before.pill, tab).toMatch(/since 2019 · (Harder|Easier)|same/i);
    await turnToBack(page, tab);
    const turned = await seen(page, tab);
    expect(turned.value, tab).toBe(before.hero);
    expect(turned.hero, "the front is out of sight").toBe("");
    await expect(front(page, tab)).toHaveAttribute("inert", "");
    await expect(back(page, tab)).not.toHaveAttribute("inert", "");
    await hit(back(page, tab).locator("[data-flip-to-front]"));
    await expect.poll(() => seen(page, tab), { message: `${tab}: back to the summary` }).toEqual(before);
    await expect(back(page, tab)).toHaveAttribute("inert", "");
  }
});

test("the turn goes round the middle in one direction and stays put", { tag: "@phone" }, async ({ page }) => {
  // Linux WebKit on GitHub's runners shows only the first and last frame of the turn; macOS WebKit films it.
  test.skip(!!process.env.CI, "the turn is filmed on a Mac, not on the CI runner");
  await open(page, "/");
  await settle(page);
  const reel = await film(page, () => hit(front(page).locator("[data-flip-to-back]")));
  const turns = reel.map((f) => f.turn);
  expect(turns[0]).toBe(1);
  expect(turns.at(-1)).toBe(-1);
  expect(new Set(turns).size, "seen on its way").toBeGreaterThan(4);
  expect(turns.every((t, i) => !i || t <= turns[i - 1] + 0.01), `never backwards: ${turns.join(" ")}`).toBe(true);
  expect(Math.max(...reel.map((f) => f.height)) - Math.min(...reel.map((f) => f.height)), "the height stays").toBeLessThan(1);
  expect(Math.max(...reel.map((f) => f.top)) - Math.min(...reel.map((f) => f.top)), "the card stays put").toBeLessThan(1);

  // Mobile viewport height stability (URL bar collapse 390x664 -> 390x760): 0px card height or below-card offset jump.
  const measureCard = async () => page.evaluate(() => {
    const p = document.querySelector('[data-panel="job-hunting"]')!;
    const scene = p.querySelector(".flip-scene")!.getBoundingClientRect();
    const inner = p.querySelector(".flip-card-inner")!.getBoundingClientRect();
    const rail = p.querySelector(".report-rail")!.getBoundingClientRect();
    const compare = p.querySelector(".flip-compare-block")!.getBoundingClientRect();
    return {
      sceneH: Number(scene.height.toFixed(2)),
      innerH: Number(inner.height.toFixed(2)),
      railGap: Number((rail.top - scene.bottom).toFixed(2)),
      compareGap: Number((compare.top - scene.bottom).toFixed(2)),
    };
  });
  await page.setViewportSize({ width: 390, height: 664 });
  await settle(page);
  const at664 = await measureCard();
  await page.setViewportSize({ width: 390, height: 760 });
  await settle(page);
  const at760 = await measureCard();
  expect(at760.sceneH - at664.sceneH, "flip-scene height delta 390x664->390x760").toBe(0);
  expect(at760.innerH - at664.innerH, "flip-card-inner height delta 390x664->390x760").toBe(0);
  expect(at760.railGap - at664.railGap, "report-rail offset delta 390x664->390x760").toBe(0);
  expect(at760.compareGap - at664.compareGap, "flip-compare-block offset delta 390x664->390x760").toBe(0);
});

test("sliding along the line moves figure, period, change and sentence together", { tag: ["@both", "@cdp"] }, async ({ page }) => {
  await open(page, "/");
  for (const [idx, [iso, measure]] of ([["DEU", "jobless_per_1000"], ["IND", "neet_per_1000"]] as const).entries()) {
    if (idx > 0) {
      await hit(back(page).locator("[data-flip-to-front]"));
      await flipCard(page).locator(".flip-card-inner").evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished.catch(() => {}))));
      await pickOnCard(page, iso);
      await hit(pill(page, measure));
      await settle(page);
    }
    await turnToBack(page);
    const rest = await seen(page);
    const raw = rawRate(iso, measure);
    const start = await place(page);
    const width = (await plot(page).locator("[data-trend-svg]").boundingBox())!.width;
    const line = await back(page).locator("[data-trend-baseline]").evaluate(
      (e) => Number(e.getAttribute("x2")) / (e as unknown as SVGElement).ownerSVGElement!.viewBox.baseVal.width,
    );
    const at = (year: number) => (2 / width) * (1 - raw.share(year)) + line * raw.share(year);
    const check = (now: Awaited<ReturnType<typeof seen>>, year: number, when: string) => {
      const about = `${iso} ${measure} ${year}, ${when}: ${JSON.stringify(now)}`;
      expect(figures(now.value)[0], about).toBe(raw.at(year));
      expect(now.period, about).toContain(String(year));
      expect(now.fact, about).toContain(String(year));
      expect([...new Set(now.fact.match(/\b20\d\d\b/g))].map(Number).filter((y) => y !== year && y !== 2019), about).toEqual([]);
      expect(figures(now.fact), about).toContain(raw.at(year));
      const by = Math.round(Math.abs(raw.at(year) - raw.was) * 10) / 10;
      if (year !== 2019 && by) expect(now.delta, about).toContain(`${raw.at(year) > raw.was ? "↑" : "↓"} ${by}`);
      expect(now.line, `the line keeps its colour, ${about}`).toBe(rest.line);
      expect(now.marker, about).toBe(1);
    };
    const stops = [raw.last - 1, 2019, 2022];
    await slide(page, plot(page), at(raw.last), stops.map(at), async (i) => {
      await expect.poll(async () => (await seen(page)).period, { message: `${iso} ${stops[i]} under the finger` }).toContain(String(stops[i]));
      check(await seen(page), stops[i], "finger down");
      expect(moved(await place(page), start), `${iso} ${stops[i]}: nothing jumps`).toBeLessThan(0.5);
    });
    await settle(page);
    if (touching()) check(await seen(page), 2022, "finger lifted");
    else {
      await page.mouse.move(1, 1);
      await expect.poll(() => seen(page), { message: "leaving brings the newest figure back" }).toEqual(rest);
    }
  }
});

test("a tap picks a year, stays, clears on tap elsewhere or Details, and Details restores focus", { tag: "@touch" }, async ({ page }) => {
  await open(page, "/");
  await turnToBack(page);
  expect(await plot(page).evaluate((e) => getComputedStyle(e).touchAction)).toBe("pan-y");
  const rest = await seen(page);
  await press(page, await along(plot(page), 0.02));
  await settle(page);
  expect((await seen(page)).period).toBe("2019");
  await press(page, await along(plot(page), 0.42));
  await settle(page);
  const other = await seen(page);
  expect(other.period).not.toBe("2019");
  expect(other.marker).toBe(1);
  await press(page, await along(panelOf(page, "job-hunting").locator("[data-fact-text]").first(), 0.5));
  await expect.poll(() => seen(page)).toEqual(rest);

  // Tapping Details clears an active picked year, shows https source links, and closing restores focus.
  await press(page, await along(plot(page), 0.02));
  await expect.poll(async () => (await seen(page)).marker).toBe(1);
  const toggle = back(page).locator("[data-flip-details-toggle]");
  await hit(toggle);
  const box = panelOf(page, "job-hunting").locator("[data-details-panel]");
  await expect(box).toBeVisible();
  await expect.poll(async () => (await seen(page)).marker).toBe(0);
  const urls = await box.locator(".details-source-card").evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href));
  expect(urls.length).toBeGreaterThan(0);
  for (const url of urls) expect(url).toMatch(/^https:\/\//);
  await hit(box.locator("[data-details-close]"));
  await expect(box).toHaveCount(0);
  await expect(toggle).toBeFocused();
});

test("up and down over the line scrolls the page and picks nothing", { tag: "@cdp-only" }, async ({ page }) => {
  await open(page, "/");
  await turnToBack(page);
  expect(await plot(page).evaluate((e) => getComputedStyle(e).touchAction)).toBe("pan-y");
  await plot(page).evaluate((e) => e.scrollIntoView({ block: "center" }));
  await settle(page);
  const before = await seen(page);
  const start = await along(plot(page), 0.4);
  const top = await page.evaluate(() => scrollY);
  const hand = await pointer(page);
  await hand.down(start);
  for (let i = 1; i <= 10; i++) await hand.move({ x: start.x, y: start.y - 16 * i });
  await hand.up();
  await expect.poll(async () => (await page.evaluate(() => scrollY)) - top, { message: "the page scrolls" }).toBeGreaterThan(20);
  await settle(page);
  expect(await seen(page)).toEqual(before);
});

test("coming back to a tab shows the front or back as it was left, standing still", async ({ page }) => {
  await open(page, "/");
  await turnToBack(page);
  const backSeen = await seen(page);
  const checkReturn = async (want: 1 | -1, expected: Awaited<ReturnType<typeof seen>>, how: string, again: () => Promise<unknown>) => {
    const reel = (await film(page, again, 400)).filter((f) => f.panel === "job-hunting");
    expect(reel.length, how).toBeGreaterThan(5);
    expect([...new Set(reel.map((f) => f.turn))], `${how}: no re-flip`).toEqual([want]);
    expect(Math.max(...reel.map((f) => f.running)), `${how}: nothing runs`).toBe(0);
    expect(await seen(page), how).toEqual(expected);
  };

  await hit(page.locator("#tab-open-jobs"));
  await expect(panelOf(page, "open-jobs")).toBeVisible();
  await checkReturn(-1, backSeen, "back via tab", () => hit(page.locator("#tab-job-hunting")));
  await hit(page.locator("#tab-open-jobs"));
  await expect(panelOf(page, "open-jobs")).toBeVisible();
  await checkReturn(-1, backSeen, "back via browser Back", () => page.goBack());

  await hit(back(page).locator("[data-flip-to-front]"));
  await flipCard(page).locator(".flip-card-inner").evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished.catch(() => {}))));
  await still(front(page));
  const frontSeen = await seen(page);
  await hit(page.locator("#tab-open-jobs"));
  await expect(panelOf(page, "open-jobs")).toBeVisible();
  await checkReturn(1, frontSeen, "front via tab", () => hit(page.locator("#tab-job-hunting")));
});

test("tab, pill and country changes clear a picked year and open-jobs handles data, differing spans and gaps", { tag: "@phone" }, async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await open(page, "/");
  await turnToBack(page);
  const pick = async () => {
    await still(plot(page));
    await press(page, await along(plot(page), 0.02));
    await expect.poll(async () => (await seen(page)).period).toBe("2019");
    if (synthetic(page)) await page.mouse.move(1, 1);
  };
  await pick();
  await page.evaluate(() => { location.hash = "open-jobs"; });
  await expect(panelOf(page, "open-jobs")).toBeVisible();
  await page.evaluate(() => { location.hash = "job-hunting"; });
  await expect(panelOf(page, "job-hunting")).toBeVisible();
  expect((await seen(page)).marker, "another tab").toBe(0);
  await pick();
  await hit(pill(page, "jobless_per_1000_25_34"));
  await expect.poll(async () => (await seen(page)).marker, { message: "another age group" }).toBe(0);
  await pick();
  await panelOf(page, "job-hunting").locator("[data-country-select]").selectOption("JPN", { force: true }); // setup only: no press, on purpose
  await expect.poll(async () => (await seen(page)).marker, { message: "another country" }).toBe(0);

  // Representative open-jobs countries: two with differing trend spans plus one with no open-jobs figure.
  const openSeries = data.comparison.filter((s) => s.measure === "seekers_per_100_openings");
  const firstWith = openSeries[0]!;
  const diffSpan = openSeries.find((s) => s.points.filter((p) => p.year >= 2019).length !== firstWith.points.filter((p) => p.year >= 2019).length)!;
  const noData = data.countries.find((c) => !openSeries.some((s) => s.country === c.iso3))!.iso3;

  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/#open-jobs");
  await expect(panelOf(page, "open-jobs")).toBeVisible();
  const list = front(page, "open-jobs").locator("[data-country-select]");
  const spans = new Set<number>();
  for (const iso of [firstWith.country, diffSpan.country, noData]) {
    await pickOnCard(page, iso, "open-jobs");
    const turn = front(page, "open-jobs").locator("[data-flip-to-back]");
    if (iso !== noData) {
      await hit(turn);
      spans.add(Number(await plot(page, "open-jobs").getAttribute("aria-valuemax")));
      await press(page, await along(plot(page, "open-jobs"), 0.85));
      await expect.poll(async () => (await seen(page, "open-jobs")).marker, { message: `${iso}: picked` }).toBe(1);
      await hit(back(page, "open-jobs").locator("[data-flip-to-front]"));
    } else {
      await expect(turn).toHaveCount(0);
      expect((await seen(page, "open-jobs")).missing, `${iso}: says why there is no figure`).not.toBe("");
    }
    await hit(front(page, "open-jobs").locator("[data-country-next]"));
    await expect(list, `after ${iso}: ${errors.join("; ")}`).not.toHaveValue(iso);
    expect((await seen(page, "open-jobs")).marker, `nothing picked after ${iso}`).toBe(0);
  }
  expect(errors).toEqual([]);
  expect(spans.size, "countries differ in span").toBe(2);
});

test("the pills are the one choice, with no Show list under them, and move the sentence, card and rows", { tag: "@both" }, async ({ page }) => {
  await open(page, "/");
  const hunting = panelOf(page, "job-hunting");
  await expect(hunting.getByRole("combobox", { name: words.job.show }), "no second Show list below Report an error").toHaveCount(0);
  const all = async () => `${(await seen(page)).fact} | ${(await seen(page)).hero} | ${await hunting.locator("[data-row]").first().innerText()}`;
  await changes(page, all, () => hit(pill(page, "jobless_per_1000_25_34")), "jobless_per_1000_25_34");
  await expect(pill(page, "jobless_per_1000_25_34")).toHaveAttribute("aria-checked", "true");
  expect(figures((await seen(page)).hero)[0]).toBe(rawRate("DEU", "jobless_per_1000_25_34").at(rawRate("DEU", "jobless_per_1000_25_34").last));
  for (const id of ["neet_per_1000", "long_jobless_per_1000", "jobless_per_1000"]) {
    const before = await all();
    await hit(pill(page, id));
    await expect(pill(page, id)).toHaveAttribute("aria-checked", "true");
    await expect.poll(all, { message: id }).not.toBe(before);
    expect(figures((await seen(page)).hero)[0]).toBe(rawRate("DEU", id).at(rawRate("DEU", id).last));
  }
  expect(await panelOf(page, "open-jobs").locator("[data-lg-selector]").count(), "one choice needs no selector").toBe(0);
});

test("Jobs in your country toggles the age-16 survey pill for GBR and hides it for DEU", { tag: "@both" }, async ({ page }) => {
  await open(page, "/#your-country");
  const panel = panelOf(page, "your-country");
  await expect(panel.getByRole("combobox", { name: words.job.compareWith })).toHaveCount(0);

  await pickOnCard(page, "GBR", "your-country");
  const row15 = panel.locator('[data-measure-row="jobless_per_1000"]');
  const pillBtn = row15.locator("[data-fifteen-pill]");
  await expect(pillBtn, "GBR shows age-16 pill").toBeVisible();
  await expect(pillBtn).toHaveAttribute("aria-expanded", "false");
  await expect(row15.locator("[data-fifteen]")).toHaveCount(0);
  await expect(row15.locator("[data-was]").first()).toContainText(/\bwas .+ in 2019\b/i);
  await expect(row15.locator(".badge-delta")).not.toContainText("vs 2019");
  await expect(panel.locator("[data-compare-footnote]").first()).toContainText(words.job.fifteen);

  await hit(pillBtn);
  await expect(pillBtn).toHaveAttribute("aria-expanded", "true");
  await expect(row15.locator("[data-fifteen]")).toHaveText(words.job.fifteen);
  await hit(pillBtn);
  await expect(pillBtn).toHaveAttribute("aria-expanded", "false");
  await expect(row15.locator("[data-fifteen]")).toHaveCount(0);

  await pickOnCard(page, "DEU", "your-country");
  await expect(panel.locator("[data-fifteen-pill]")).toHaveCount(0);
});

test("a shared ticket downloads a PNG and says estimate for UK and China", async ({ page }) => {
  await page.addInitScript(() => {
    delete (Navigator.prototype as Partial<Navigator>).share;
    delete (Navigator.prototype as Partial<Navigator>).canShare;
    const w = window as unknown as { drawn: string[] };
    w.drawn = [];
    const draw = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (...a) {
      w.drawn.push(a[0]);
      return draw.apply(this, a);
    };
  });
  await open(page, "/");
  for (const iso of ["GBR", "CHN"] as const) {
    await page.evaluate(() => { (window as unknown as { drawn: string[] }).drawn = []; });
    await pickOnCard(page, iso);
    await expect(front(page).locator("[data-age-mark]")).toHaveText(words.job.estimated);
    const saved = page.waitForEvent("download");
    const share = front(page).locator("[data-share-ticket]");
    await hit(share);
    expect((await saved).suggestedFilename()).toMatch(/\.png$/);
    await expect(share).toHaveText(words.passport.shared);
    const drawn = await page.evaluate(() => (window as unknown as { drawn: string[] }).drawn.join(" "));
    expect(drawn, iso).toContain((await seen(page)).hero);
    expect(drawn, iso).toMatch(/estimate/i);
  }
});

test("reduced motion snaps the flip and tight non-English views do not jump while scrubbing", { tag: "@phone" }, async ({ page }) => {
  test.setTimeout(90_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/");
  await hit(front(page).locator("[data-flip-to-back]"));
  await expect(back(page).locator("[data-trend-svg]")).toBeVisible();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);

  const tight: { lang: LangCode; iso: string; measure: string; width: number }[] = [
    { lang: "de", iso: "GBR", measure: "long_jobless_per_1000", width: 390 },
    { lang: "hi", iso: "DEU", measure: "neet_per_1000", width: 320 },
  ];
  for (const { lang, iso, measure, width } of tight) {
    await page.setViewportSize({ width, height: 844 });
    await open(page, `${prefixOf(lang)}/`);
    await pickOnCard(page, iso, "job-hunting", lang);
    await hit(pill(page, measure));
    await settle(page);
    await turnToBack(page);
    const start = await place(page);
    const jumps: string[] = [];
    await slide(page, plot(page), 0.88, [0.85, 0.55, 0.25, 0.05], async () => {
      await page.waitForTimeout(30);
      const by = moved(await place(page), start);
      if (by >= 0.5) jumps.push(`${(await seen(page)).period}: ${by.toFixed(1)}px`);
    });
    expect(jumps, `${lang} ${iso} ${measure} at ${width}`).toEqual([]);
  }
});
