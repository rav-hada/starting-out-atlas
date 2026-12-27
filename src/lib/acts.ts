/** The one story of the site, in three chapters across its two pages: get a job, live on the pay, own a home. */
import type { Lang } from "../i18n/lang";

export const ACTS = ["job", "pay", "home"] as const;
export type Act = (typeof ACTS)[number];

const AT: Record<Act, string> = { job: "/", pay: "/getting-paid/#pay", home: "/getting-paid/#buying" };
export const actHref = (L: Pick<Lang, "prefix">, act: Act) => `${L.prefix}${AT[act]}`;
/** The chapter that follows; after the last one the story starts again. */
export const nextAct = (act: Act): Act => ACTS[(ACTS.indexOf(act) + 1) % ACTS.length];

/** Two chapters share a page, so the open tab tells the chapter bar where the reader is. */
export function markAct(act: Act) {
  const bar = document.querySelector<HTMLElement>("nav[data-top]");
  if (!bar) return;
  bar.style.setProperty("--i", String(ACTS.indexOf(act)));
  for (const a of bar.querySelectorAll("a")) {
    if (a.dataset.act === act) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
}
