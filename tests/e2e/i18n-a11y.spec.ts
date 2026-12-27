/** Language routing, state preservation across language switches, accessibility, reduced motion and no-JS fallback. */
import { expect, test, type Page } from "@playwright/test";

import { samePage, type LangCode } from "../../src/i18n/languages";
import { hit, typeIn } from "./hands";
import { open, pickCountry } from "./layout";

async function switchLang(page: Page, to: LangCode) {
  await hit(page.locator("[data-lang-menu] summary"));
  await hit(page.locator(`[data-lang-menu] a[lang="${to}"]`));
  await expect(page.locator("html")).toHaveAttribute("lang", to);
  await page.evaluate(() => document.fonts.ready);
  if (await page.locator("astro-island").count()) await expect(page.locator("html[data-ready]")).toHaveCount(1);
  expect(await page.evaluate(() => Object.keys(sessionStorage).filter((k) => k.startsWith("kept:")))).toEqual([]);
}

test("language switch round-trip keeps tab, country and typed pay, and menu works by keyboard", async ({ page }) => {
  await open(page, "/getting-paid/#your-country");
  await pickCountry(page, "USA", "en");
  const pay = () => page.locator('[data-chart="your-country"] input[inputmode="decimal"]');
  await typeIn(pay().first(), "2000");
  await typeIn(pay().nth(1), "2500");

  await switchLang(page, "de");
  expect(new URL(page.url()).pathname + new URL(page.url()).hash).toBe(samePage("/getting-paid/", "de") + "#your-country");
  await expect(pay().first()).toHaveValue("2000");
  await expect(pay().nth(1)).toHaveValue("2500");
  expect(await page.evaluate(() => [localStorage.getItem("your-country"), localStorage.getItem("site-language")])).toEqual(["USA", "de"]);

  await page.goBack();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(pay().first()).toHaveValue("2000");
  await expect(pay().nth(1)).toHaveValue("2500");

  // Keyboard navigation and choosing the current language only closes the menu.
  const menu = page.locator("[data-lang-menu]");
  const summary = menu.locator("summary");
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(menu).toHaveAttribute("open", "");
  await page.keyboard.press("ArrowDown");
  await expect(menu.locator("a").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).not.toHaveAttribute("open", "");
  await expect(summary).toBeFocused();

  await hit(summary);
  await hit(menu.locator('a[lang="en"]'));
  await expect(menu).not.toHaveAttribute("open", "");
  await expect(summary).toBeFocused();
  await expect(pay().first()).toHaveValue("2000");
  expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
});

test.describe("arriving with German locale", () => {
  test.use({ locale: "de-DE" });

  test("redirects first visit to device language, respects saved choice, and leaves explicit paths alone", async ({ page }) => {
    await page.goto("/getting-paid/#renting");
    await expect(page).toHaveURL(/\/de\/getting-paid\/#renting$/);

    await page.addInitScript(() => localStorage.setItem("site-language", "fr"));
    await page.goto("/");
    await expect(page).toHaveURL(/\/fr\/$/);

    await page.goto("/it/credits/");
    await expect(page.locator("html")).toHaveAttribute("lang", "it");
    expect(new URL(page.url()).pathname).toBe("/it/credits/");

    await page.goto("/404.html");
    expect(new URL(page.url()).pathname).toBe("/404.html");
  });
});

test("skip link, keyboard-only focus ring, Escape drawer focus return, and reduced-motion sanity", async ({ page, browserName }) => {
  await open(page, "/getting-paid/#renting");
  const target = page.locator('[data-panel="renting"]');
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).not.toBeInViewport();
  await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  const address = page.url();
  await page.keyboard.press("Enter");
  await expect(target).toBeFocused();
  expect(page.url()).toBe(address);

  // Focus ring shows for keyboard, not pointer click.
  await open(page, "/getting-paid/#can-i-buy");
  const box = page.locator('[data-chart="can-i-buy"]');
  const pay = box.getByLabel("Monthly pay before tax", { exact: true });
  const ring = () => pay.evaluate((e) => { const s = getComputedStyle(e); return s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0; });
  await hit(pay);
  expect(await ring(), "after click").toBe(false);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(pay).toBeFocused();
  expect(await ring(), "after Tab").toBe(true);

  // Reduced motion runs zero animations and Escape restores focus on Details drawer.
  await page.emulateMedia({ reducedMotion: "reduce" });
  const detailsBtn = box.getByRole("button", { name: /^Details: / });
  await hit(detailsBtn);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await expect(page.locator("[data-drawer]")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-drawer]")).toHaveCount(0);
  await expect(detailsBtn).toBeFocused();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("serves charts and working language links", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('[data-panel="job-hunting"]')).toBeVisible();
    await expect(page.locator('[data-panel="open-jobs"]')).toBeVisible();

    await page.goto("/getting-paid/");
    await hit(page.locator("[data-lang-menu] summary"));
    await hit(page.locator('[data-lang-menu] a[lang="de"]'));
    await expect(page).toHaveURL(/\/de\/getting-paid\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
  });
});
