/**
 * What a reader has chosen or typed, carried across a change of language. The language menu says when it is leaving
 * ("site:language"); each value is put away then and taken out once, by the same chart on the next page. A copy stays with
 * this page's own entry in the tab's history, so the browser's Back finds the figures as they were left.
 */
import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";

/** `away` turns a value into a form every language reads the same way. */
export function useKept<T>(name: string, start: T, away: (value: T) => T = (v) => v): [T, Dispatch<SetStateAction<T>>] {
  const [value, set] = useState(start);
  const now = useRef({ value, away });
  now.current = { value, away };
  useEffect(() => {
    const key = `kept:${name}`;
    // After the first drawing, so the page as built and the page as it first runs are the same.
    try {
      const state = history.state as Record<string, string> | null;
      const held = sessionStorage.getItem(key) ?? state?.[key] ?? null;
      sessionStorage.removeItem(key);
      if (state?.[key] !== undefined) {
        const { [key]: _, ...rest } = state;
        history.replaceState(rest, "");
      }
      if (held !== null) set(JSON.parse(held) as T);
    } catch {
      // A browser that refuses storage keeps nothing; the chart starts as it was built.
    }
    const keep = () => {
      try {
        const text = JSON.stringify(now.current.away(now.current.value));
        sessionStorage.setItem(key, text);
        history.replaceState({ ...(history.state as object | null), [key]: text }, "");
      } catch {
        // As above.
      }
    };
    addEventListener("site:language", keep);
    return () => removeEventListener("site:language", keep);
  }, [name]);
  return [value, set];
}

/** A typed amount as plain digits, which every language reads alike; what cannot be read stays as it was typed. */
export const asDigits = (read: (text: string, zero?: boolean) => number | null, text: string | undefined) => {
  const n = text === undefined ? null : read(text, true);
  return n === null ? text : String(n);
};
