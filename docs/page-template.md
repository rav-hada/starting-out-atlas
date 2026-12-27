# Page template: the rule for every tab

Every tab reads like one chart in The Economist or The Wall Street Journal. `tests/e2e/layout.ts` fails when a part is
missing, repeated or out of order. The pieces are in `src/components/Chart.tsx`; no page draws its own.

## The site frame
Every address has the same frame; `tests/e2e/site.spec.ts` checks it.

| Part | Piece | Rule |
|---|---|---|
| Skip link | `Base.astro` | First in the tab order, seen only with focus. It moves to the open tab and leaves the address alone. |
| Masthead | `PageFrame.astro` | The site name is the way home. The country count comes from the data. |
| Switch | `PageSwitch` in `Chart.tsx` | The one list of the site's pages, also used by the footer and the 404 page. |
| Footer | `PageFrame.astro` | Below "Full method and all sources": name, what the figures are, the date from the data, who publishes them, the copyright and licence line, then links to the two pages, credits and licences, then where to follow updates (X and the RSS feed). Nothing else. |
| 404 | `src/pages/404.astro` | Same frame: the switch with neither page chosen, a heading and one sentence. |

The share image and icons in `public/` are drawn by `node scripts/make_share_images.mjs`; run it when the country list changes.

## The four parts of a chart

| Part | Piece | Rule |
|---|---|---|
| 1. Title | `Heading` | The finding, in one bold line. A calculator asks its question; its verdict is the finding. |
| 2. Subtitle | `Subtitle` | One quiet line: unit, scope and baseline, said once. Max 35 words. |
| 3. Chart | rows, `SplitBar`, `Diverge` | Bars are drawn as SVG with a label for screen readers. Thin gridlines down the whole chart, one black start line, figures beside the bars, grey plus orange and blue. |
| 4. Footer | `Footer` | One small grey line: Sources · the scope a reader must know · Details ⓘ · Report an error. Everything else is in the drawer each opens. |

Between the subtitle and the chart stands one row of controls (`Controls`), and only controls. "Your country" is always the first field.

## What a page never has
No badges, no pill that is not a control, no "Updated" tags, no bar that floats over the page, no "i" beside a figure, no source line per block,
no caption that repeats the subtitle, no tinted cards, no second list of the same thing, no gradients, blur or glow. Before adding, take something away.

## One look per job
| Looks like | Means |
|---|---|
| Round quiet strip with a white thumb | a switch: pages of the site, or views of one tab |
| Dark pill with white words | the open tab |
| Outlined box, 12px corners | a field or a list |
| Filled blue pill | the way on: the next tab or page |
| Underlined text | details, and links |
| White card among cards, ringed when chosen | a city to choose; the ring is the one shown |
| White card, 16px corners | a group of rows |
| Dark card, 16px corners | the reader's own answer |
| Arrow right beside a title | it opens |

Text is 16px or more; only the footer line is 14px, and its drawer is 16px again. Everything a finger has to hit is at least 48px high. A chart tab shows at most 240 words.

## Surfaces and colour
Colours, fonts and timing are listed in `design.tokens.json` and used through `src/styles/global.css`; components use them and no other colour.
The page is cool white (`canvas`), the ink near-black, headings are Instrument Sans bold and tight. Blue is better, orange is worse,
grey is the same or disputed: no other hue. Field edges and data marks keep 3:1 against their ground, text 4.5:1.
Tests pin the values in `tests/site/tokens.test.ts` and `tests/e2e/colours.ts`.

- A group of rows is a white card (`.card`) with one soft shadow and hairlines between rows; its title is inside. A card reaches past the text by
  exactly its padding, so every name, bar and scale keeps one left and one right edge.
- The reader's own answer is a dark card (`.spot`): "Your country" on a chart, the answer on My pay, and the verdict with its three numbers on
  "Can I buy?" (the fields stay on the light page). The class turns over the same colour names, so everything inside follows.
- A dark card has one bold figure, the largest text in it: the same words as the row would have, made big, never repeated. Two official answers
  are both shown, at one size. `tests/e2e/spotlight.spec.ts` holds this for every country.
- Bars are 20px, rounded at the far end and flat on the start line. Lengths are the figures'.

## Press, hover and movement
- One set of rules in `global.css` for every control: a press shows at once (120ms, 2% smaller); hover only where something can hover. A new control needs no styles of its own (a link that acts as a button takes the class `press`). A list opens on the press, so the browser shows only its new edge.
- The switch thumb and the dark pill behind the tabs slide; bars change length from their start line; a new tab or view cross-fades in 180ms; a chosen country's row glides to the top and the scale marks slide; the drawer slides; anything that opens grows to its height (script in `Base.astro`). The two pages cross-fade where the browser can.
- The helpers are in `src/lib/motion.ts`. Nothing moves on first load, nothing counts up, and with "reduce motion" nothing moves at all.
- A label that turns bold keeps the room for it (`hold` with `data-text`), so nothing shifts.
- `tests/e2e/motion.spec.ts` checks all of this; every other test runs with less motion. iPad sizes, touch and turning are in `tests/e2e/widths.spec.ts`.

## "Can I buy?": three tiers
1. Always visible: the inputs (country, city, pay, savings), the verdict with three numbers, and one switch with one view under it.
2. One tap: the other two views, and the extra inputs (price, monthly saving, second income, debts, loan).
3. Behind "Details ⓘ": sums, bank rules, assumptions, every figure with its source, kind and date.

Savings stay in tier 1 because the verdict depends on them; an invented figure must not hide.
Until the reader types, the verdict speaks of "average pay", and the subtitle says the grey figures are an example.

## One example person
Defined once, in `src/lib/example.ts`: 1,000 a month before tax in 2019, 300 of rent, a home of 60,000. No other file types these amounts; a test checks it.
The 1,000 carries no currency sign: the subtitle says "in each country’s own currency", and each row has its currency code.
"Can I buy?" is the exception: real homes have real prices, so it starts from each country's average pay.

## Bars
- Bars start at zero, or at the 2019 value, which the scale names ("30% in 2019"). One scale per chart, and it stays on screen while the rows scroll.
- Orange is worse for a young person, blue is better, grey is what did not change. On Pay, Renting and Buying, a result within 1% of 2019 is grey on every row. Where two official pay counts disagree the country is grey everywhere (card, tile, ticket, both rows, both answers on My pay); each row and answer keeps its own words and numbers. A pay typed on My pay is judged on the typed numbers.
- Grey means no direction, and comes in two kinds. About the same (level): no arrow and no points; a labelled change reads "About the same", or "Same as 2019" where the figure prints as in 2019. Two official pay counts disagree (split): the figures show with no change label at all, on rows, card, tile and ticket. A sentence saying the counts differ stands near the row (group heading or row note) and on the card. The grey key of Pay, Renting and Buying then reads "About the same, or two official pay counts disagree"; a caption with no swatch starts it "Grey:".
- One country has one colour per question, everywhere. `src/lib/verdict.ts` is the only place that decides it; `src/lib/tones.ts` is the only place a tone becomes a colour (tests check both). Buying and My pay judge the payment on a new home loan against pay, and the home's price only where no payment is known since 2019.
- Head counts and jobless rates within 1% of 2019 are grey too, and read "About the same".
- A row is at least 56px tall on a computer. A tab may scroll; a chart is never packed.
- Chart rows, Inflation's too, become columns from a computer's width (1024px). On a phone or tablet the name and figures sit on top and the bar takes the full width. "Can I buy?" and the change chart on My pay have fewer columns and switch at 640px.
- No text may sit on other text; `collisions` in `tests/e2e/layout.ts` checks scales, column heads, legends and rows.
- Where percentages get very long, the scale keeps the start line and the last number and drops those that have no room. From 100,000% they read "1.2 million%"; money from 1,000,000,000 reads "€1.2 billion".

## Tabs on a phone
Tabs may take two rows; all stay in sight, none scrolls sideways. The pill glides between the rows. Without JavaScript the chosen tab has its own dark ground.

## Countries that are measured differently
They come last in their own group, with their numbers and a title that says why ("Urban areas only, so not counted").
The footer names them again when the scope would mislead: China's pay, India's rent, city-only home prices, new leases on Renting.
Two official answers are both shown. A country without a figure is named in the footer; if it is the reader's, it still has its "Your country" block, which says so.

## Years
2019 is the default start. A rise names its span. No invented rates beside real figures.

## Languages

The site is built in English (at the root), German, Spanish, French, Italian and Hindi (under `/de/`, `/es/`, `/fr/`, `/it/`, `/hi/`). The list is `src/i18n/languages.ts`.

- Every word a reader can see or hear is in one file per language: `src/i18n/<code>.ts`. `en.ts` defines the keys; the others are typed against it, so a missing key fails `npm run lint`.
- **Adding a sentence:** write it in `en.ts` under its tab, with a comment saying where it shows. Write whole sentences. Pass figures in already formatted (and the raw count where the grammar needs a plural); never join fragments. Add the same key to every language file.
- **Numbers, money, dates, lists** come from the formatter (`L.f`), never from `toLocaleString` or a literal symbol.
- **Text that arrives with the data** is listed by its exact English wording in `enPages.data`; the build stops and names any new one.
- **Translating:** replace both objects in the language file, remove the code from `tests/pending.ts`, then run `npm run lint`, `npx vitest run tests/site/i18n.test.ts`, `npm run build` and `npx playwright test languages.spec.ts`.
- **Adding a language:** add it to `languages.ts`; add its file, its two entries under `src/components/islands/`, its branch in `src/views/JobPage.astro` and `PaidPage.astro`, and its pair in `src/i18n/server.ts`.
