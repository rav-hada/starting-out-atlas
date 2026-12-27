/** The language of one chart island, and the two small things its components need from it. */
import { createContext, useContext, type ReactNode } from "react";

import type { Lang } from "./lang";

export const LangContext = createContext<Lang | null>(null);

export function useLang(): Lang {
  const lang = useContext(LangContext);
  if (!lang) throw new Error("No language: a chart must be drawn inside its island");
  return lang;
}

/** A sentence with *bold* parts, so a translation keeps its own word order. */
export function rich(sentence: string, className = "font-semibold text-ink"): ReactNode {
  return sentence.split("*").map((part, i) => (i % 2 ? <b key={i} className={className}>{part}</b> : part));
}
