/** Core cross-page user journeys: chapter order, aliases, Next chain, persistence, and My pay typing. */
import { expect, test } from "@playwright/test";

import { EN } from "../en";
import { loadHome, loadStep } from "../../src/lib/data";
import { choose, hit, typeIn } from "./hands";
import { open, pickCountry } from "./layout";

const paid = loadStep("getting-paid");
const home = loadHome();

test("chapter order, old addresses, chapter bar, Next handoffs and chart grammar", async ({ page }) => {
  await open(page, "/getting-paid/");
  const tabIds = () => page.locator("[data-page-tabs] [role=tab]").evaluateAll((all) => all.map((e) => e.id.slice(4)));
  expect(await tabIds()).toEqual(["pay", "prices", "rent", "move"]);
  await open(page, "/own-a-home/");
  expect(await tabIds()).toEqual(["home-price", "can-i-afford"]);
  await expect(page.locator('nav[data-top] a[data-act="home"]')).toHaveAttribute("aria-current", "page");

  // Addresses from before each chapter had its own page still open the right page and tab.
  for (const [old, path, tab] of [["your-country", "/getting-paid/", "pay"], ["my-pay", "/getting-paid/", "pay"], ["inflation", "/getting-paid/", "prices"], ["buying", "/own-a-home/", "home-price"], ["can-i-buy", "/own-a-home/", "can-i-afford"]]) {
    await open(page, `/getting-paid/#${old}`);
    await expect(page).toHaveURL(new RegExp(`${path}#${tab}$`));
    await expect(page.locator(`[data-panel="${tab}"]`)).toBeVisible();
    await expect(page.locator("nav[data-top] a[aria-current]")).toHaveCount(1);
  }
  await open(page, "/getting-paid/#my-pay");
  await expect(page.locator('[data-panel="pay"] [data-pay-step]')).toBeVisible();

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

  await open(page, "/getting-paid/#rent");
  await hit(page.locator('[data-panel="rent"] [data-next]'));
  await expect(page.locator('[data-panel="move"]')).toBeVisible();
  const handoff = page.locator('[data-panel="move"] [data-next]');
  await expect(handoff).toHaveAttribute("data-handoff", "home");
  await hit(handoff);
  await expect(page).toHaveURL(/\/own-a-home\//);
  const buying = page.locator('[data-panel="home-price"]');
  await expect(buying).toBeVisible();
  await expect(buying.locator("[data-bar-key]").first()).toContainText(EN.t.legend.barIsLatest);
  await hit(buying.locator("[data-next]"));
  await expect(page.locator('[data-panel="can-i-afford"] [data-next]')).toHaveAttribute("data-handoff", "job");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("the site footer opens each chapter at its top, from the same page too", async ({ page }) => {
  await open(page, "/getting-paid/");
  for (const [act, path, tab] of [["pay", "/getting-paid/", "pay"], ["home", "/own-a-home/", "home-price"], ["home", "/own-a-home/", "home-price"], ["pay", "/getting-paid/", "pay"]]) {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await hit(page.locator(`footer a[href$="${path}"]`));
    await expect(page).toHaveURL(new RegExp(`${path}$`));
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

test("typing your own pay under Pay clears example/provisional, prompts on compare year, India Pay pill is unique, and method folds open", async ({ page }) => {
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
  await open(page, "/own-a-home/");
  await hit(page.getByText("Full method and all sources"));
  await hit(page.getByText("Bank rules and buying costs behind"));
  await expect(page.locator("[data-home-rule]")).toHaveCount(home.countries.length);
});
