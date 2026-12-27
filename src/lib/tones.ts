/** The one map from a tone to its colour classes. Which tone a figure has is decided elsewhere (verdict.ts). */
import type { Tone } from "./story";

export const TEXT: Record<Tone, string> = { worse: "text-worse-ink", better: "text-better", same: "text-ink-muted" };
export const FILL: Record<Tone, string> = { worse: "fill-worse", better: "fill-better", same: "fill-data-neutral" };
export const TINT: Record<Tone, string> = { worse: "fill-worse-tint", better: "fill-better-tint", same: "fill-surface-subtle" };
/** The little square of a legend. */
export const KEY: Record<Tone, string> = { worse: "bg-worse", better: "bg-better", same: "bg-data-neutral" };
/** A mistyped or invalid field value: colour-blind-safe berry crimson on soft rose, never chart orange. */
export const WRONG = "field-alert text-error";
