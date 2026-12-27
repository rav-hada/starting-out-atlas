# How Starting Out Atlas works

The site asks whether starting adult life is harder today than before 2019. It compares 18 countries.
It is a static site: finished pages built ahead of time, with no database behind them. It is not publicly
launched yet.

## Four layers

```mermaid
flowchart LR
  A["Published sources"] --> B["1. Download<br/>and check"]
  H["Files saved<br/>by hand"] --> B
  B --> C["2. Clean tables"]
  C --> D["3. Data files"]
  D --> E["4. Web pages in<br/>six languages"]
```

1. **Download and check.** A small reader for each source (`pipeline/sources/`) fetches its file. A download
   is kept only if it is complete, is the right kind of file and its reader can read it.
2. **Clean tables.** The results become CSV files (plain spreadsheet text) in `data/clean/`. In tables that
   cover several countries, each row carries a three-letter country code, such as `DEU` for Germany.
3. **Data files.** The pipeline builds JSON files (structured text) in `public/data/`. Each must match a
   schema, a list of the fields and values allowed. The site checks them again, and a mismatch stops the build.
4. **Web pages.** Astro and React (web tools) build the pages in English, German, Spanish, French, Italian and Hindi.
   All languages share the data files. The files hold numbers and some English text, and the build swaps that
   text for each language's words (`src/i18n/`).

## One figure, start to finish

Out of every 1,000 people in Germany aged 15 to 24, how many had no job and were looking for one? These are
the values in the data built on 24 December 2026.

**In:** two lines from the International Labour Organization's database (ILOSTAT), in thousands of people.
The first counts those looking for work, the second everyone of that age.

```
DEU,BA:2242,UNE_TUNE_SEX_AGE_NB,SEX_T,AGE_YTHADULT_Y15-24,2025,322.484
DEU,BA:2242,POP_XWAP_SEX_AGE_NB,SEX_T,AGE_YTHADULT_Y15-24,2025,8281.724
```

**Clean table** (`comparable_step1_job.csv`): 322.484 divided by 8,281.724, times 1,000.

```
DEU,Germany,2025,jobless_per_1000,15-24,38.9,per_1000,ilostat,...
```

**Data file** (`getting-a-job.json`), in Germany's series:

```
{ "year": 2025, "value": 38.9 }
```

**Page:** Germany shows 39 in every 1,000 for 2025, against 30 in 2019.

## Alike, but separate

- **One shape.** The national comparison tables share the same columns, so one set of chart code serves every
  country.
- **Own money, own starting point.** Each country is compared with its own 2019. Money stays in local
  currency. No salary is converted with an exchange rate to rank countries.
- **Own definitions.** Each comparison row records the national definition, any adjustment, and whether the
  figure can be compared. Gaps are named, not filled: China's youth figure for work is an international
  estimate, shown but not counted. See [the definitions](docs/comparability/).

## When something fails

A monthly job runs one ordinary program (`scripts/auto_refresh.py`). No AI model takes part.

| What fails | What happens |
|---|---|
| A source behind a national table | **Each table it feeds** keeps its last good figures as a whole, for every country in it. Other tables update |
| A source for "Can I buy?" (the home-buying tool) | Only the countries it feeds keep their last good figures |
| A source with no earlier figures to keep, any test, or the build | The run fails and every data file is put back as it was |
| The run is killed halfway | The next run puts the last good set back first |

If the figures change and everything passes, the job opens a pull request (a proposed change) that a person
merges. Large or odd moves are marked "needs review". A repository setting, off unless someone turns it on,
lets a fully passing refresh go straight to the main branch. The job does not publish the website.

Not everything is automatic. India's home-loan rate is saved by hand, as are a few
other yearly items. Details: [how the refresh behaves](docs/development.md#how-the-refresh-behaves).

## Where to look

| Path | What is there |
|---|---|
| `pipeline/sources/` | One reader per source |
| `pipeline/cache.py`, `pipeline/fallback.py` | Downloads, checks and last good figures |
| `pipeline/harmonise/` | Countries on one definition |
| `pipeline/schemas.py` | Shapes of the data files |
| `scripts/auto_refresh.py`, `pipeline/refresh.py` | The monthly run and its review |
| `src/`, `src/i18n/` | The website and its words |
| `tests/` | Pipeline, site and browser tests |
| `docs/sources.md` | Every dataset and how often it changes |
