/** The Details note on dates. It names the months of 2019 wherever a figure covers part of a year. */
import type { Lang } from "../i18n/lang";
import type { StepFile } from "./data";
import { byName, nameOf, periodOf } from "./story";

export function dates(L: Lang, words: { label: string; text: string }, data: StepFile): { label: string; text: string } {
  const runs = [...new Set(data.comparison.flatMap((s) => s.points.filter((p) => p.since).map(periodOf)))];
  const same = runs.map((run) => L.t.period.sameMonths(L.f.through(run), L.f.through(run.replace(/\d{4}/g, "2019"))));
  // A pay survey of one month is set against the 12 months up to it, in 2019 too.
  const bases = new Map<string, Set<string>>();
  for (const s of data.comparison) for (const p of s.points) {
    if (p.since || !p.base_through || periodOf({ year: 0, through: p.base_through }) === "2019") continue;
    bases.set(p.base_through, (bases.get(p.base_through) ?? new Set()).add(s.country));
  }
  const moved = [...bases].map(([base, isos]) => L.t.period.baseIs(L.f.list(byName(L, [...isos]).map((iso) => nameOf(L, iso))), L.f.named(base)));
  return { label: words.label, text: [words.text, ...same, ...moved].join(" ") };
}
