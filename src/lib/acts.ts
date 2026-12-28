/** The one story of the site, in three chapters, each on its own page: get a job, live on the pay, own a home. */
import type { Lang } from "../i18n/lang";

export const ACTS = ["job", "pay", "home"] as const;
export type Act = (typeof ACTS)[number];

const AT: Record<Act, string> = { job: "/", pay: "/getting-paid/", home: "/own-a-home/" };
/** The page of a chapter, without the language prefix. */
export const ACT_PATH = AT;
/** Old addresses of tabs: links shared before each chapter had its own page still open the right tab. */
export const OLD_TABS: Record<string, { act: Act; tab: string }> = {
  inflation: { act: "pay", tab: "prices" },
  renting: { act: "pay", tab: "rent" },
  "your-country": { act: "pay", tab: "pay" },
  "my-pay": { act: "pay", tab: "pay" },
  buying: { act: "home", tab: "home-price" },
  "can-i-buy": { act: "home", tab: "can-i-afford" },
};
export const actHref = (L: Pick<Lang, "prefix">, act: Act) => `${L.prefix}${AT[act]}`;
/** The chapter that follows; after the last one the story starts again. */
export const nextAct = (act: Act): Act => ACTS[(ACTS.indexOf(act) + 1) % ACTS.length];

/** The open tab tells the chapter bar where the reader is. */
export function markAct(act: Act) {
  const bar = document.querySelector<HTMLElement>("nav[data-top]");
  if (!bar) return;
  bar.style.setProperty("--i", String(ACTS.indexOf(act)));
  for (const a of bar.querySelectorAll("a")) {
    if (a.dataset.act === act) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
}
