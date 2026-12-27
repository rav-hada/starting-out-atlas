/**
 * A browser test must use a reader's hands: tap or click, drag, type one key at a time (tests/e2e/hands.ts). `.fill()`
 * writes into a box nobody touched, and a bare `.click()` in a test that runs on a phone is a mouse on a touch screen.
 * Either is allowed only as setup, and must say so: "setup only: <why>" at the end of the line, or, for a file that
 * tests no control at all, "setup only (whole file): <why>" at the top of it.
 */
import { readFileSync, readdirSync } from "node:fs";

import { describe, expect, it } from "vitest";

const DIR = new URL("../e2e/", import.meta.url);

/** The lines of one test file that write or press without a reader's hands, as "line: text". */
export function machineHands(source: string): string[] {
  if (/setup only \(whole file\): \S/.test(source)) return [];
  return source.split("\n").flatMap((line, i) => (/\.(fill|click)\(/.test(line) && !/\/\/.*setup only: \S/.test(line) ? [`${i + 1}: ${line.trim()}`] : []));
}

/** Files that only reach screens to measure them. A new one has to be named here, where a reviewer sees it. */
const WHOLE_FILE = ["layout.spec.ts"];

describe("browser tests use human input", () => {
  const files = readdirSync(DIR).filter((f) => f.endsWith(".ts"));

  it("finds the browser tests", () => expect(files.length).toBeGreaterThanOrEqual(7));

  it.each(files)("%s: no unmarked .fill( or .click(", (file) => {
    expect(machineHands(readFileSync(new URL(file, DIR), "utf8"))).toEqual([]);
  });

  it("only the named layout sweeps are excused as a whole", () => {
    expect(files.filter((f) => readFileSync(new URL(f, DIR), "utf8").includes("setup only (whole file):")).sort()).toEqual(WHOLE_FILE);
  });

  it("catches what it is for", () => {
    expect(machineHands('await box.fill("1");\nawait tab.click();\nawait tab.tap(); // setup only: x\nawait box.fill("2"); // setup only: reaching the screen')).toEqual(['1: await box.fill("1");', "2: await tab.click();"]);
    expect(machineHands('await box.fill("1"); // setup only:')).toHaveLength(1);
  });
});
