/** "Your country": one choice for the whole site, kept on the reader's own device and read by every tab. */
import { useSyncExternalStore } from "react";

import type { StepFile } from "./data";

const KEY = "your-country";
const START = "DEU";
const listeners = new Set<() => void>();
/** Used when the browser refuses storage (private windows): the choice then lasts for this page. */
let held: string | null = null;

// A shared link ("?c=DEU") opens that country, and keeps it as the reader's choice from then on.
if (typeof location !== "undefined") {
  const asked = new URLSearchParams(location.search).get("c");
  if (asked && /^[A-Z]{3}$/.test(asked)) {
    held = asked;
    try {
      localStorage.setItem(KEY, asked);
    } catch {
      // `held` keeps it for this page.
    }
  }
}

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? held ?? START;
  } catch {
    return held ?? START;
  }
}

export function setCountry(iso: string) {
  held = iso;
  try {
    localStorage.setItem(KEY, iso);
  } catch {
    // Nothing to do: `held` keeps it for this page.
  }
  listeners.forEach((tell) => tell());
}

function subscribe(tell: () => void) {
  listeners.add(tell);
  window.addEventListener("storage", tell);
  return () => {
    listeners.delete(tell);
    window.removeEventListener("storage", tell);
  };
}

/** The chosen country, or the starting one when what was kept is not in the data. */
export function useCountry(countries: StepFile["countries"]): string {
  const iso = useSyncExternalStore(subscribe, read, () => START);
  return countries.some((c) => c.iso3 === iso) ? iso : START;
}
