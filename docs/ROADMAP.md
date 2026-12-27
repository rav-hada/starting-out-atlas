# Roadmap

Question: **Is starting adult life harder today than before 2019, and how?** Every chapter gives one number a reader can feel (people, money or time), then one chart, then the detail folded away.

## Phase 0 — Backbone (now)
- Astro 7 project scaffold with Tailwind 4, shadcn/ui, Observable Plot, Motion; no pages beyond a placeholder.
- Python pipeline split into one fetcher per source, writing `data/raw/` and clean tables in `data/clean/`, plus per-chapter JSON in `public/data/`.
- A shared schema for every JSON file (JSON Schema generated from Python, checked with zod in the site build).
- Tests: pipeline unit tests (pytest), schema tests (Vitest), sanity checks against known extremes (for example US youth joblessness peaked around 2010).
- `docs/sources.md`: each series, its exact dataset id, coverage, refresh cadence and the routes tested.
- CI on GitHub Actions: pipeline tests, schema check, site build. Cloudflare wrangler config present but not deployed.

## Phase 1 — The four steps (all 18 economies, equally in focus)
| Step | Reader question | Headline number | Main sources |
|---|---|---|---|
| 1. Getting a job | Can I find work at all? | Young people jobless over a year (head count, vs 2019) | ILOSTAT duration by age |
| 2. Getting a real job | Will my degree get me a graduate job? | Recent graduates per 100 in jobs that don't need a degree | NY Fed; Statistics Canada census 2021; Eurostat |
| 3. Getting paid | Is the pay enough to live on? | Rent index and youth pay index since 2019 (2019 = 100), plus cents per $1 an older worker earns | BLS, Statistics Canada, ONS, OECD CP041, Japan CPI, IBGE, MOSPI, BIS, ILOSTAT |
| 4. Getting a life | Can I move out? | Young adults living with parents (head count) | US Census AD-1, Statistics Canada census, Eurostat `ilc_lvps08` |

## Phase 2 — Beyond jobs (three chapters, proposed in review, 21 Dec)
| Chapter | Items (next) | Later | Show as |
|---|---|---|---|
| 5. Getting a home | House price to income; years to save a 20% deposit on young pay; home owners per 100 under-35s | — | Years of pay, people |
| 6. Keeping what you earn | Hours of work for a basic food and transport basket vs 2019; years of graduate pay to clear student debt | Tax and pension burden (workers per retiree) | Hours, years, people |
| 7. Getting ahead and starting a family | Wealth held by under-35s per $100 of national wealth; age at first child; childcare as months of pay | Young adults' wellbeing and loneliness; entry-level jobs exposed to AI | Dollars, years, months, people |

Sources to verify in Phase 2: OECD house price indicators and Affordable Housing Database, Federal Reserve Distributional Financial Accounts, Statistics Canada wealth accounts, OECD net childcare costs, UN World Population Prospects, NY Fed Household Debt and Credit, World Happiness Report.

**Skipped:** healthcare costs (not comparable across countries), migration of graduates (no youth series), out-earning your parents (data end with 1980s birth cohorts).

## Phase 3 — Wider and public
- 20 countries instead of 10, where coverage allows.
- Private test link (Cloudflare Access), two rounds of five reader sessions, fixes, then public launch after maintainer approval.
- Scheduled data refresh once sources and tests are stable.
