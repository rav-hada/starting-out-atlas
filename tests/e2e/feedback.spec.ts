/**
 * The feedback form, worked by hand: prefill from charts and missing-country table, validation, copy fallback,
 * mocked Turnstile send/refusal handling, compact narrow-phone layout, and Back handling.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { pageLang } from "../../src/i18n/server";
import { LEFT_OUT, NOTE_MAX } from "../../src/lib/feedback";
import { choose, hit, press, settle, still, typeIn } from "./hands";
import { open } from "./layout";

test.use({ reducedMotion: "no-preference" });

const en = pageLang("en");
const words = en.t.feedback;
const NOTE = "The figure looks too high.";

const report = (page: Page, tab: string) => page.locator(`[data-panel="${tab}"] [data-report]`).filter({ visible: true }).first();
const drawer = (page: Page) => page.locator("[data-drawer]");
const note = (page: Page) => page.locator("#feedback-note");
const link = (page: Page) => page.locator("#feedback-link");
const send = (page: Page) => drawer(page).locator('button[type="submit"]');
const result = (page: Page) => drawer(page).locator("[data-result]");

const filled = async (page: Page) => ({
  category: await page.locator("#feedback-category").inputValue(),
  country: await page.locator("#feedback-country").inputValue(),
  chart: await page.locator("#feedback-place").inputValue(),
});

async function openTab(page: Page, id: string) {
  await hit(page.locator(`#tab-${id}`));
  await expect(page.locator(`[data-panel="${id}"]`)).toBeVisible();
}

async function openForm(page: Page, button: Locator) {
  await hit(button);
  await expect(drawer(page)).toBeVisible();
  await still(drawer(page));
}

async function close(page: Page) {
  await hit(drawer(page).getByRole("button", { name: en.t.common.close }));
  await expect(drawer(page)).toHaveCount(0);
}

const robot = `
  window.robot = { log: [], options: null };
  let n = 0;
  window.turnstile = {
    render(box, o) { window.robot.options = o; window.robot.log.push("render"); box.textContent = "robot check"; box.style.minHeight = "65px"; window.robot.answer = () => o.callback("token-" + ++n); window.robot.answer(); return "w1"; },
    reset() { window.robot.log.push("reset"); window.robot.answer(); },
    remove() { window.robot.log.push("remove"); },
  };`;
const log = (page: Page) => page.evaluate(() => (window as unknown as { robot: { log: string[] } }).robot.log);
const robotOptions = (page: Page) => page.evaluate(() => {
  const o = (window as unknown as { robot: { options: Record<string, unknown> } }).robot.options;
  return [o.sitekey, o.action, o.language, o.theme, o.size];
});

type Reply = { status: number; json?: unknown };
async function connected(page: Page, replies: Reply[], wait = 0) {
  const sent: Record<string, string>[] = [];
  await page.route("https://challenges.cloudflare.com/**", (route) => route.fulfill({ contentType: "application/javascript", body: robot }));
  await page.route("**/api/feedback", async (route) => {
    sent.push(route.request().postDataJSON());
    const reply = replies.shift() ?? { status: 201, json: { ok: true } };
    if (wait) await new Promise((done) => setTimeout(done, wait));
    await route.fulfill({ status: reply.status, json: reply.json });
  });
  await page.locator("main").evaluate((e) => e.setAttribute("data-turnstile-key", "test-key"));
  return sent;
}

test("Report an error prefills chart, missing-country request, and cross-page place, and restores focus", async ({ page }) => {
  await open(page, "/");
  await choose(page.getByRole("combobox", { name: en.t.common.yourCountry }), "JPN");
  const jobButton = report(page, "job-hunting");
  await openForm(page, jobButton);
  expect(await filled(page)).toEqual({ category: "data_error", country: "JPN", chart: "job-hunting" });
  await expect(drawer(page).locator("[data-privacy] p")).toHaveText([
    "Anonymous note — please leave out names or contact details.",
    "No cookies stored · Spam check by Cloudflare.",
  ]);
  await page.keyboard.press("Escape");
  await expect(drawer(page)).toHaveCount(0);
  await expect(jobButton).toBeFocused();

  await hit(page.locator("[data-details] > summary"));
  await still(page.locator("[data-missing]"));
  await hit(page.locator("[data-missing] > summary"));
  await expect(page.locator("[data-missing-row]")).toHaveCount(LEFT_OUT.length);
  const missingButton = page.locator('[data-missing-row="DNK"] [data-report]');
  await openForm(page, missingButton);
  expect(await filled(page)).toEqual({ category: "country_request", country: "DNK", chart: "sources" });
  await page.keyboard.press("Escape");
  await expect(drawer(page)).toHaveCount(0);
  await expect(missingButton).toBeFocused();

  await open(page, "/getting-paid/#your-country");
  await openForm(page, report(page, "your-country"));
  await expect(page.locator("#feedback-place option:checked")).toHaveText(`${en.t.pages.pay}: ${en.t.paid.tabs.myPay}`);
  await close(page);
});

test("validation focuses bad fields, counts near NOTE_MAX, and no-key fallback copies offline", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (r) => { if (/\/api\/|cloudflare/.test(r.url())) asked.push(r.url()); });
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, "clipboard", { get: () => undefined });
    document.execCommand = () => true;
  });

  await open(page, "/");
  await page.locator("main").evaluate((e) => e.removeAttribute("data-turnstile-key"));
  await openForm(page, report(page, "job-hunting"));
  await typeIn(note(page), "too short");
  await typeIn(link(page), "http://example.org/table");
  await hit(send(page));
  await expect(note(page)).toBeFocused();
  await expect(note(page)).toHaveAccessibleDescription(words.tooShort("10"));
  await expect(link(page)).toHaveAccessibleDescription(words.badLink("300"));

  await note(page).fill("a".repeat(NOTE_MAX - 2)); // setup only: near maximum length
  await expect(page.locator("#feedback-left")).toHaveText(words.left("2", 2));

  await typeIn(note(page), NOTE);
  await typeIn(link(page), "");
  await hit(send(page));
  await expect(result(page)).toContainText(words.refused.not_connected);
  await hit(result(page).getByRole("button", { name: words.copy }));
  await expect(result(page).getByRole("button", { name: words.copied })).toBeVisible();
  await expect(note(page)).toHaveValue(NOTE);
  await settle(page);
  expect(asked).toEqual([]);
  expect(await page.evaluate(() => document.cookie)).toBe("");
});

test("mocked Turnstile handles refusal without losing note and posts once on double press", async ({ page }) => {
  await open(page, "/");
  const sent = await connected(page, [{ status: 502, json: { ok: false, reason: "failed" } }], 250);
  await openForm(page, report(page, "job-hunting"));
  await expect.poll(() => log(page)).toEqual(["render"]);
  expect(await robotOptions(page)).toEqual(["test-key", "feedback", "en", "light", "flexible"]);

  await typeIn(note(page), NOTE);
  await typeIn(link(page), "https://example.org/table");
  await hit(send(page));
  await expect(result(page)).toContainText(words.refused.failed);
  await expect(note(page)).toHaveValue(NOTE);
  await expect(link(page)).toHaveValue("https://example.org/table");
  expect(await log(page)).toEqual(["render", "reset"]);

  await send(page).evaluate((e) => e.scrollIntoView({ block: "center" }));
  await still(send(page));
  const box = (await send(page).boundingBox())!;
  const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await press(page, at);
  await press(page, at);
  await expect(result(page).getByText(words.thanks)).toBeFocused();
  expect(sent).toHaveLength(2);
  expect(sent[1]).toEqual({
    category: "data_error",
    country: "DEU",
    chart: "job-hunting",
    note: NOTE,
    sourceUrl: "https://example.org/table",
    token: "token-2",
  });
  await close(page);
  expect(await log(page)).toEqual(["render", "reset", "remove"]);
  expect(await page.context().cookies()).toEqual([]);
});

test("narrow phone 320: Flip Card report prefills GBR, compact widget fits, and Back closes drawer", { tag: "@phone" }, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  // A build with the site key loads the robot check at the first form: stand in for it from the start.
  await page.route("https://challenges.cloudflare.com/**", (route) => route.fulfill({ contentType: "application/javascript", body: robot }));
  await open(page, "/");
  const card = page.locator('[data-panel="job-hunting"]');
  await choose(card.locator("[data-country-select]"), "GBR");
  const cardBtn = card.locator("[data-report-card] [data-report]").filter({ visible: true });
  await expect(cardBtn).toHaveCount(1);
  await openForm(page, cardBtn);
  expect(await filled(page)).toEqual({ category: "data_error", country: "GBR", chart: "job-hunting" });
  await close(page);

  await openTab(page, "open-jobs");
  await connected(page, []);
  await page.evaluate(() => { const w = window as unknown as { robot?: { log: string[] } }; if (w.robot) w.robot.log = []; });
  await openForm(page, report(page, "open-jobs"));
  await expect.poll(() => log(page)).toEqual(["render"]);
  expect(await robotOptions(page)).toEqual(["test-key", "feedback", "en", "light", "compact"]);
  const fit = await drawer(page).evaluate((root) => {
    const shown = (e: Element) => e.checkVisibility() && !e.closest("thead");
    const all = [...root.querySelectorAll<HTMLElement>("*")].filter(shown);
    return {
      sideways: Math.max(0, document.documentElement.scrollWidth - innerWidth - 1, root.scrollWidth - root.clientWidth - 1),
      past: all.filter((e) => e.getBoundingClientRect().right > Math.min(innerWidth, root.getBoundingClientRect().right) + 1).map((e) => e.tagName),
      cut: all.filter((e) => e.matches("button,label,p,th,h2,h3") && getComputedStyle(e).display !== "inline" && e.scrollWidth > e.clientWidth + 1).map((e) => e.tagName),
      small: all.filter((e) => e.matches("button,select,summary,input,textarea") && (e.getBoundingClientRect().height < 47.5 || e.getBoundingClientRect().width < 47.5)).map((e) => e.tagName),
    };
  });
  expect(fit).toEqual({ sideways: 0, past: [], cut: [], small: [] });

  await page.goBack();
  await expect(drawer(page)).toHaveCount(0);
  await expect(page).toHaveURL(/#open-jobs$/);
  await expect(page.locator('[data-panel="open-jobs"]')).toBeVisible();
});
