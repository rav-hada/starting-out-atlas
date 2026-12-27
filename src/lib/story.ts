/** Small helpers both chart pages share. Every figure comes from public/data/*.json. */
import type { Lang } from "../i18n/lang";
import { language, type LangCode } from "../i18n/languages";
import { round } from "../i18n/format";
import type { StepFile } from "./data";
import type { LeftOut } from "./feedback";

export { round };

export type Comparison = StepFile["comparison"][number];
/** Colour follows meaning for a young person, never up or down: worse is orange, better is blue. */
export type Tone = "worse" | "better" | "same";

export function seriesFor<S extends Comparison>(data: { comparison: S[] }, measure: string, iso: string): S | undefined {
  return data.comparison.find((s) => s.measure === measure && s.country === iso);
}

export function valueAt(s: Comparison | undefined, year: number): number | null {
  return s?.points.find((p) => p.year === year)?.value ?? null;
}

/**
 * The period a figure covers, in one spelling: "2026-Q3", "2026-04" or "2025". Four quarters that end in a fourth quarter
 * are the calendar year. A shorter run of whole quarters is "2026-Q1/2026-Q3".
 */
export const periodName = (through: string) => through.replace(/-Q4$/, "");
export const periodOf = (p: { year: number; through?: string; since?: string }) => (p.since && p.through ? `${p.since}/${p.through}` : periodName(p.through ?? String(p.year)));
export const latest = (s: Comparison | undefined) => s?.points.at(-1);

/** The four quarters a survey month is set against end with the last quarter finished by the end of it. */
function quarterBefore(month: string): string {
  const [year, m] = month.split("-").map(Number);
  const q = Math.floor(m / 3);
  return periodName(q ? `${year}-Q${q}` : `${year - 1}-Q4`);
}

/** The point of one period; a survey month also answers for the four quarters up to it. */
export function pointAt(s: Comparison | undefined, period: string) {
  return (
    s?.points.find((p) => periodOf(p) === period) ??
    s?.points.find((p) => /^\d{4}-\d\d$/.test(periodOf(p)) && quarterBefore(periodOf(p)) === period)
  );
}

/** First year of a survey change the publisher does not link, where the data declares that the series stops before it. */
export function cutAt(s: Comparison | undefined): number | null {
  return s?.survey_changed ?? null;
}

type Iso = keyof Lang["t"]["countries"];
/** The country's name and the forms of it that sentences need. A country the dictionary lacks stops the build. */
export function country(L: Lang, iso: string) {
  const forms = L.t.countries[iso as Iso];
  if (!forms) throw new Error(`No name for the country ${iso}`);
  return forms;
}
export const nameOf = (L: Lang, iso: string): string => country(L, iso).name;
const REGION: Record<LeftOut, string> = { DNK: "DK", BEL: "BE", FIN: "FI", CZE: "CZ", NOR: "NO", KOR: "KR", NZL: "NZ", AUS: "AU" };
/** A country the site does not cover has no words of its own: the system's name for it. */
export const leftOutName = (L: Lang, iso: LeftOut): string => new Intl.DisplayNames(language(L.code).locale, { type: "region" }).of(REGION[iso])!;
/** Country codes in the order of their names, as this language sorts them. */
export const byName = (L: Lang, isos: string[]) => [...isos].sort((a, b) => L.f.compare(nameOf(L, a), nameOf(L, b)));

/** Years after 2019, up to `year`, in which a survey or source changed. */
export function breaksSince2019(s: Comparison | undefined, year: number): number[] {
  return (s?.points ?? []).filter((p) => p.year > 2019 && p.year <= year && p.note?.startsWith("Break")).map((p) => p.year);
}

/** The sources behind the given measures, for direct credit links. */
export function sourcesFor(data: StepFile, measures: string[]) {
  const ids = new Set(data.comparison.filter((s) => measures.includes(s.measure)).flatMap((s) => [...s.source_ids, ...(s.extra_source_ids ?? [])]));
  return data.meta.sources.filter((s) => ids.has(s.id));
}

/** What stands behind the charts: each note and credit names the tabs it belongs to. Built in the pages, read by each chart's footer. */
export interface About {
  notes: { label: string; text: string; tabs: string[] }[];
  /** `before` is our own words in front of a source's name; `lang` marks a name left in another language. */
  credits: { label: string; sources: { name: string; url: string; before?: string; lang?: LangCode }[]; tabs: string[] }[];
  sources?: { id: string; name: string; url: string }[];
  secondPaySources?: Record<string, { name: string; url: string }>;
  officeSources?: Record<string, { name: string; url: string }>;
  built: string;
}

/** The publishers that count the whole world: any other three or more read as "official statistics". */
const WORLDWIDE = ["ilostat", "oecd_wages", "oecd_cpi", "worldbank", "bis_rpp", "eurostat", "eurostat_jvs"] as const;

/** A publisher, short enough for a chart's footer. The full name and link are behind its "i". */
export function publisher(L: Lang, id: string): string {
  const name = L.t.publishers[id as keyof Lang["t"]["publishers"]];
  if (!name) throw new Error(`No short name for the source ${id}`);
  return name;
}

/** "OECD, UN labour office, World Bank": the publishers behind the given measures, each once. */
export function publishers(L: Lang, data: StepFile, measures: string[], countries?: string[], more: string[] = []): string {
  const ids = data.comparison.filter((s) => measures.includes(s.measure) && (!countries || countries.includes(s.country))).flatMap((s) => [...s.source_ids, ...(s.extra_source_ids ?? [])]);
  // A long roll of offices says less than one phrase; each is named and linked in Details.
  const all = [...new Set([...[...new Set(ids)].map((id) => publisher(L, id)), ...more])];
  const world = new Set<string>(WORLDWIDE.map((id) => publisher(L, id)));
  return all.filter((n) => !world.has(n)).length > 2 || more.includes(L.t.officialStatistics) ? L.t.officialStatistics : all.join(", ");
}
