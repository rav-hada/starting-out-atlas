# Reader principles for the chart pages

Agreed 23 Dec 2026 from two independent research reports (`reader-research-one.md`,
`reader-research-two.md`), maintainer feedback, and a check of the figures in
`public/data/`. Where this file and a report differ, this file wins.

**As built, 23 Dec 2026.** Design review comments on the mockups changed four things below before approval of
the build. The sections marked *superseded* are kept only to show what was first proposed.
- **Tabs, not stacked charts.** Newest rule (24 Dec 2026): a tab may scroll; a chart is never packed to fit one screen (`docs/page-template.md`). Getting a job has Job-hunting,
  Open jobs and Your country; Getting paid has Pay, Renting, Buying, Can I buy? and Your country. In the two tools,
  explanations open behind an "i".
- **Colour by meaning.** Orange is worse for a young person, blue is better, grey is 2019 or the same.
- **Every figure says what it means to one person.** Pay in money per 1,000, rent in money per 1,000 earned,
  a home in years and months of pay, each with its 2019 value beside it. No arrows, no bare percentages.
- **China is named with the reason it is left out,** with no figure and not counted.
The page's rules are checked in `tests/e2e/layout.ts`: first row on the first screen, one left edge, at most four
text sizes, nothing under 13 px, a word limit per tab, and no sideways scroll at four sizes.

## Design review feedback
- The pages are not well aligned and have too many words. Be as clear as a newspaper chart, then
  better: stacked so it is intuitive, with no cognitive load.
- Academic charts are a source of findings, never a style to copy. Brynjolfsson's charts are
  hard for a normal person to decode too. Redraw everything from scratch.
- Credit every data source with a direct link.

## The eight principles (each can be checked yes or no)
1. **One chart, one finding, one sentence.** The heading states the finding in 14 words or fewer.
   One line under it (20 words or fewer) says who, out of whom, and which years.
2. **Data on the first screen.** The first row is visible without scrolling at 1440x900 and 390x844.
3. **Say it once.** No fact, country list or caveat appears twice on a page. No sentence repeated per row.
4. **One column.** Everything sits in one 880 px column: one left edge, at most two right edges,
   at most four text sizes, nothing under 13 px.
5. **Label the marks.** Values and names sit on the row; no legend to decode. Arrowheads show
   direction. At most two short notes on the chart. Rows are sorted by the change shown.
6. **Everyday words.** No "index", "normalized", "quintile", "exposure" or bare signed numbers.
   Write "7% more", or "59 -> 83 in every 1,000".
7. **Complete without a tap.** The default view answers the heading. Choices sit under the chart;
   a tapped row opens its one line directly beneath that row.
8. **Five-second test.** A reader new to the page can say what each chart shows after five seconds.
   If not, redraw or drop it. A caveat that changes the heading's meaning stays visible.

Word limits outside closed drawers: Getting a job 200, Getting paid 220 (measured: 570 and 941).
The numeric limits are our judgement; the research supports the direction, not the exact numbers.

## Decisions where the reports differed (*superseded where the list above differs*)
- **China is shown but not counted.** On Getting a job it is a model estimate, not a survey. On
  Getting paid it covers only state and large firms in towns. It sits under a thin line below the ten
  others, with its own label and value and no shared bar scale. Headings count ten countries.
- **Two short stacked charts on Getting paid**, one finding each, same row design. Not tabs (they
  hide the second answer), not two columns in one table (two findings at once).
- **No axis numbers** where every row already prints its values.
- **Controls below the chart**, not above.

## Getting a job: order and words (*superseded*)
1. Heading: **Young people are more likely to be job-hunting than in 2019 in 7 of 10 countries**
2. Line: **Out of every 1,000 people aged 15-24, students included: no job and looking. 2019 to 2025.**
3. Chart 1, sorted by the change. Notes: UK **biggest rise**, Brazil **biggest fall**.
4. China under the line: **Model estimate, not a survey.**
5. Choices: measure and age.
6. Heading: **In all 5 countries we can compare, more people now chase each job opening**
7. Line: **People of all ages looking for work, for every 100 job openings. 2019 to 2025.**
8. Chart 2. One line: France and Japan count differently; no count for China, India, Italy, Brazil.
9. Sources (linked), next page link, one closed drawer: How we count.

Figures behind the headings: rises in UK, Canada, France, Germany, US, Switzerland, Japan; falls in
India, Italy, Brazil. Openings: Canada, UK, Germany, US, Switzerland all up. Keep the survey-change marks.

## Getting paid: order and words (*superseded*)
1. Heading: **A year's pay buys more than in 2019 in 6 of 10 countries**
2. Line: **Average yearly pay after price rises, 2025 against 2019, each country against itself.**
3. Chart 1, sorted. Under 1% either way reads "about the same".
4. Heading: **But a home now takes more pay in 4 of 10**
5. Line: **Home prices measured in months of average pay, 2025 against 2019.**
6. Chart 2, sorted. China under the line on both charts: **State and large firms in towns only.**
7. One line for whose pay: Canada, India and Brazil are ages 25-34; the rest are all workers.
8. Choices: rent, pay and prices, other years. Sources (linked), next link, one closed drawer.

Figures: pay up over 1% in Brazil 7.2, India 5.8, US 5.4, Canada 4.6, Switzerland 3.9, Germany 2.9;
about the same in France 0.3, UK -0.7; down in Japan -1.1, Italy -4.3. Homes take more pay in
US 15.1, Japan 14.9, Switzerland 13.6, Italy 3.4. No figure is typed by hand on the site.

## Going one better than the newspaper: "Start with my country"
Both reports proposed it independently. Tap a country once and it stays marked in every chart on every
page, with one plain line about it. The page must already be complete for people who never tap. Build it
only after the simple pages are approved. The evidence for it is thin, so test it with readers.

## Brynjolfsson's work: borrow the finding, later
Source: https://digitaleconomy.stanford.edu/app/uploads/2026/08/Canaries_August2026.pdf
Not part of this redesign. It could become one US-only chart on why the first job is harder, once the
monthly data and its reuse terms are checked. Draft wording: "For every 100 workers aged 22-25 in the
jobs AI can do most of in November 2022, there were about 89 in June 2026. In other jobs, about 110."
Always beside it: US only; does not prove AI is the cause; a Danish study found almost no effect.

## Evidence we checked ourselves, and its limits
- 57% of viewing time is above the fold, 74% in two screenfuls (Nielsen Norman Group, 2018):
  120 people on a desktop-size screen, not phones.
- Removing clutter alone did not clearly improve recall (Ajani et al.); pointing at the finding did
  according to report one. So cut repetition, keep the one useful note.
- "85% never click" comes from a button on a couple of 2015 New York Times graphics. Direction only.
- Wall Street Journal: its published graphics are behind a login, so neither report studied one. We
  read interviews instead. Dona Wong, its former graphics director: start "with identifying a clear message"
  (https://review.content-science.com/data-visualization-qa-with-dona-wong-author-of-the-wall-street-journal-guide-to-information-graphics/).
  Jessica Yu, its former head of visuals: "no shame in switching to a bar chart" on phones
  (https://www.niemanlab.org/2016/03/small-screens-full-art-despite-their-size-smartphones-open-up-new-opportunities-for-interactives/).
