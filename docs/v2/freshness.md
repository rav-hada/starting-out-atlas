# Latest figures: the rule (26 December 2026)

Owner's request: show the newest official figure of every series. No date caps of our own; nothing extrapolated.

**What was wrong.** Monthly and quarterly series were averaged into whole calendar years and an unfinished year was dropped,
so everything stopped at 2025 although the publishers had 2026.

**The rule.** For a monthly or quarterly series, "now" is the mean of its newest four quarters in a row (twelve months for a
monthly series, cut to whole quarters), set against the 2019 average. Four quarters hold each season once, so no seasonal
adjustment is needed and a part of a year is never set against a whole one.

- In a step file this is one more point: `year` = the year of the last quarter, `through` = "2026-Q3" (the last quarter). It
  replaces a calendar-year point of the same year. If the last quarter is a Q4, the calendar year is the same thing and
  `through` still says so. Annual series carry `through` = the period the publisher names: "2025", "2026-04" for an April survey.
- Clean CSV: a column `through` with the same text. Calendar years before stay as they are.
- A window never mixes two surveys: if the source changes inside it (Poland's jobless count, third quarter of 2026), or an
  unlinked break falls after 2019, the series ends before that.
- Four quarters must be consecutive. A gap means the newest complete run of four.
- **A period nobody collected** (United States, October 2025, government shutdown) breaks every four-quarter run for a year. Then
  the window is the whole quarters after the gap, at least two, set against the *same quarters* of 2019: "2026-Q1/2026-Q3" against
  January-September 2019. Seasons still match and nothing is filled in. `through` is "2026-Q3" and a second field `since` is
  "2026-Q1"; the page says "January to September 2026". It goes back to four quarters as soon as four exist.
- The mean of the four quarters of 2019 must match the annual 2019 figure in use within 2%; otherwise use the quarterly 2019 as
  the base of a quarterly series and say so in the adjustment note.

**Ratios use matching periods.** Rent, prices, loan payment or living costs are set against pay of the same window. A ratio's
`through` is the earlier of its two parts, and both parts are averaged over that same window. This year's rent is never set
against last year's pay. An index on its own (living costs, rents, home prices, loan rate) runs to its own newest quarter.

**A pay survey of one month** (United Kingdom, April; Japan, June). Every cost set against it (living costs, rent, home
price, loan payment) is the four quarters up to the last quarter finished by the end of the survey month, in the survey's
year and in 2019: the year to March for April (2019 base: April 2018 to March 2019), the year to June for June (July 2018 to
June 2019). This holds for every year of the ratio, not only the newest, so both sides cover the same number of years from the
same point of the year. An index on its own keeps the calendar-2019 base. Sweden's salary survey is measured in different
autumn months by sector, so its ratios stay on calendar years.

**The parts of a ratio.** Every ratio point carries the two figures it divides: `pay_index` and `cost_index` (each 2019 = 100
over the matching window) and `base_through`, where the 2019 window ends ("2019" is the calendar year, "2019-Q1" the year to
March 2019). Real pay x `cost_index` = `pay_index`; a squeeze x `pay_index` = `cost_index`. A page that prints pay and costs
beside a ratio takes them from these fields, not from the index series, whose periods can differ.

**Pay.** The first count of a country stays the young-adult series (25-34 or 22-29) where one exists, to its own newest date;
a quarterly one is used where the same survey publishes it (US Current Population Survey). Where the first count is all ages
from a yearly source, an official quarterly or monthly index that covers 2019 to now without an unlinked break takes its place
(Eurostat labour cost index, wages; national pay index elsewhere) and the yearly source becomes the second count. The second
count of the young-adult countries is the official quarterly or monthly all-ages index, to its newest quarter.
A provisional official figure may be used and is marked provisional (UK earnings survey, April 2026).

**On the page** each row and card says its own period ("July-September 2026", "year to September 2026", "April 2026", "2025"),
and `docs/v2/freshness-table.md` (written by the pipeline) lists for every series and country the newest period, the
publisher's rhythm, and why it stops there.

**India.** The labour survey restarted in January 2025, so nothing after 2024 is set against 2019. Its newest quarter may be shown
as a level of its own, marked "new survey, not comparable with 2019". Microdata results enter as a small versioned summary
file of medians (`data/manual/mospi_summary/<survey>-<version>.json`: figures, sample sizes, survey, script version, file
digests; never records), made on the owner's machine. The scheduled refresh reads that file only, so it needs no login.
