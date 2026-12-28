/** Core cross-page user journeys: chapter order, aliases, Next chain, persistence, and My pay typing. */
import { expect, test } from "@playwright/test";

import { EN } from "../en";
import { loadHome, loadStep } from "../../src/lib/data";
import { choose, hit, typeIn } from "./hands";
import { open, pickCountry } from "./layout";

const paid = loadStep("getting-paid");
const home = loadHome();

test("chapter order, aliases, chapter bar, Next handoffs and chart grammar", async ({ page }) => {
  await open(page, "/getting-paid/");
  expect(await page.locator("[data-page-tabs] [role=tab]").evaluateAll((all) => all.map((e) => e.id.slice(4)))).toEqual([
    "pay", "inflation", "renting", "your-country", "buying", "can-i-buy",
  ]);
  await expect(page.locator("#tab-buying")).toHaveClass(/tab-act/);
  await expect(page.locator("[data-page-tabs] .tab-act")).toHaveCount(1);

  for (const hash of ["your-country", "my-pay"]) {
    await open(page, `/getting-paid/#${hash}`);
    await expect(page.locator('[data-panel="your-country"]')).toBeVisible();
    await expect(page.locator('nav[data-top] a[data-act="pay"]')).toHaveAttribute("aria-current", "page");
    await expect(page.locator("nav[data-top] a[aria-current]")).toHaveCount(1);
    await expect(page.locator('[data-panel="your-country"] [data-flip-card] [data-flip-hero]')).toContainText(/\d/);
  }

  await open(page, "/");
  const hunting = page.locator('[data-panel="job-hunting"]');
  await expect(hunting.locator("[data-was]").first()).toContainText(/ in 2019$/);
  await expect(hunting.locator("[data-bar-key]").first()).toContainText(EN.t.legend.barIsLatest);
  await hit(page.locator("#tab-your-country"));
  const jobsCountry = page.locator('[data-panel="your-country"]');
  await expect(jobsCountry.locator("[data-compare-header]").first()).toBeVisible();
  await expect(jobsCountry.locator("[data-bar-key]").first()).toContainText(EN.t.legend.barIsLatest);
  await expect(jobsCountry.locator("[data-was]").first()).toContainText(/ in 2019$/);
  await hit(jobsCountry.locator("[data-next]"));
  await expect(page).toHaveURL(/\/getting-paid\//);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

  await open(page, "/getting-paid/#renting");
  await hit(page.locator('[data-panel="renting"] [data-next]'));
  await expect(page.locator('[data-panel="your-country"]')).toBeVisible();
  const handoff = page.locator('[data-panel="your-country"] [data-next]');
  await expect(handoff).toHaveAttribute("data-handoff", "home");
  await hit(handoff);
  const buying = page.locator('[data-panel="buying"]');
  await expect(buying).toBeVisible();
  await expect(buying.locator("[data-bar-key]").first()).toContainText(EN.t.legend.barIsLatest);
  await hit(buying.locator("[data-next]"));
  await expect(page.locator('[data-panel="can-i-buy"] [data-next]')).toHaveAttribute("data-handoff", "job");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("the site footer opens each chapter at its top, from the same page too", async ({ page }) => {
  await open(page, "/getting-paid/");
  for (const [act, tab] of [["pay", "pay"], ["home", "buying"], ["pay", "pay"]]) {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await hit(page.locator(`footer a[href$="#${tab}"]`));
    await expect(page.locator(`[data-panel="${tab}"]`)).toBeVisible();
    await expect(page.locator(`nav[data-top] a[data-act="${act}"]`)).toHaveAttribute("aria-current", "page");
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  }
});

test("your country persists across pages and reload", async ({ page }) => {
  await open(page, "/");
  await pickCountry(page, "JPN");
  await open(page, "/getting-paid/");
  await expect(page.getByRole("combobox", { name: "Your country" })).toHaveValue("JPN");
  await open(page, "/");
  await page.reload();
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  await expect(page.getByRole("combobox", { name: "Your country" })).toHaveValue("JPN");
  await expect(page.locator('[data-chart="hunting"] [role=listitem][data-row]').first()).toHaveAttribute("data-row", "JPN");
});

test("My pay typing clears example/provisional, prompts on compare year, India Pay pill is unique, and method folds open", async ({ page }) => {
  await open(page, "/getting-paid/#your-country");
  const box = page.locator('[data-chart="your-country"]');
  await expect(box).toBeVisible();

  await pickCountry(page, "GBR");
  const then = box.locator('[data-field="then"] input');
  const now = box.locator('[data-field="now"] input');
  await typeIn(then, "2000");
  await typeIn(now, "2500");
  await expect(box.locator("[data-verdict]")).not.toContainText("Example: ");
  await expect(box.locator("[data-result-of]")).toHaveCount(0);
  // The Flip Card above still marks the published UK average; the typed answer below carries no mark.
  await expect(box.locator(".flip-compare-block [data-provisional]")).toHaveCount(0);

  await choose(box.getByLabel(/^Compare .*\swith/), "2022");
  await expect(box.locator("[data-verdict]")).toContainText("Type your pay in 2022 too");
  await choose(box.getByLabel(/^Compare .*\swith/), "2019");
  await typeIn(now, "");
  await typeIn(then, "");
  await expect(box.locator("[data-verdict]")).toContainText("Example: ");

  await hit(page.locator("#tab-pay"));
  await pickCountry(page, "IND");
  const payFront = page.locator('[data-panel="pay"] [data-flip-front]');
  await expect(payFront.locator("[data-flip-delta]")).toContainText("Two pay counts differ");
  await expect(payFront.locator("[data-flip-badges]")).not.toContainText("Two pay counts differ");
  expect(((await payFront.innerText()).match(/Two pay counts differ/g) ?? []).length).toBe(1);

  await expect(page.locator("[data-method-row]").first()).toBeHidden();
  await hit(page.getByText("Full method and all sources"));
  await hit(page.getByText("Full method, country by country"));
  await expect(page.locator("[data-method-row]")).toHaveCount(paid.countries.length);
  await hit(page.getByText("Bank rules and buying costs behind"));
  await expect(page.locator("[data-home-rule]")).toHaveCount(home.countries.length);
});
