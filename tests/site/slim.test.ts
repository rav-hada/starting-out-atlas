// The islands are sent less than the files hold. Every chart answer from the cut data is checked in `npm run verify:data`
// (the gate draws every page from the unpacked data); here only that packing gives back what went in.
import { describe, expect, it } from "vitest";

import { EN } from "../en";
import { loadHome, loadPriceChecks, loadStep } from "../../src/lib/data";
import { passport } from "../../src/lib/passport";
import { pack, packJob, packPaid, unpack, unpackJob, unpackPaid } from "../../src/lib/slim";
import { cn } from "../../src/lib/utils";

describe("packing", () => {
  it("gives back what went in", () => {
    const [job, paid, checks] = [loadStep("getting-a-job"), loadStep("getting-paid"), loadPriceChecks()];
    const about = { built: "2026-12-01", notes: [{ label: 'A "quoted" ~ note', text: "It's <b> & more", tabs: ["pay"] }], credits: [] };
    const card = passport(EN, job, paid, checks);
    const value = { rows: [{ a: 1, note: "x" }, { a: 2 }, { b: null, a: 3 }], text: 'say "~" \\ ^', nothing: [], two: [{ a: 1 }, { a: 2 }] };
    expect(unpack(pack(value))).toStrictEqual(value);
    expect(unpackJob(packJob({ data: job, about, passport: card })).about).toStrictEqual(about);
    const small = unpackPaid(packPaid({ data: paid, home: loadHome(), checks, about, passport: card }));
    expect(small.about).toStrictEqual(about);
    expect(small.passport).toStrictEqual(card);
  });
});

it("keeps a text size beside a text colour", () => {
  for (const size of ["title", "result", "row", "note", "foot"]) expect(cn(`text-${size} text-ink-muted`)).toBe(`text-${size} text-ink-muted`);
});
