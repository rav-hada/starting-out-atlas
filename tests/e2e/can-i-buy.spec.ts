/** Interactive journeys for "Can I afford it?". Formula sweeps live in Vitest (home.test.ts + canibuy.test.ts). */
import { expect, test, type Page } from "@playwright/test";

import { EN, readAmount } from "../en";
import { loadHome } from "../../src/lib/data";
import { assess, cash, countryOf, exampleBuyer, nearbyCities, verdict } from "../../src/lib/home";
import { choose, hit, typeIn } from "./hands";
import { open } from "./layout";

const home = loadHome();
const PAY = "Monthly pay before tax";
const SAVINGS = "Savings";
const MORE = "Change monthly saving, second income, debts or loan";

async function start(page: Page) {
  await open(page, "/own-a-home/#can-i-afford");
  const box = page.locator('[data-chart="can-i-buy"]');
  const country = box.getByRole("combobox", { name: "Country", exact: true });
  const city = box.getByRole("combobox", { name: "City", exact: true });
  // An answer row under the verdict, opened with a tap; a row already open stays open.
  const view = async (name: "Buy or rent?" | "Over time" | "Cheaper cities") => {
    const row = box.locator("[data-answer-row]").filter({ has: page.locator(".answer-row-q", { hasText: name }) });
    if ((await row.getAttribute("open")) === null) await hit(row.locator("summary"));
    await expect(row).toHaveAttribute("open", "");
  };
  const more = () => hit(box.getByText(MORE));
  return { box, country, city, view, more };
}

test("typing clears example labels, reset restores them, and invalid input alerts without shifting boxes", async ({ page }) => {
  const { box, more } = await start(page);
  const sub = box.locator("[data-subtitle]").first();
  await expect(sub).toContainText("The grey figures are an example");
  await expect(box.locator("[data-verdict]")).toHaveText(/^(Yes|Not yet|No\.|A stretch|Possible).*average/);

  await more();
  const price = box.getByLabel("Home price", { exact: true });
  const crooked = () => box.evaluate((el) => {
    const fields = [...el.querySelectorAll<HTMLElement>("[data-controls] > *, [data-home-price] input, [data-more] input")].map((e) => (e.matches("input") ? e.parentElement!.parentElement! : e));
    const boxes = fields.map((f) => ({ field: f.getBoundingClientRect(), box: f.querySelector("input,select")!.getBoundingClientRect() }));
    return boxes.flatMap((a, i) => boxes.slice(i + 1).filter((b) => Math.min(a.field.bottom, b.field.bottom) - Math.max(a.field.top, b.field.top) > 30 && Math.abs(a.box.top - b.box.top) > 1).map((b) => `${a.box.top} / ${b.box.top}`));
  });
  expect(await crooked()).toEqual([]);
  await typeIn(price, "500k");
  await expect(box.getByRole("alert")).toContainText("Write it in full");
  await expect(box.locator("[data-verdict]")).toContainText("Check the figure");
  expect(await crooked()).toEqual([]);

  await typeIn(price, "500000");
  await typeIn(box.getByLabel(SAVINGS, { exact: true }), "40000");
  await expect(sub).toContainText("The grey pay figure is an example");
  await typeIn(box.getByLabel(PAY, { exact: true }), "5000");
  await expect(sub).not.toContainText("example");
  await hit(box.getByRole("button", { name: EN.t.buy.resetPrice }));
  await expect(price).toHaveValue("");
  await typeIn(box.getByLabel(SAVINGS, { exact: true }), "");
  await typeIn(box.getByLabel(PAY, { exact: true }), "");
  await expect(sub).toContainText("The grey figures are an example");
});

test("answer rows open, cheaper city keeps scaled typed price, and UK/DE extra fields update the verdict", async ({ page }) => {
  const { box, country, city, view, more } = await start(page);
  const de = countryOf(home, "DEU");
  await choose(city, "Hamburg");
  // Closed, every row already gives its answer in one line; a tap opens what is behind it.
  await expect(box.locator("[data-answer-row]")).toHaveCount(3);
  for (const line of await box.locator("[data-answer-line]").allInnerTexts()) expect(line.trim().length).toBeGreaterThan(10);
  await view("Over time");
  await expect(box.locator('[data-view="time"]')).toBeVisible();
  await view("Buy or rent?");
  await expect(box.locator('[data-view="rent"]')).toBeVisible();
  await view("Cheaper cities");
  await expect(box.locator('[data-view="near"]')).toBeVisible();

  // Without a typed price, selecting a cheaper city leaves the price box empty.
  await more();
  const price = box.getByLabel("Home price", { exact: true });
  await hit(box.locator('[data-view="near"] button').first());
  await expect(price).toHaveValue("");

  // With a typed price, the cheaper city keeps the scaled price and matches the model verdict.
  await choose(city, "Hamburg");
  const typed = 300_000, pay = 9_000, savings = 200_000;
  await typeIn(price, String(typed));
  await typeIn(box.getByLabel(PAY, { exact: true }), String(pay));
  await typeIn(box.getByLabel(SAVINGS, { exact: true }), String(savings));
  await view("Cheaper cities");
  const buyer = { city: de.cities.find((c) => c.name === "Hamburg")!, pay, savings, monthly: readAmount(exampleBuyer(EN, de, { typedPay: pay }).monthly), price: typed };
  const first = nearbyCities(EN, de, buyer).cities[0];
  await hit(box.locator('[data-view="near"] button').first());
  await expect(city).toHaveValue(first.name);
  await expect(city).toBeInViewport();
  await expect(price).toHaveValue(first.price.toLocaleString("en-GB"));
  const expected = assess(de, { ...buyer, city: de.cities.find((c) => c.name === first.name)!, price: first.price });
  await expect(box.locator("[data-verdict]")).toHaveText(verdict(EN, "DEU", expected).title);

  // UK gross/take-home toggle, student loan and term update the left-over answer.
  await choose(country, "GBR");
  await choose(city, "London");
  const gb = countryOf(home, "GBR");
  const payButtons = box.locator("[data-pay-choice] button");
  await expect(payButtons).toHaveCount(2);
  await hit(payButtons.nth(1));
  await expect(payButtons.nth(1)).toHaveAttribute("aria-pressed", "true");
  await hit(payButtons.nth(0));
  await expect(payButtons.nth(0)).toHaveAttribute("aria-pressed", "true");

  await typeIn(price, "250000");
  await typeIn(box.getByLabel(PAY, { exact: true }), "4000");
  await typeIn(box.getByLabel(SAVINGS, { exact: true }), "30000");
  const leftBig = box.locator('[data-answer="left"] [data-big]');
  const london = gb.cities.find((c) => c.name === "London")!;
  await expect(leftBig).toHaveText(cash(EN, "GBR", assess(gb, { city: london, price: 250_000, pay: 4_000, savings: 30_000, monthly: null }).left));
  await choose(box.getByLabel("Student loan"), "plan2");
  await expect(leftBig).toHaveText(cash(EN, "GBR", assess(gb, { city: london, price: 250_000, pay: 4_000, savings: 30_000, monthly: null, plan: "plan2" }).left));
  await choose(box.getByLabel("Years to repay the loan"), "20");

  // Germany extra fields and 2019 comparison button update the verdict card.
  await choose(country, "DEU");
  const card = () => box.locator(".verdict").innerText();
  await typeIn(price, "500000");
  await typeIn(box.getByLabel(SAVINGS, { exact: true }), "1000");
  const before = await card();
  await typeIn(box.getByLabel("You save each month"), "800");
  await typeIn(box.getByLabel("Second person’s monthly pay before tax"), "3000");
  await typeIn(box.getByLabel("Other loans you repay each month"), "700");
  await typeIn(box.locator("#buy-running"), "900");
  await choose(box.getByLabel(EN.t.buy.repayShare), "5");
  await hit(box.getByRole("button", { name: /^2019/ }));
  expect(await card()).not.toBe(before);
});

test("a Test your city link opens the same country, city, price and split, says it was shared, then leaves the address", async ({ page }) => {
  // A link shared before Own a home had its own page still opens the check there.
  await open(page, "/getting-paid/?c=GBR&city=Leeds&price=250000&split=1&v=worse#can-i-buy");
  const box = page.locator('[data-chart="can-i-buy"]');
  await expect(box.getByRole("combobox", { name: "Country", exact: true })).toHaveValue("GBR");
  await expect(box.getByRole("combobox", { name: "City", exact: true })).toHaveValue("Leeds");
  await expect(box.getByLabel("Home price", { exact: true })).toHaveValue("250,000");
  await expect(box.getByRole("button", { name: EN.t.split.two, exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(box.locator("[data-shared-note]")).toHaveText(EN.t.link.shared(false));
  await expect(page).toHaveURL(/\/own-a-home\/#can-i-afford$/);
  // The reader's own figures take over: the shared line goes once anything is changed.
  await typeIn(box.getByLabel(PAY, { exact: true }), "4000");
  await expect(box.locator("[data-shared-note]")).toHaveCount(0);
});
