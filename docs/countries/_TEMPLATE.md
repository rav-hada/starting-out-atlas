<!--
HOW TO USE THIS TEMPLATE

1. Copy this file to docs/countries/<ISO3>.md, for example DEU.md. Delete every comment, including this one.
2. Replace every {placeholder}. Keep all headings, in this order.
3. Write only in your own country's file.

RULES

- Every number comes from data/clean/*.csv. Where a fact is only in a note under docs/, link the note.
  Never take a figure from memory or a news story.
- Every number says who, doing what, out of how many, in what unit, and against which year and value.
  Good: "Out of every 1,000 people aged 15 to 24 in Germany, 39 had no job and were looking for one in 2025,
  up from 30 in 2019."
  Not good: "+9 since 2019", "Index 118".
- Show results as people, money or years. Turn an index into words: "rents were 13% higher than in 2019".
- Name periods in words: "July to September 2026", "the year to September 2026", "April 2026".
- Say which ages each figure covers. Many are not 25 to 34.
- Plain English. Explain a term the first time, in a few words. No country codes or column names in the text
  (the "How to check it yourself" section is the exception).
- If there is no figure, keep the heading and say "Not covered", with the recorded reason. Never guess.
  Before saying that no source exists, two routes must have been tried and written down.
- Label estimates "estimate". Carry over every row marked not comparable.
- Do not name software assistants or models.

WHERE TO LOOK

Sources            docs/sources.md
Definitions        docs/comparability/
Newest periods     docs/v2/freshness-table.md
Pay by age         docs/v2/pay.md
Take-home pay      docs/v2/tax.md
Loan rates         docs/v2/rates.md
Licences           data/manual/source_licences.json

COUNTRY CODES (three-letter ISO3, used for both the filename <ISO3>.md and the data files)

USA   CAN   CHN   DEU   JPN   IND   GBR   FRA   ITA
BRA   CHE   IRL   AUT   NLD   ESP   PRT   SWE   POL
-->

# {Country}

*Figures as of data built on {day month year}. Each is compared with {Country}'s own 2019, in {currency name}.*

## Quick takeaway

<!-- One or two sentences a first-time reader can repeat to a friend. Say what got harder, what got easier and
what is unclear. If official pay counts disagree, do not call pay up or down. -->

{Takeaway.}

## Where the data comes from

<!-- One short table per domain. "Who it covers" must give ages and groups. "Newest" is the latest period. -->

### Pay

| What | Publisher | Who it covers | Newest | Compared with other countries? |
|---|---|---|---|---|
| Pay | {publisher, linked} | {ages, employees or all workers, average or middle value, before tax} | {period} | {Yes / No, because …} |
| Second pay count | {publisher, linked} | {who} | {period} | Used as a check |
| Living costs | {publisher, linked} | {all households, or towns only} | {period} | {Yes / No} |

{One sentence with the result in money, with both years.}

### Jobs and unemployment

| What | Publisher | Who it covers | Newest | Compared with other countries? |
|---|---|---|---|---|
| Looking for work | {…} | Ages 15 to 24, students included | {…} | {…} |
| Looking for work | {…} | Ages 25 to 34 | {…} | {…} |
| Looking for a year or more | {…} | Ages 15 to 24 | {…} | {…} |
| Not in work, education or training | {…} | Ages 15 to 24 | {…} | {…} |
| Open jobs | {…} | All ages: openings are not split by age | {…} | {…} |

{One sentence: out of every 1,000 people of which age, how many, in which two years.}

<!-- These counts are not the unemployment rate: they are out of everyone of that age. Say so. -->

### Rent

| What | Publisher | Who it covers | Newest | Compared with other countries? |
|---|---|---|---|---|
| Rent changes since 2019 | {…} | {all tenants or new leases} | {…} | {…} |
| Typical city rent | {… or "Not covered"} | {which homes, which tenants} | {…} | No: a starting figure only |

{One sentence: did rent take a bigger or smaller share of pay than in 2019?}

### Buying and mortgages

| What | Publisher | Who it covers | Newest | Compared with other countries? |
|---|---|---|---|---|
| House price changes | Bank for International Settlements, from {national source} | {whole country or which cities} | {…} | {…} |
| Home-loan rate | {…} | {new loans, fixed for how long} | {…} | {…} |
| City house prices | {… or "Not covered"} | {which homes, which cities} | {…} | No |
| Lending rules and buying fees | {… or "Not covered"} | {law or usual bank practice} | {date checked} | No |

**"Can I buy?" calculator:** {Covers this country / Does not cover this country, because …}.

{One sentence: years of pay a home takes, or the monthly loan payment against pay, in both years.}

### Tax and take-home pay

<!-- Take-home figures exist only for some countries. If not covered, keep this heading and say so. -->

{Which tax year and rules are used, for which kind of person, and what is left out. Or: "Not covered. Pay on this
page is before tax."}

| What | Publisher | Method | Tax year |
|---|---|---|---|
| Take-home pay | {…} | {tax law, official calculator or tax bands; estimate or not} | {…} |

## How fresh it is

A scheduled job checks the sources every Monday. It proposes new figures only when every test passes, and a person
approves them. How often each publisher releases is a different matter:

| Figure | Publisher releases | Updated by | Stops at, and why |
|---|---|---|---|
| {figure} | {monthly / quarterly / yearly / when rules change} | {the scheduled job / by hand} | {period and reason} |

**Saved by hand:** {list, with how often someone should do it, or "Nothing".}

## Known caveats

<!-- Plain sentences, most important first. Cover each that applies, and say what it means for the reader:
survey changes since 2019; ages or groups that differ from other countries; two counts that disagree;
city-only figures; missing years or series; estimates; licence limits. -->

- {Caveat, and what it means for you.}

**Left out of country comparisons:** {which figures, and why, or "None".}

## How to check it yourself

Run these from the project's top folder. You need Python 3.13. The first command installs what the project needs.

```sh
npm run setup          # once
npm run verify:data    # checks that the saved tables and published files match
```

Then look at the rows behind this page. `{ISO3}` is this country's three-letter code in the data.

```sh
# Pay, living costs, rent and home prices: newest rows of one measure
awk -F, '$1=="{ISO3}" && $4=="real_pay_index_2019"' data/clean/comparable_step3_paid.csv | tail -2

# Jobs
awk -F, '$1=="{ISO3}" && $4=="jobless_per_1000"' data/clean/comparable_step1_job.csv | tail -2

# Second pay count
grep '^{ISO3},' data/clean/pay_checks.csv

# Home-loan rate
grep '^{ISO3},' data/clean/mortgage_rates.csv | tail -2
```

<!-- Add one command for every other table this page uses, and remove any that return nothing. -->

A value of 118 in a column ending `index_2019` means 18% more than in 2019. The `source_id` column names the source;
its terms are in `data/manual/source_licences.json`. The `comparable` column shows 0 where a figure should not be
set against other countries.

To download every source again and rebuild (about 0.9 GB the first time): `npm run data`.

**Publisher pages:** {direct links, one per source}.
