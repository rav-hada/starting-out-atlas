# Country Flip Card Architecture (Phase 1 & Phase 2 Guide)

Phase 1 introduces the reusable Country Flip Card system wired to **01 Get a job** (`src/components/JobStory.tsx`). **02 Pay & living** and **03 Own a home** remain on the existing rail `CountryCard.tsx` until Phase 2.

## Components

| Component | Purpose |
|---|---|
| `src/components/ChapterSpotlight.tsx` | Layout container uniting the Fact-Check banner, responsive Liquid Glass selector, 3D Flip Card, expandable Details `(i)` panel, and standalone Report an Error card. |
| `src/components/FactCheckBanner.tsx` | One-sentence headline with `**bold**` key numbers and `_italic_` takeaways parsed safely into React spans (no raw HTML injection). Hosts the desktop inline selector at `>= 1024px`. |
| `src/components/LiquidGlassSelector.tsx` | Horizontally scrollable Apple Liquid Glass segmented control with sliding GPU-composited pill, dynamic overflow edge fades, keyboard navigation, and automatic hiding when `options.length <= 1`. |
| `src/components/CountryFlipCard.tsx` | Hardware-accelerated vertical-axis 3D flip card (`perspective: 1200px`, `rotateY(180deg)`, `backface-visibility: hidden`, reduced-motion fallback). Inactive face is `inert` and `aria-hidden`. |
| `src/components/TrendLineGraph.tsx` | Crisp 2px SVG line graph with subtle vertical linear fade, quiet dashed baseline line, right-aligned Y-axis ticks, 1px vertical scrub hairline, solid pinpoint active dot (no radial glow), honest gaps across missing years, and touch/pointer/keyboard scrubbing. |
| `src/components/CardDetailsPanel.tsx` | Expandable `Details (i)` panel outside the card with clickable source links, methodology copy, caveat list, and key-value metadata table. |
| `src/components/ReportErrorCard.tsx` | Standalone side card on desktop (`>= 1024px`) and bottom bar on mobile/tablet (`< 1024px`), triggering `Feedback.tsx` via `data-report` prefilled with country and tab. |

## Data Contract (`src/lib/flipCard.ts`)

Builders return `{ model: FlipCardMetricModel; factFor: (scrubbedIndex: number | null) => string }`:

- `metric: Shown | null`: typed period, estimate, provisional, unit, and `axis_baseline` metadata straight from `src/lib/metric.ts`.
- `polarity`: `"higher_is_worse"` (jobs, rent share, loan share) or `"higher_is_better"` (pay purchasing power), routed through `polarityTone()` and `buildSeriesPoints()` so Phase 1 and Phase 2 share one directional-tone rule.
- `scaleMode`: `"zero"` (rates, head counts, ratios) or `"anchored"` (index / pay series centered around baseline with anti-cliff spread floor).
- `points: FlipCardPoint[]`: dense annual sequence from `2019` to latest year; missing interior years carry `value: null` so the line graph breaks honestly.
- `badges`, `details.caveats`: populated automatically from `metric.is_estimate`, `metric.is_provisional` (using the chapter-neutral `flip.provisionalNote`), survey changes, and country-specific notes.
- Per-tab spotlight state: each tab holds its own `flipped` and `detailsOpen` state so a non-flippable hidden tab never resets another tab's flip.
- `onShare`: optional async handler for the Share ticket button.

## Plugging in Phase 2 (`PaidStory.tsx`)

1. Add builder functions in `src/lib/flipCard.ts` (e.g., `buildPayFlipModel`, `buildRentFlipModel`, `buildBuyFlipModel`, `buildInflationFlipModel`) using existing `changeChart`, `verdictFor`, `sides`, and `metricAt` helpers.
   - Set `polarity: "higher_is_better"` and `scaleMode: "anchored"` for Pay (`index_2019` / 1,000 example).
   - Set `polarity: "higher_is_worse"` and `scaleMode: "zero"` for Rent share (`%` / `pp`) and Buy loan share (`%` / `pp`) or price-only (`years of pay`).
   - Pass `slices: [...]` with 1 item whenever a tab has no slice switcher so `LiquidGlassSelector` hides automatically.
2. Add localized Phase 2 copy under `flip` in all 6 language files (`en.ts`, `de.ts`, `es.ts`, `fr.ts`, `it.ts`, `hi.ts`).
3. Switch `PaidStory.tsx`'s `PageTabs` to `variant="spotlight"` and wrap each tab's top section in `<ChapterSpotlight>`.
4. Keep comparison charts, `Can I buy?`, `My pay`, `Inflation`, and `Feedback` intact beneath the spotlight.
