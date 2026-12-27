# Starting Out Atlas — development

How to rebuild the data, run the checks and keep the data current. The project overview is in the [README](../README.md).

## Set up
You need Python 3.13 and Node 24 (`.nvmrc`; 22.23.4 or newer works).
```
npm run setup    # once: .venv, Python packages, npm ci, the test browser
npm run dev      # the site, locally
```
If `node_modules` is a link to another checkout, setup leaves it alone.

## Rebuild the data
```
.venv/bin/python pipeline/build.py            # download every source into data/raw/, then build
.venv/bin/python pipeline/build.py --offline  # rebuild from data/raw/ only
.venv/bin/python pipeline/build.py --schemas  # only export schemas/*.schema.json
```
No API keys. The first online run downloads about 0.9 GB (US and Brazilian survey microdata for graduates); later runs reuse `data/raw/`. Outputs:
- `data/clean/*.csv` — one clean table per series; every number on the site comes from here.
- `data/clean/comparable_<step>.csv` — every country on one definition, with the national definition, the adjustment made and a comparable flag (`pipeline/harmonise/`, notes in `docs/comparability/`).
- `public/data/<step>.json` — one file per story step, built only from the clean tables: national detail (`series`) and the country comparison (`measures`, `compared`, `comparison`).
- `schemas/<step>.schema.json` — the shape of each step file, generated from `pipeline/schemas.py`.

Pipeline layout: `pipeline/sources/` has one module per source (World Bank, ILOSTAT, Eurostat, NY Fed, US Census, Statistics Canada, BLS and others); `pipeline/cache.py` is the shared download cache; `pipeline/tables.py` builds the clean tables; `pipeline/steps.py` builds the step files.

## Checks
```
npm run verify:data # the data-truth gate, about 2 seconds: run it after any change to data, words or charts
npm run verify      # everything below, in this order, stopping at the first failure
npm run lint        # ruff on pipeline/, scripts/ and tests/, then astro check
npm run test:data   # pytest: the pipeline, offline from tests/pipeline/fixtures, plus known-fact checks
npm run test:site   # vitest: every public/data/*.json against its schema, with zod
npm run build       # the static site, into dist/
npm run test:e2e    # browser check at five screen sizes, touch and mouse, against the built site
```
The browser check reuses a preview already running on port 4391, so make sure it serves the current build.
`PORT=<port>` picks another port. CI runs these checks on every pull request (`.github/workflows/ci.yml`).

### The data-truth gate
`npm run verify:data` needs no browser and no network. It stops, with the country, tab and language, when:
- a data file does not match the manifest, or a figure lacks one of its six fields: `period_type`, `period_label`, `is_estimate`, `is_provisional`, `unit`, `axis_baseline` (`pipeline/metric.py`);
- a period label or a mark does not agree with the figure's own quarters or with its clean table;
- a tab or the country card, in any of the five languages, calls a quarter a year, leaves out "estimate" or "provisional", or shows a period its data does not have;
- a change of 4% or less takes more than 14% of the small chart's height, or a bar does not start at 0.

It prints one row per country and saves them as `reports/country-audit-table.md`; commit that file with the data. `tests/site/verify-data.test.ts` breaks the data and the components on purpose and checks that the gate goes red. `npm run verify:data -- --public DIR` reads a broken copy from another folder.

Charts take a figure's period, marks and axis from its `metric` (`src/lib/metric.ts`), never from words typed into a component: `Row`, `ValueBar` and `ChangeBar` do not compile without one, and a missing field stops the build.

## When is a build ready?
Never because of a test count. Ready needs all of this, on the preview build that will be shown:

1. **Real engines.** The phone (390x844) and tablet (768x1024) projects run WebKit with a touch screen; a Chromium touch project and the desktop sizes run beside them.
2. **Real human input.** A control is proven by a tap or click, a drag and lift, or typing key by key, and by what the screen shows afterwards, still there once the finger has lifted (`tests/e2e/hands.ts`, `controls.spec.ts`, `touch.spec.ts`). These run with movement on, as nearly every reader has it; the other tests turn it off. `.fill()` and `.click()` are setup only and say so on the line; `tests/site/human-input.test.ts` fails otherwise.
3. **Data and verdicts.** Each series is frozen and checked against a second official source where one exists, and no country gets two different colours or verdicts on different tabs. A disagreement that needs a choice goes to the maintainer; data is never swapped silently.
4. **Layout geometry** at 390, 768 and 1280: no sideways scroll, no clipped text in any language, shared left and right edges, chart columns that keep their proportions.

Then:
- **Fail first.** Every fix and every new behaviour test is run once with the behaviour broken, and the failure is kept.
- **Walk the live build** at 390, 768 and 1280: tap, drag and lift every control, and look at the layout.
- **A real finger on an iPhone simulator** for sliders, scrolling over charts and typing with the on-screen keyboard. Emulators cannot prove these: Playwright has no touch drag for WebKit (those drags are events made in the page), its WebKit leaves a mouse behind after a tap, it shows no on-screen keyboard and it cannot open a list's picker.

## Memory
`MEMORY.md` is the short cold-start index for a fresh session, derived from `state/episodes.jsonl` by a memory tool kept outside this repository; set `MEMORY_DREAM_BIN` to its path. Log what changed with its `set`, `add` or `retire`, then run `dream --apply`; never edit `MEMORY.md` by hand. Pytest checks its format and the cold-start questions in `state/memory_eval_questions.json` everywhere, and runs the read-only `dream --check` drift gate when `MEMORY_DREAM_BIN` is set (not on CI). A full `pipeline/build.py` run then ends with a `dream --apply` that never fails the build; with the variable unset the step is skipped silently.

## Automatic refresh
`npm run refresh-data` downloads every source, rebuilds, reviews the changes and runs every check. Options: `-- --dry-run`, `-- --skip-browser`, `-- --discard-raw`. `.github/workflows/refresh-data.yml` runs it every Monday and on demand, and opens a pull request only when every check passes; it never pushes to `main`. A failed run changes no data. Files saved by hand go in with `npm run refresh:local -- --add <file>`, through the same checks. The workflow does not deploy the site: that needs maintainer approval (AGENTS.md rule 7). Details: [how the refresh behaves](#how-the-refresh-behaves).

## How the refresh behaves
`npm run refresh-data` starts `scripts/auto_refresh.py`. The overview is in [ARCHITECTURE.md](../ARCHITECTURE.md).

```
npm run refresh-data                # the full run (first time downloads about 0.9 GB)
npm run refresh-data -- --dry-run   # the plan only: no network, writes nothing
npm run refresh:offline             # from the saved downloads
npm run refresh:check               # how fresh each source is
npm run refresh-data -- --skip-browser --discard-raw
                                    # no browser tests; download into a temporary folder, deleted after
```

A run takes a lock and copies `data/clean/`, `public/data/`, `schemas/` and `dist/`; downloads and rebuilds; reviews every published figure against the one before; then runs pytest, vitest, `astro check`, the site build and the browser tests, in that order. Sources are fetched several at once, at most two requests to one server. A file the publisher says is unchanged is not downloaded again.

| Outcome | Meaning |
|---|---|
| `no_change` | the sources said nothing new |
| `updated` | new figures, every check passed |
| `held` | new figures that a person should look at first |
| `failed` | a step failed; no data changed |

The report is `state/refresh/latest.md` and `latest.json`. Each run keeps its log in `state/refresh/runs/`; the newest 30 are kept.

### When a source is down
"Down" includes: refused, busy, no answer, a cut-off file, or a web page sent in place of data.

1. Busy servers and broken connections get three tries with a pause. A server's Retry-After header is followed, up to 2 minutes. A refusal is not retried.
2. Limits: 20 s to connect, 120 s without data, 15 minutes per file in all. A server that has cost 10 minutes of failures gets no more requests in that run.
3. A download replaces the saved copy in `data/raw/` (not in git) only if it is the right kind of file, is complete, and its reader accepted it.
4. The saved copy is used if there is one. If not, the last good table or rows in `data/clean/` stay. With `--discard-raw` (which the scheduled run uses) there are no saved copies. If there is nothing to keep, the run fails.
5. National tables (including `comparable_step1` to `comparable_step4`) are kept as whole tables. "Can I buy?" tables are kept country by country.
6. The summary names the source and the reason, and the run exits with code 2. After three runs in a row, the change is also held for review.

The German loan rate has a second route (Bundesbank), and so do the BIS house prices (a bulk file). The summary says when one was used.

### What holds a change for review
- a past value moves more than 15%, or a new year is more than 50% from the year before;
- a loan rate moves more than 1.5 points, or a tax rate more than 5 points;
- a home price, rent or pay figure moves more than 25% to a new period;
- a country, city, rent or published value disappears, or a period goes backwards;
- most values of one series move the same way at once;
- a source has failed three runs in a row.

The other checks: `pipeline/cache.py` rejects error pages and empty or cut-off files; each reader rejects a changed file layout; the schemas reject wrong types, impossible values and unknown fields. A text in the data that a language has no words for also stops the build.

### A run that stops halfway
- Each file is written whole or not at all: a temporary file is flushed to disk, then swapped in.
- On a failed step, a crash, Ctrl-C or a cancelled job, the runner puts `data/clean/`, `public/data/`, `schemas/` and `dist/` back, including removing files the run added.
- Killed outright (`kill -9`, power cut): the next run sees `state/refresh/in_progress.json` and puts the last good set back before doing anything else. What the killed run left is kept in `state/refresh/interrupted/`, so data edits you made by hand in between are there too.
- A lock stops a second run. The system releases it when the holding processes end.
- A second run on the same downloads changes nothing. A data file's `built` date is the day its figures last changed.

| Exit code | Meaning |
|---|---|
| 0 | fine |
| 1 | the runner itself broke; data put back |
| 2 | a person should look: held, failed, a source failed or is overdue, a hand-saved file is missing, or another run is active |
| 130 | stopped by Ctrl-C or a signal; data put back |

### What is not automatic
The refresh keeps the last figures for these and reports them when they are due. Each entry in `data/refresh_schedule.json` says what to do (`hand`).

| What | Why a person is needed |
|---|---|
| India's home-loan rate | the Reserve Bank's spreadsheet is behind a browser check; saved by hand |
| Second official pay counts, how inflation is made | read by hand from published pages |
| Bank lending rules, buying costs, India's income tax bands | laws and guidance, written into the code |
| New years of survey microdata (US CPS, Canada LFS, Brazil PNAD) and censuses | files are listed by year in the code |
| Japan (yearly job and pay tables), China (yearly wage release) | each year has its own file address |
| US Census city figures, Swiss rents | the year or edition is written into the code |
| Scotland's tax bands, India's price index after 2026 | the year is written into the code |

### The scheduled run
`.github/workflows/refresh-data.yml` runs every Monday at 06:17 UTC, and on demand (Actions, "Refresh data", "Run workflow"; tick `dry_run` for the plan only).

| Outcome | What the workflow does |
|---|---|
| `no_change` | nothing (an issue if a source failed or needs attention) |
| `updated`, `held` | pushes a `data-refresh/<date>-<run>` branch and opens one pull request; an older open one is closed |
| `failed` | changes no data, opens or comments on an issue, marks the run red |

The workflow never pushes to `main`. A pull request opened by the workflow does not start the CI checks again (a GitHub rule); its text links the run where they passed. If Actions may not open pull requests, an issue names the branch.

The optional free secret `BLS_API_KEY` raises the download limit for US price data. A local monthly job for macOS is in `scripts/launchd/`, not loaded: [REFRESH_CADENCE.md](REFRESH_CADENCE.md). GitHub switches off scheduled workflows in a public repository after 60 days without activity.

### Data files and limits
| File in `public/data/` | Built from | Main sources |
|---|---|---|
| `getting-a-job.json` | `comparable_step1_job.csv` | ILOSTAT, Japan's statistics bureau, Eurostat, job-opening surveys |
| `getting-a-real-job.json` (no page yet) | `comparable_step2_real_job.csv`, US and Canadian graduate tables | survey microdata, New York Fed |
| `getting-paid.json` | `comparable_step3_paid.csv`, rent tables | OECD, ILOSTAT, World Bank, BIS, national price offices |
| `getting-a-life.json` (no page yet) | `comparable_step4_life.csv`, `living_with_parents.csv` | censuses, US Census, Eurostat, ONS |
| `home-affordability.json` | `home_*.csv` | central banks, Land Registry, ONS, OECD, GOV.UK, Census, HUD, German valuation boards, Deutschlandatlas and others |
| `price-checks.json` | `inflation_*.csv`, `pay_checks.csv` | national offices and IMF reports, read by hand |

- Publishers revise past figures. The review lists revisions; it cannot tell a correct one from a wrong one.
- A wrong figure that stays inside every limit above would pass. The pull request is where a person sees it.
- A few tests name which countries fall in which group (for example, where two pay counts differ). When a new year moves one, the run fails, changes nothing, and a person confirms the new grouping.

## The site's public address
`astro.config.mjs` reads `SITE_URL`. With it, each page gets a canonical link, and the `og:url` and `og:image` (share picture) addresses are absolute:
```
SITE_URL=https://example.org npm run build
```
Unset, the canonical link and share picture's address stay root-relative and `og:url` is left out, which is safe for local work. Pages are indexable, and `/robots.txt` and `/sitemap.xml` are built; a build with `PUBLIC_NOINDEX=1` adds `noindex`, omits `Sitemap:` from `/robots.txt`, and closes crawling (for a preview). A value that is not an `http(s)` address stops the build. For GitHub builds, set it as the repository variable `SITE_URL`. Nothing is deployed yet.

### Deploying to Cloudflare
`public/_headers` is copied into `dist/_headers` by Astro and applies security headers (including CSP covering Turnstile, inline Astro scripts/styles, `data:`/`blob:` images, and self-hosted fonts) and cache rules to both deployment options below.

**Option 1 — Cloudflare Pages (pure static deploy):**
- Build command: `npm run build`; output directory: `dist`; Node version: 24 (`.nvmrc`).
- Production environment variables: set `SITE_URL` to the production `https://` origin and leave `PUBLIC_NOINDEX` unset.
- Preview environment variables: set `PUBLIC_NOINDEX=1` so preview builds emit `noindex` and omit `Sitemap:` from `/robots.txt`. Do **not** set `SITE_URL` to `CF_PAGES_URL` — it is a per-commit preview URL, not the canonical production origin.
- Leave `PUBLIC_TURNSTILE_SITE_KEY` unset on pure static Pages; without the Worker function, the feedback form reports that sending is not connected.

**Option 2 — Cloudflare Workers with Static Assets + `POST /api/feedback`:**
- Uses `wrangler.jsonc`, serving `dist/` (preserving `dist/_headers` and localized `404.html` via `not_found_handling: "404-page"`) and running `functions/worker.ts` on `/api/*`.
- Set `SITE_URL` when building production assets (and `PUBLIC_NOINDEX=1` only on preview builds).
- To enable reader feedback, set `PUBLIC_TURNSTILE_SITE_KEY` at build time and configure the three Wrangler secrets documented in [feedback.md](feedback.md) (`GITHUB_TRIAGE_TOKEN`, `GITHUB_TRIAGE_REPO`, `TURNSTILE_SECRET_KEY`). Keep `observability.enabled` and `logpush` set to `false`.

## Reader feedback and the feed
One server function, `POST /api/feedback`, turns a reader's message into an issue in a private repository. What is kept and how to set it up later: [feedback.md](feedback.md). `npm run dev` and `npm run preview` do not run it.

`/rss.xml` is written by the build from `src/lib/updates.ts`: add an entry at the top when something a reader would notice changes. Without `SITE_URL` it carries no address of the site's own.

## Site
Astro 7, React 19, Tailwind 4 and zod; the charts are our own SVG pieces (`src/components/Chart.tsx`). Node ≥ 22.23 (`.nvmrc`). The home page is Step 1, getting a job, for all 18 economies. Colours and fonts are listed in `design.tokens.json` (8 px grid); the colours and motion timings are in `src/styles/global.css`, and `docs/page-template.md` says when to use each. `wrangler.jsonc` is ready for Cloudflare Workers static assets and the feedback function; nothing is deployed.

The first prototype page and its data file are kept in `archive/prototype-v0/` for reference only.
