/** How tall the bars of the small yearly chart are, for the card (CountryCard) and the picture it shares (shareTicket). */

/** The bars' lowest and highest places take 0.22 to about 0.9 of the chart; this is that room. */
const ROOM = 0.68;
/** The most the last bar may differ from the first, in parts of the chart, where the card says "About the same". */
const LEVEL = 0.15;
/** The scale spans at least this share of the highest value, so a dip of a few percent is not drawn as a cliff. */
const FLOOR = 0.2;

/**
 * A year's place between the lowest (0) and the highest (1), so that small changes stay visible. `level`: the card calls
 * the change about the same, so the scale is widened until the last bar stands near the first.
 */
export function yearScale(years: (number | null)[], level: boolean): (v: number) => number {
  const valid = years.filter((v): v is number => v !== null);
  if (!valid.length) return () => 0.5;
  const lo = Math.min(...valid), hi = Math.max(...valid);
  const first = years[0], last = years.at(-1);
  const wide = Math.max(hi - lo, FLOOR * hi, level && first != null && last != null ? (Math.abs(last - first) * ROOM) / LEVEL : 0);
  // Years that never change stand at one middle height.
  if (hi - lo < 1e-6) return () => 0.5;
  // What the wider scale adds goes above and below in equal parts.
  const from = lo - (wide - (hi - lo)) / 2;
  return (v) => (v - from) / wide;
}
