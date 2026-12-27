/** The languages of the site. English lives at the root; every other language under its own prefix. */
export const LANGUAGES = [
  { code: "en", name: "English", dir: "ltr", prefix: "", locale: "en-GB" },
  { code: "de", name: "Deutsch", dir: "ltr", prefix: "/de", locale: "de-DE" },
  { code: "es", name: "Español", dir: "ltr", prefix: "/es", locale: "es-ES" },
  { code: "fr", name: "Français", dir: "ltr", prefix: "/fr", locale: "fr-FR" },
  { code: "it", name: "Italiano", dir: "ltr", prefix: "/it", locale: "it-IT" },
  { code: "hi", name: "हिन्दी", dir: "ltr", prefix: "/hi", locale: "hi-IN" },
] as const satisfies readonly { code: string; name: string; dir: "ltr" | "rtl"; prefix: string; locale: string }[];

export type Language = (typeof LANGUAGES)[number];
export type LangCode = Language["code"];
export const language = (code: LangCode): Language => LANGUAGES.find((l) => l.code === code)!;

/** The same page in another language: "/de/getting-paid/" from "/getting-paid/" or from "/fr/getting-paid/". */
export function samePage(path: string, to: LangCode): string {
  const from = LANGUAGES.find((l) => l.prefix && `${path}/`.startsWith(`${l.prefix}/`));
  const bare = path.slice(from?.prefix.length ?? 0) || "/";
  return language(to).prefix + bare;
}
