# Simpler navigation plan (28 Dec 2026)

This plan answers three concerns Gaurav raised after trying the v3 preview:

1. Things are hidden from one to another, so a reader must already know where to go.
2. A regular person won't get the "since 2019" comparison.
3. How does a reader compare with their parents?

Two independent design reviews fed it, one from Sonnet and one from Gemini Neon. Both checked the live site and the v3 preview on a phone (390) and a desktop (1280). The decision below follows reader-principles.md and AGENTS.md. It changes structure and wording only and keeps the approved look.

## Why it feels hidden (both reviews agree)

1. The phone chapter bar sits off-screen at the top of every page. Hiding it was the Phase 3 fix for the flip button sitting under the bar. It needs a better fix: the bar always shows, and the content gets room for it.
2. Pay & living and Own a home share one page and one six-tab strip, with nothing to show where one chapter ends.
3. Can I buy? has a third row of tabs below the fold: Buy or rent? · Over time · Cheaper cities · Move check.
4. Duplicate cards: My pay repeats the Pay card, and Can I buy? repeats the Buying card at its foot. In the v3 preview, Germany shows 4.8 years on the card and 4.1 years in the 1995 chart on the same screen.
5. Labels name data rather than questions: "Inflation" and "My pay".

## Structure: three chapters, two levels at most

The top bar has three chapters, always visible. On the phone it is a fixed bottom bar, visible at scroll zero. Each chapter has its own address.

- **Get a job:** Looking for work · Open jobs · Your country. No change apart from the always-visible bar.
- **Pay & living:** Pay · Prices · Rent · Move check.
  - Inflation is renamed Prices.
  - My pay becomes a "type your own pay" step inside Pay, so its duplicate card goes.
  - Move check moves here from Can I buy? It is about pay after tax and rent, not buying.
- **Own a home:** Home price & loan · Can I afford it?
  - Loan payment and Home price stay as the switch inside the card.
  - Buy or rent?, Over time and Cheaper cities become answer rows under the verdict that open on tap. No third row of tabs.
  - The repeated Buying card at the foot of Can I buy? goes.
- **Other changes:**
  - The country picker carries across chapters.
  - "Report an error" becomes a quiet link under the card, which gives the space back on desktop.

We considered and rejected Gemini's fourth "Calculators" chapter. It separates each tool from the question it answers, and the reader-principles ask for questions, not tool types.

## Baseline wording (concern 2)

Every card front shows two labelled numbers: the latest figure with its period, and the 2019 value with a word.

> Now: **41 in every 1,000** young people (15–24) are looking for work · year to Sep 2026
> In 2019: 30 · **Harder**

- Never show a bare change such as "↑ 11 since 2019". The change can stay as a small chip beside the two numbers.
- Worked examples read as an example a 15-year-old gets at once:
  - Pay: "Imagine you earned €1,000 a month in 2019. Today that pay leaves €12 more after the same bills."
  - Rent and loan: "€390 of every €1,000 of pay, up from €300 in 2019."
- "We start every country at 5 years of pay so countries compare fairly" is said once, in Details.

## Parents (concern 3)

- One switch: **Compare with: 2019 · When your parents started out (1995)**.
  - It sits in the card header on Home price, and on Prices if a long series exists.
  - It changes the card, its back and the 18-country chart together, so a country shows one value per screen.
  - On views with no long series it is greyed out, with the reason: "No official figure that far back."
- An always-visible scope line, also on the share ticket: "Home price against average pay of all workers, not only young people. Loan rates and rent not included."
- Countries whose series starts later say so: "No 1995 figure: official prices start in 2006." There is a one-tap return to 2019.
- Never imply that 1995 pay is youth pay.

## Acceptance checks (on the real page)

1. On a phone at scroll zero, every page shows the three chapter names, with no clipped tabs and no sideways scroll.
2. From the home page, a reader reaches Can I afford it? in at most two taps.
3. No screen has a third row of tabs, and each tab strip has four options or fewer.
4. Every card front shows "Now" and "In 2019" as labelled numbers, and no bare signed change.
5. The 2019/1995 switch moves the card and the chart together, so one country has one value per screen.

## Sequence

1. Build on the v3 branch, `t3/v3-genz-features`, because v3 adds Move check and the 1995 switch to this same navigation. Release v3 and the new navigation together.
2. Make a clickable preview on a local port first, for Gaurav to approve. Figma-first applies, because these are new screen structures.
3. One independent check on real phone and desktop, all 6 languages, then one fix pass, then release.
4. Risk: readers over-read "parents' era". Keep the scope line on the card and on the share ticket.
