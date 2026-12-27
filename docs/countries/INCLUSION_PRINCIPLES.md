# Which countries are in, and why

Starting Out Atlas asks one question: **is starting adult life harder today than before 2019?** It looks at 18
economies: the United States, Canada, China, Germany, Japan, India, the United Kingdom, France, Italy, Brazil,
Switzerland, Ireland, Austria, the Netherlands, Spain, Portugal, Sweden and Poland.

The project is not publicly launched yet. Facts on this page are as recorded on 26 December 2026.

## Four principles

### 1. Official and openly published sources only

Figures come from statistics offices, international bodies, central banks, public registers and open data. Property
listing sites, commercial price indexes and other private portals are not used.

"Official" does not always mean "free for any use". The project records the terms of 169 data sources:

| Terms | Number of sources |
|---|---|
| Open: free to reuse, usually with credit | 113 |
| Quoted with credit: not a formal open licence | 50 |
| Non-commercial use only | 3 |
| Share-alike: reuse must carry the same licence | 2 |
| Linked only, no data republished | 1 |

The full list is in [`data/manual/source_licences.json`](../../data/manual/source_licences.json).

### 2. Anyone can rebuild the figures

The code that downloads and calculates the figures is in this repository, and needs no paid service or required key.
Every Monday a scheduled job downloads the sources, rebuilds the figures and tests the result. If figures changed and
every test passed, it proposes the change for a person to approve. It does not publish on its own.

Not everything can be downloaded by a program. India's home-loan rate, for example, is saved by hand, as are the
second pay counts of China, India and Switzerland (described below). Details: [how the refresh behaves](../development.md#how-the-refresh-behaves).

### 3. Like with like, and each country against its own past

Each country is compared with **its own 2019**. Money stays in local currency: no salary is converted to rank one
country above another. Where a country measures something differently, the difference is stated, and the figure may
be shown without being counted.

**Ages are not the same everywhere.** Ages 25 to 34 are used where an official source publishes a usable pay series
for that group. Often none does:

| Pay figure covers | Countries |
|---|---|
| Ages 25 to 34 | United States, Canada, Japan, Brazil, Sweden, India (with a warning, below) |
| Ages 22 to 29 | United Kingdom |
| Workers of all ages | Germany, France, Italy, Switzerland, Ireland, Austria, the Netherlands, Spain, Portugal, Poland, China |

Job-hunting figures are mostly for ages 15 to 24, with a 25 to 34 count for every country except China.
Definitions, country by country: [jobs](../comparability/step1_job.md), [pay, rent and homes](../comparability/step3_paid.md).

### 4. A gap stays a gap

A missing figure is not filled with a guess. An estimate is labelled as an estimate. When a survey changes so much
that new and old figures cannot be compared, the comparison with 2019 stops at the last comparable year.

Where two official counts of pay disagree about whether pay beat living costs, both are shown and the country is not
called ahead or behind.

## Eight countries that were tested and left out

Eight more countries were tested on 25 December 2026. The reasons below are everything the project recorded, in
[`docs/sources.md`, "Countries tested on 25 Dec 2026"](../sources.md#countries-tested-on-25-dec-2026).

Two terms first. **Year-or-more jobless** means people who have been looking for work for 12 months or longer.
**Two pay counts** means two separate official measurements of pay, used to check each other.

| Country | Recorded reason, word for word | What it means |
|---|---|---|
| Denmark (DK) | "break in series in 2025, the latest year; no job vacancies; the two pay counts conflict" | The 2025 figures cannot be compared with earlier ones, the test found no count of open jobs, and the two pay measurements disagree. |
| Belgium (BE) | "no 2025 second pay count; the two counts differ in sign" | The check on pay had no 2025 figure, and the two measurements point in opposite directions: one up, one down. |
| Finland (FI) | "the year-or-more jobless figure is unreliable at both ends" | Neither the 2019 starting figure nor the latest one was reliable enough to compare. |
| Czechia (CZ) | "gap in 2022; the two pay counts conflict" | A year is missing, and the two pay measurements disagree. |
| Norway (NO) | "the year-or-more jobless series is suppressed" | The long-term jobless figures are withheld, so they cannot be shown. |
| South Korea (KR) | "the year-or-more jobless series is suppressed; Korea also has no ILO count of those not in work or study" | The same, and the International Labour Organization has no count of young people who are neither working nor studying. |
| New Zealand (NZ) | "no 2025 figure for the year-or-more jobless" | The latest year was missing. |
| Australia (AU) | "no 2025 annual rent index in the routes tested" | The sources tried had no yearly measure of rents for 2025. |

**Read these reasons with care.**

- They describe what was found on one day, not a permanent verdict. A new release could change any of them.
- "Left out" does not mean a country publishes no such figure. Apart from the table above, the project recorded no
  detail of which sources were tried for these eight.
- The bar has not been even. Some included countries also have gaps: China and India have no year-or-more jobless
  series for young people, and some countries whose two pay counts disagree, such as Switzerland and India, are
  still included and shown with both.

## India: included, with limits

India is one of the 18. It comes with more warnings than most.

**What the site can say**

| Topic | Figure | Limit |
|---|---|---|
| Looking for work | Out of every 1,000 people aged 25 to 34, 37 had no job and were looking in 2024, against 47 in 2019 | Stops at 2024 |
| Pay | Employees aged 25 to 34 earned on average ₹15,232 a month in 2019 and ₹20,555 in 2024, about 2% more after living costs | Self-employed people are left out. A second official count disagrees (below) |
| Rent | Rents in towns and cities were 23% higher in 2025 than in 2019 | Not set against pay: the rent measure is not like other countries' |
| Home prices | An index of prices in several cities | Cities only, and the list of cities grew in 2022, so India is not counted |

**The limits, in plain terms**

- **The job and pay survey changed in 2025.** India's Periodic Labour Force Survey, run by the statistics ministry
  (MoSPI), was redesigned. Figures from 2025 are not compared with 2019.
- **The two pay counts disagree.** The government's Economic Survey found that salaried men earned about 6% less
  after living costs in 2023–24 than in 2017–18. It covers different people and years, so the site names both and
  calls India neither ahead nor behind.
- **No household spending survey figures yet.** MoSPI's Household Consumption Expenditure Survey 2023–24 could
  supply city rents. Its detailed files need a free login, and none have been loaded.
- **No official city house price is shown.** The National Housing Bank publishes one (called RESIDEX), but its site
  asks for written permission to reuse it. The code to read it is switched off. In the "Can I buy?" calculator, the
  reader types the price.
- **No official city rent either.** The reader types it.
- **No 2019 home-loan rate**, so loan payments then and now cannot be compared.
- **Some inputs are saved by hand**, such as the home-loan rate from the Reserve Bank of India. Some state property
  taxes are estimates and are marked so.

Consumer prices, the jobs and pay series and the home-price index are downloaded without any key or login. Details:
[India: prices, pay, rents and buying costs](../v2/india.md).

## See a country

Each country's explainer is in this folder under its three-letter code, such as `DEU.md` for Germany. See the
[country index](README.md). All follow [one template](_TEMPLATE.md). Every dataset is listed in [Sources](../sources.md).
