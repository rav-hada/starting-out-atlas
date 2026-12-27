/** A round step (1, 2 or 5 and so on) that cuts a length into about five parts. */
export function stepOf(length: number, about = 5): number {
  const raw = length / about;
  if (!(raw > 0)) return 1;
  const size = 10 ** Math.floor(Math.log10(raw));
  return size * [1, 2, 5, 10].find((m) => m * size >= raw * 0.999)!;
}

/** An end that nearly reaches the next step goes there, so the longest bar has a number beyond it. */
export function toStep(end: number, step: number): number {
  const next = Math.ceil(end / step - 1e-9) * step;
  return next <= end * 1.35 ? next : end;
}

/** The scale above a chart: round steps between two ends, zero always among them when it is inside. */
export function ticks(lo: number, hi: number, step = stepOf(hi - lo)): number[] {
  const first = Math.ceil(lo / step - 1e-9);
  const last = Math.floor(hi / step + 1e-9);
  return Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toPrecision(12)));
}

/** The end of a scale from zero: rounded up to a round step so the highest labelled tick covers every bar and mark. */
export function roundEnd(end: number): number {
  if (!(end > 0)) return 0;
  let step = stepOf(end);
  let next = Math.ceil(end / step - 1e-9) * step;
  while (Math.abs(next / stepOf(next) - Math.round(next / stepOf(next))) > 1e-9) {
    step = stepOf(next);
    next = Math.ceil(end / step - 1e-9) * step;
  }
  return Number(next.toPrecision(12));
}
