/** One language, as every chart and helper receives it: its words and how it writes figures. */
import type { Dictionary } from "./en";
import { joinRanges, makeFormat, type Format } from "./format";
import { language, type LangCode } from "./languages";

export interface Lang {
  code: LangCode;
  /** "" for English, "/de" and so on: put before every address within the site. */
  prefix: string;
  t: Dictionary;
  f: Format;
}

export function speak(code: LangCode, t: Dictionary): Lang {
  const { prefix, locale } = language(code);
  const words = joinRanges(t);
  return { code, prefix, t: words, f: makeFormat(locale, words) };
}
