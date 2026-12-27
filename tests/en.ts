/** The English of the site, for tests that call the helpers directly. */
import { en, enPages } from "../src/i18n/en";
import { speak } from "../src/i18n/lang";

export const EN = speak("en", en);
export const EN_PAGES = enPages;
export const readAmount = (text: string, zero?: boolean) => EN.f.read(text, zero);
