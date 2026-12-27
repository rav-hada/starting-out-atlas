# Starting Out Atlas v3: four features for young readers

Queued by Gaurav, 27 Dec 2026. **Starts only after v2 is finished and merged to `main`.** None of this goes into v2.

## How it is built
- Separate worktree `t3/v3-genz-features`, branched from the finished v2 `main`.
- **No new top tabs. No extra cards above the fold.** Each feature lives inside an existing surface.
- All 6 languages (`en`, `de`, `es`, `fr`, `it`, `hi`). Write "since", not "vs". Spell out agency names.
- Before adding tests, an independent review checks each one is necessary and fits the lean suite (`verify:data` + lint/typecheck + a few real-user journeys on WebKit 390×844 touch and Chromium 1280×800). No test bloat.
- No test for the sake of passing. Craft and real-device checking matter more than test counts.
- After each change goes live on https://atlas.gauravhada.com, test the live site (WebKit 390×844 touch, Chromium 1280×800), update the public GitHub copy, and keep the licences and credits page current (Gaurav, 27 Dec).
- No tool attribution in commits or files. Clean up temp processes, browsers and worktrees. Check in with Gaurav before shipping.

## The four features

### 1. "Test your city" links + 9:16 share ticket
- Stateless URL parameters carry the country, city and verdict. Whoever taps the link lands straight in the calculator with that setup and can type their own numbers.
- A crisp editorial 9:16 share ticket goes with it (story-sized image).

### 2. Solo or split, on "Can I buy?"
- One two-option switch: buying alone, or splitting with a partner or flatmate.
- Translated cleanly in all 6 languages.

### 3. "Since 2019 / Since 1995" long-view switch
- The honest version of "you and your parents": a switch between since 2019 and since 1995, using real long-run official series (Bank for International Settlements, Federal Reserve Economic Data, Office for National Statistics, Organisation for Economic Co-operation and Development) where they exist.
- Never invent a 1995 pay series for 25-year-olds.
- Show honest findings, including countries such as Germany and Japan where the 1995 home price-to-pay ratio was higher than in 2025.

### 4. City-to-city move check: "Where does my pay go furthest?"
- Enter salary once and compare monthly money left after tax and rent in two cities, side by side.
- Only verified official city rent and tax data (builds on the v2 rent data from Tracks A and B).
- Where a country or city lacks a standard one-bedroom rent or regional tax bands, say so plainly. Don't estimate.
