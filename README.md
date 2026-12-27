# Starting Out Atlas

*The Open Data Atlas of Starting Out*

**Is starting adult life harder today than before 2019?**

**[Read the one-page summary](EXECUTIVE_SUMMARY.md)**: the findings, why to trust them and how they stay current. Code: [rav-hada/starting-out-atlas](https://github.com/rav-hada/starting-out-atlas).

This project is for young adults, recent graduates and their parents. It uses public data to look at finding
work, pay, prices and homes in 18 economies: the United States, Canada, China, Germany, Japan, India,
the United Kingdom, France, Italy, Brazil, Switzerland, Ireland, Austria, the Netherlands, Spain, Portugal, Sweden
and Poland. Each one is compared with its own 2019, in people,
money and time. The site is built in English, German, Spanish, French, Italian and Hindi.

To run the site on your own computer, see [Quick start](#quick-start).

## What is on the site

| Page | Tab | What it shows |
|---|---|---|
| Getting a job | Looking for work | How many young people in every 1,000 are looking for work, in 2019 and now |
| | Open jobs | How many people are looking for every 10 open jobs |
| | Jobs in your country | Head counts for one country, against 2019 |
| Getting paid | Pay | Whether pay kept up with living costs |
| | Inflation | What the same living costs now, and what each country's price figure counts |
| | Renting | Rent compared with pay |
| | My pay | Whether your own pay kept up |
| | Buying | Years of pay that a home takes |
| | Can I buy? | Whether a pay, savings and price you type can buy a home in a real city (Germany, United Kingdom, United States, Switzerland, India) |

Some tabs use one example person with round, made-up amounts in each country's own currency. The changes
applied to those amounts are the official figures.

The story has four steps. Two have pages so far.

| Step | Question | Status |
|---|---|---|
| 1. Getting a job | How many young people are looking for work? | Built |
| 2. Getting a real job | Are graduates in jobs that need their degree? | Data only, no page yet |
| 3. Getting paid | Has pay kept up with prices, home prices and rent? | Built |
| 4. A life of your own | How many adults aged 25 to 34 live with their parents? | Data only, no page yet |

Not every economy has every figure.

## Where the numbers come from

| Topic | Main sources |
|---|---|
| Looking for work | ILOSTAT (the International Labour Organization's database), Eurostat |
| Open jobs | US BLS, Statistics Canada, UK ONS, Eurostat, Japan's labour ministry |
| Pay | OECD, ILOSTAT, China's National Bureau of Statistics; second counts from national offices |
| Living costs | World Bank consumer price index, US BLS |
| Rent | National statistics offices and the OECD |
| Home prices | Bank for International Settlements |
| City prices, rents, loans, tax | US Census Bureau and HUD, German valuation boards and Deutschlandatlas, Land Registry and ONS, Swiss city and federal offices, National Housing Bank (India), central banks, OECD, government tax pages |
| Graduates | New York Fed, Statistics Canada |
| Living with parents | US Census Bureau, Statistics Canada, Eurostat |

The exact dataset, coverage and update rhythm of every series are in [docs/sources.md](docs/sources.md).

## How the numbers are kept honest

- **Official open data only**: statistics offices, central banks, public registers and open data. Each source's
  licence is recorded in `data/manual/source_licences.json`; some are not open licences, and `CREDITS.md` says which.
- **One source per series**, named on the page.
- **Definition differences are stated.** Where a country measures something differently, it is marked as not
  comparable ([definitions by step](docs/comparability/)).
- **Missing stays missing.** A country without a comparable figure is not given a stand-in that counts.
  Where an estimate is shown, it is labelled as one.
- **No salary is converted** to another currency to rank countries.
- **No statistic is typed into a page by hand.** Figures come from the pipeline. A few published files that a
  script cannot fetch are saved by hand in `data/manual/` and go through the same pipeline.
- **Refreshes are checked.** A scheduled GitHub workflow re-downloads the sources every Monday, runs
  the tests and opens a pull request for a person to merge. Large or suspicious changes are marked for review.

## How it is built

```
official source
  -> pipeline/ (Python) downloads and cleans it
  -> data/clean/*.csv      one table per series
  -> public/data/*.json    one file per topic, checked against schemas/
  -> Astro + React         static pages in dist/, in six languages
```

How it works, with a diagram: [ARCHITECTURE.md](ARCHITECTURE.md).

## Project layout

| Path | What is there |
|---|---|
| `pipeline/` | Fetching, cleaning and checking the data |
| `data/` | Clean tables, hand-saved files and the refresh schedule |
| `schemas/` | The shape of each published data file |
| `public/` | Published data files and fonts |
| `src/` | The website |
| `scripts/` | Refresh runner and the macOS schedule |
| `tests/` | Pipeline, data-file and browser tests |
| `docs/` | Documentation and decisions |

## Quick start

You need macOS or Linux, [Python](https://www.python.org/) 3.13 and [Node.js](https://nodejs.org/) 24
(22.23.4 or newer works). No API keys are needed.

```
npm run setup      # install everything, once
npm run dev        # run the site locally while editing
npm run verify     # lint, tests, build and browser tests
npm run build      # build the site into dist/
npm run preview    # serve the built site
```

A build for a public address needs `SITE_URL` ([the site's public address](docs/development.md#the-sites-public-address)); local work does not.

The data is already in the repository, so you do not need to download anything to see the site. Rebuilding it
from the sources (`npm run data`) downloads about 0.9 GB the first time.

## More documentation

- [Development: data rebuild, checks, automatic refresh](docs/development.md)
- [Architecture](ARCHITECTURE.md)
- [Sources](docs/sources.md) and [how countries are made comparable](docs/comparability/)
- [Country-by-country methodology and data flows](docs/countries/README.md)
- [Refresh cadence](docs/REFRESH_CADENCE.md)
- [Page rules](docs/page-template.md)
- [Decisions](docs/DECISIONS.md) and [roadmap](docs/ROADMAP.md)

## Acknowledgements

This project exists because people count things carefully and publish what they find. Thank you to ILOSTAT, the
World Bank, the OECD, Eurostat, the Bank for International Settlements, the statistics offices and central banks of
the countries covered, and the other publishers whose figures it uses, and to the researchers and the authors of the
open-source software and typeface behind the pages. Every one is listed, with its terms, in [CREDITS.md](CREDITS.md).
None of them endorses this project.

## Licence

The source is available to read and reuse. It is free for learning, education, personal and other non-commercial
use, with credit. Any commercial use needs Gaurav Hada's prior written approval.

| What | Terms |
|---|---|
| Program code | [PolyForm Noncommercial 1.0.0](LICENSE) |
| The project's own text, charts and compiled datasets | [CC BY-NC 4.0](LICENSE-CONTENT) |
| Source data from publishers | Each publisher's own terms, listed in [CREDITS.md](CREDITS.md). Some restrict reuse |
| Typeface and other third-party software | Their own licences |

To credit the project, copy this line:

```
Starting Out Atlas, © 2026 Gaurav Hada, used under CC BY-NC 4.0.
```

To ask for approval for commercial use, open a GitHub issue on this repository and say what you want to use and how.
