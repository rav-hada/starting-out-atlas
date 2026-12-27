/** The small yearly bars: a change the card calls "About the same" is not drawn as a large one. */
import { expect, it } from "vitest";

import { yearScale } from "../../src/lib/yearScale";

it("draws a level change as a small step", () => {
  // Sweden's rent share, 30% to 29.2%: the last bar stood at a quarter of the first.
  const years = [30, 30.2, 30.3, 30, 29.4, 29.3, 29.2];
  const at = yearScale(years, true);
  expect(Math.abs(at(30) - at(29.2)) * 0.68).toBeLessThanOrEqual(0.151);
  for (const v of years) expect(at(v)).toBeGreaterThanOrEqual(0), expect(at(v)).toBeLessThanOrEqual(1);
  expect(at(30)).toBeGreaterThan(at(29.2));
});

it("leaves every other chart as it was: lowest year to highest", () => {
  const at = yearScale([59, 81, null, 40], false);
  expect([at(40), at(81)]).toEqual([0, 1]);
  expect(at(59)).toBeCloseTo(19 / 41);
});

it("draws years that never change at one middle height", () => {
  expect(yearScale([30, 30], false)(30)).toBe(0.5);
  expect(yearScale([], false)(1)).toBe(0.5);
});

it("draws a small dip as a small step, not a cliff", () => {
  // US rent: an index of 100 to 95.4, printed as a share of 30% to 29%.
  for (const years of [[100, 97, 95.4, 97.8], [30, 29, 29, 29]]) {
    const places = years.map(yearScale(years, false));
    expect(Math.max(...places) - Math.min(...places)).toBeLessThan(1 / 3);
    for (const at of places) expect(at).toBeGreaterThanOrEqual(0), expect(at).toBeLessThanOrEqual(1);
  }
});
