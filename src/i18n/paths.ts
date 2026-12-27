/** One page file serves every language: English at the root, the others under their prefix. */
import { LANGUAGES, type LangCode } from "./languages";

export const langPaths = () => LANGUAGES.map((l) => ({ params: { lang: l.prefix.slice(1) || undefined }, props: { code: l.code as LangCode } }));
