# Japan (JPN)

*Figures as of data built on 27 December 2026. Each is compared with Japan's own 2019, in yen, unless another year is named.*

[Country index](README.md) · [Inclusion principles](INCLUSION_PRINCIPLES.md)

## Quick takeaway

In the year to September 2026, 25 out of every 1,000 people aged 15 to 24 in Japan had no job and were actively looking for one (up slightly from 23 in 2019), and 32 out of every 1,000 aged 25 to 34 were looking (up slightly from 31 in 2019). Whether pay buys more or less than in 2019 is **split**: annual full-time pay for ages 25 to 34 in private firms of 10+ staff bought about 1% more in the year to June 2025 (within the 1% flat tolerance), while the all-ages monthly labour survey bought about 2% less in the year to September 2026. All-tenant rents took about 10% less of a 25 to 34 year old's pay in the year to June 2025 than in the year to June 2019 (an estimate), while national house prices rose about 12% faster than pay over the same window (no open mortgage-rate series is available).

## End-to-end data flow

```mermaid
flowchart LR
  subgraph Sources["Official agencies & series"]
    S1["Statistics Bureau LFS Detailed I-2, I-5 & III-3 (e-Stat)"]
    S2["MHLW Hello Work e-Stat 00450222 table 1 (openings ratio)"]
    S3["MHLW BSWS table 1 (e-Stat 00450091, June 25-34 & under 25)"]
    S4["MHLW Monthly Labour Survey e-Stat 000032189777 (real wage check)"]
    S5["OECD DSD_EARNINGS AGE_WAGE_GAP (full-time 15-24 vs 25-54)"]
    S6["OECD DSD_PRICES CPI _T (Statistics Bureau national CPI)"]
    S7["Statistics Bureau CPI house rent zmi2015aa & zmi2020aa"]
    S8["BIS WS_SPP Q.N.628 (MLIT national house prices)"]
    S9["Statistics Bureau ESS 2022 table 15 & Census 2025 table 13-2"]
  end

  subgraph Pipeline["Pipeline scripts & clean tables"]
    P1["estat_japan.py, job_openings.py -> step1_job.py"]
    P2["estat_bsws.py, youth_pay.py, oecd_earnings.py -> step3_paid.py"]
    P3["pay_second.py & price_checks.py (price_checks.json)"]
    P4["oecd_cpi.py, japan_cpi.py, bis_rpp.py -> step3_paid.py"]
    P5["estat_jp.py, estat_census.py -> step2_real_job.py, step4_life.py"]
    C1["comparable_step1_job.csv"]
    C2["comparable_step3_paid.csv, youth_pay_annual.csv, home_pay.csv"]
    C3["pay_checks.csv, inflation_methods.csv, inflation_counts.csv"]
    C4["comparable_step2_real_job.csv, comparable_step4_life.csv"]
  end

  subgraph Views["Published JSON & site views"]
    J1["getting-a-job.json -> Jobs /"]
    J2["getting-paid.json & price-checks.json -> Pay, Inflation, Rent, Buying /getting-paid/"]
    J3["Can I buy? /getting-paid/#can-i-buy (whole country, typed price and rate)"]
    J4["getting-a-real-job.json & getting-a-life.json (data-only)"]
  end

  S1 --> P1
  S2 --> P1
  P1 --> C1
  C1 --> J1
  S3 --> P2
  S5 --> P2
  S4 --> P3
  S6 --> P4
  S7 --> P4
  S8 --> P4
  P2 --> C2
  P4 --> C2
  P3 --> C3
  C2 --> J2
  C3 --> J2
  P4 -.-> J3
  S9 --> P5
  P5 --> C4
  C4 --> J4
```

*`sources.json` records licence terms and dataset metadata for every source ID above. Japan has no open home-loan rate, so it is absent from `mortgage_rates.csv` and `home_rates.csv`; its city prices and rents for "Can I buy?" are in `home_prices.csv` and `home_rents.csv`.*

## Metric-by-metric methodology & source rationale

### 1. Jobs (Step 1: `getting-a-job.json`)

- **Looking for work, aged 15–24 (`jobless_per_1000`, `jobless_people`):** Statistics Bureau of Japan Labour Force Survey (`estat_japan`, detailed tabulation `I-2` quarterly / `I-5` yearly, ILO past-month search basis from 2018). Head count: `280,000` in 2019 and `290,000` in the year to September 2026 (published in steps of `10,000`). Rate per 1,000 aged 15–24: `23.0` in 2019 and `25.0` in the year to September 2026.
- **Looking for work, aged 25–34 (`jobless_per_1000_25_34`, `jobless_people_25_34`):** Same detailed tabulation `I-2` / `I-5`. Head count: `400,000` in 2019 and `420,000` in the year to September 2026. Rate per 1,000 aged 25–34: `30.9` in 2019 and `32.3` in the year to September 2026.
- **Looking for a year or more (`long_jobless_people`, `long_jobless_per_1000`):** Detailed tabulation `III-3` (sum of "1 to less than 2 years" and "2 years or more"). Head count: `50,000` in 2019 and `50,000` in the year to September 2026 (`4.11` to `4.30` per 1,000 aged 15–24).
- **Not in work, education or training (`neet_per_1000`):** Derived by this project from detailed tabulation `I-2` / `I-5` (unemployed or outside labour force and not attending school; training outside school not separated, `estimate=1`): `59.2` per 1,000 aged 15–24 in 2019 and `62.4` in the year to September 2026.
- **Open jobs (`seekers_per_100_openings`, `comparable=0`):** Ministry of Health, Labour and Welfare (`mhlw_openings`), e-Stat `00450222` table 1 (employment referral statistics at public Hello Work job centres, all ages, new graduates excluded, part-time included). Stored as `100 ÷ active openings-to-applicants ratio`: `62` registered seekers per 100 openings in 2019 and `84` in the year to September 2026.
- **Pipeline modules & windowing:** `pipeline/sources/estat_japan.py` and `pipeline/sources/job_openings.py` feed `pipeline/harmonise/step1_job.py` → `data/clean/comparable_step1_job.csv`. "Now" is the four-quarter average ending September 2026 (`2026-Q3`).
- **Why chosen over alternatives:** `ILOSTAT` `BA:259` matches Japan's basic tabulation (past-week search, e.g. `359,000` vs `400,000` at ages 25–34 in 2019), stops long-term duration in 2017, and yields about half the NEET rate (`31` vs `59` per 1,000 in 2019, likely omitting young people keeping house — unverified). Long-run tables `lt56`/`lt57` lacked age splits, and e-Stat's API requires an appId; direct e-Stat Excel file downloads work keyless. For openings, the JILPT copy was replaced on 25 December 2026 because its terms prohibit copying (`docs/comparability/step1_job.md`, `docs/sources.md`).

### 2. Pay (Step 3: `getting-paid.json` & `price-checks.json`)

- **Primary pay series (`nominal_pay_index_2019`, `real_pay_index_2019`):** MHLW Basic Survey on Wage Structure (`estat_bsws`, BSWS, e-Stat `00450091`, June survey, **mean** gross annual pay = June pay × 12 + bonuses, full-time employees aged 25–34 at private firms with 10+ regular employees). **¥4,275,827** in 2019 (ministry's re-worked 2019 on the 2020 method) and **¥4,765,003** in 2025 (`nominal_pay_index_2019 = 111.44`, about 11% higher). Against consumer prices over the matched June-to-June year (`110.67`, year to June 2025 vs year to June 2019), real pay is **`100.70`** (about 0.7% higher — within ±1%).
- **Second pay check (`data/clean/pay_checks.csv`):** MHLW Monthly Labour Survey (`mhlw_wages`, e-Stat `statInfId=000032189777`, all ages, real wage index). Year to September 2026 against 2019: `101.19` to `99.12`, giving **`97.95`** (about 2% less after prices).
- **Dual-count verdict (`src/lib/verdict.ts`, ±1% rule):**
  - *Pay vs living costs:* Primary June-2025 BSWS (`100.70`, `same`) disagrees with the all-ages Sep-2026 Monthly Labour Survey (`97.95`, `down`) by `2.75` points (`> 2.0`), triggering a **split** verdict (grey) on Pay.
  - *Rent vs pay:* Primary (`90.32`, year to June 2025) and check (`91.20`, year to Sep 2026) both sit >1% below 100 → **agree**, rent took a smaller share of pay.
  - *Buying:* No loan rate exists, so `verdict.ts` uses price-only `housing_squeeze_index_2019` (`112.14`, group **`noRate`**, worse).
- **Young-worker pay ratios (`comparable_step3_paid.csv`):** BSWS table 1 (`000040420843`, `000040421212`, June regular pay without bonuses/overtime, under 25 vs 25+, full-time + short-time weighted by head count, `estimate=1`): `64.1` yen per 100 yen in 2019 and `67.2` yen in 2025 (`youth_pay_index_2019 = 116.69`). OECD `DSD_EARNINGS@AGE_WAGE_GAP` (full-time 15–24 vs 25–54): `60.2` yen in 2019 and `62.0` yen in 2022.
- **Pipeline modules:** `pipeline/sources/estat_bsws.py`, `pipeline/sources/youth_pay.py`, `pipeline/sources/oecd_earnings.py`, `pipeline/sources/pay_second.py`, `pipeline/harmonise/step3_paid.py`, `pipeline/price_checks.py`.
- **Why chosen over alternatives:** `ILOSTAT` publishes no Japanese 25–34 monthly pay series (`docs/comparability/step3_paid.md`). BSWS replaced OECD all-ages wages on 25 December 2026 to capture ages 25–34 directly; e-Stat file downloads bypass the API appId requirement.

### 3. Inflation (Step 3: `getting-paid.json` & `price-checks.json`)

- **Series & endpoint:** OECD `DSD_PRICES` (`oecd_cpi`, Statistics Bureau national monthly CPI `_T`, households of two or more people).
- **Period & windowing:** Matched to BSWS June pay for real-pay ratios (`110.67`, year to June 2025 vs year to June 2019). Standalone 2025 annual average: `111.93`. Four quarters to September 2026 (`2026-Q3`): `113.29` (about 13% higher than 2019).
- **Owner-occupied housing, IMF mark & `inflation_counts.csv`:** Counts rent and **imputed rent** (`as_if_rented`, what owners' homes would rent for). Leaves out buying a home, home-loan interest, public health insurance, and **single-person households** (basket covers two-or-more-person households only). **IMF Data Adequacy mark: A** (Article IV report, April 2026, page 73).
- **Pipeline modules:** `pipeline/sources/oecd_cpi.py`, `pipeline/harmonise/step3_paid.py`, `pipeline/price_checks.py`.
- **Why chosen over alternatives:** OECD monthly CPI replaced annual World Bank CPI in Step 3 for quarterly and June-to-June window alignment.

### 4. Rent (Step 3: `getting-paid.json`)

- **Rent index (`rent_index_2019`):** Statistics Bureau CPI house rent (`japan_cpi`, *家賃*, `zmi2015aa.csv` spliced onto `zmi2020aa.csv` at 2020, monthly, all tenants, `estimate=1`, `comparable=1`). Year to June 2025 vs year to June 2019: `100.66`. Full year 2025: `100.85`. Four quarters to September 2026: `101.20` (about 1% higher than 2019).
- **Rent-to-pay squeeze (`rent_squeeze_index_2019`):** Stops at **year to June 2025** (`2025-Q2`) to match BSWS pay: `90.32` (about 10% smaller share of pay than in the year to June 2019, `estimate=1`, `comparable=1`).
- **City rents:** **Not covered** (none loaded, and no search for Japanese city rent levels is recorded in the repository).
- **Pipeline modules:** `pipeline/sources/japan_cpi.py`, `pipeline/harmonise/step3_paid.py`.
- **Why chosen over alternatives:** No alternative source comparison is recorded in the repository for Japanese rent indices or city rents.

### 5. Home prices, mortgages & "Can I buy?" (`getting-paid.json`)

- **House price index (`house_price_index_2019`):** Bank for International Settlements (`bis_rpp`), `WS_SPP Q.N.628` (from Japan's Ministry of Land, Infrastructure, Transport and Tourism, national, all dwellings, quality-adjusted; `estimate=1`). Full year 2025: `127.04`; year to June 2025 (`2025-Q2`, matched to BSWS): `124.97`; latest four quarters to June 2026 (`2026-Q2`): **`129.26`** (about 29% above 2019).
- **Housing-price-to-pay squeeze (`housing_squeeze_index_2019`):** Year to June 2025 (`2025-Q2`): **`112.14`** (about 12% higher house price relative to 25–34 pay than in the year to June 2019, `estimate=1`, `comparable=1`).
- **Home-loan rate and payment squeeze:** **Not covered.** Bank of Japan average loan rates have no home-loan series (`IR04`: 66 series, none for housing), and the Japan Housing Finance Agency's Flat 35 terms forbid reproduction without permission. City prices: Ministry of Land, Infrastructure, Transport and Tourism, Real Estate Information Library, pre-owned condominium sales; median price per m² and median floor area per city and quarter, 2019 and the newest four quarters (Tokyo's 23 wards ¥880,000 per m² on average over 2019's quarters, ¥1,200,000 in April to June 2026). City rents: Statistics Bureau Retail Price Survey, private rent per 3.3 m² a month, ÷ 3.3 (Tokyo's wards ¥3,060 per m² in November 2026). Nine cities: Tokyo (23 wards), Yokohama, Osaka, Nagoya, Sapporo, Fukuoka, Kawasaki, Kobe, Kyoto (`pipeline/sources/housing_jpn.py`, routes tried in its header). The newest quarter is MLIT's first release and is filled in later as more buyers answer.
- **"Can I buy?" inclusion:** city prices and rents for nine cities; the reader types the loan rate, since none may be shown. Lending rules (`housing_jpn.RULES`): Japan Housing Finance Agency Flat 35 repayment test (all loans at most 35% of yearly pay before tax, 30% below ¥4 million; we count 35% of take-home pay, an estimate), 35-year loans, buying costs of about 7% (estimate).
- **Why chosen over alternatives:** No alternative source comparison is recorded in the repository for BIS house prices or Japanese city house prices.

### 6. Tax & take-home pay / Data-only steps

- **Take-home pay:** **Not covered.** Pay figures for Japan are before income tax and social insurance. No Japanese tax calculation exists in the pipeline.
- **Step 2 — Graduates (`getting-a-real-job.json`, data-only):** Statistics Bureau Employment Status Survey (`estat_jp`, e-Stat `000031738322` / `000040077273`, table 15, `pipeline/sources/estat_jp.py`, `estimate=1`, `comparable=0`). Ages 25–34 outside management and professions: `65.4` per 100 (`4.57 million`) in 2017 and `62.9` per 100 (`4.60 million`) in 2022 (all ages: `66.2` in 2017 to `65.4` in 2022). No 2019 figure; flagged non-comparable because general office entry roles are coded clerical.
- **Step 4 — Living with parents (`getting-a-life.json`, data-only):** Statistics Bureau Population Census (`estat_census`, e-Stat `00200521`, 2025 Census table `13-2` and earlier censuses, `pipeline/sources/estat_census.py`, child-of-head definition, `comparable=1`). Ages 25–34: `32.9` per 100 (`4.48 million`) in 2015, `29.9` per 100 (`3.72 million`) in 2020, and **`26.7` per 100 (`3.26 million`) in October 2025**. Ages 20–24 (`comparable=0`, band mismatch): `59.7` (2015) to `56.0` (2025). No 2019 census figure.

## How fresh it is

A scheduled GitHub workflow checks sources **every Monday** and opens a pull request only when checks pass. Cadences from `data/refresh_schedule.json` (which also notes a legacy monthly runner metadata field `check_day_of_month: 8`):

| Source / Figure | Publisher cadence | Update route | Latest data & why |
|---|---|---|---|
| `estat_japan` quarterly (`I-2`, `III-3`) | Quarterly | Automated file download | Four quarters to September 2026 (`2026-Q3`) |
| `estat_japan` annual (`I-5`, `III-3`) | Yearly (early next year) | **Manual code update** (e-Stat file IDs in `estat_japan.py`) | 2025 annual |
| `mhlw_openings` (Hello Work ratio) | Monthly | Automated file download | Four quarters to September 2026 (`2026-Q3`) |
| `mhlw_wages` (Monthly Labour Survey check) | Monthly (~2 mo lag) | Automated file download | Four quarters to September 2026 (`2026-Q3`) |
| `oecd_cpi` & `japan_cpi` (CPI & rent) | Monthly | Automated API / CSV download | Four quarters to September 2026 (`2026-Q3`) |
| `bis_rpp` (house price index) | Quarterly (~3 mo lag) | Automated API (bulk zip fallback) | April–June 2026 (`2026-Q2`) |
| `estat_bsws` (25–34 & under-25 pay) | Yearly (March, for prior June) | **Manual code update** (table IDs in `estat_bsws.py`) | June 2025 (`2025-06`) |
| `oecd_earnings` (full-time wage gap) | Yearly | Automated API | 2022 (newest in OECD table) |
| `estat_census` (living with parents) | Every 5 years | **Manual code update** (next: 2030 census) | October 2025 census |
| `estat_jp` (Employment Status Survey) | Every 5 years | **Manual code update** (next: 2027 survey) | 2022 survey |
| `price_checks.json` (inflation method notes) | Yearly | **Manual** | Checked December 2026 |

## Methodological caveats, flags & coverage limits

- **Split Pay verdict:** BSWS 25–34 full-time pay (`100.70`, June 2025) sits within ±1% (`same`), while the all-ages Monthly Labour Survey (`97.95`, year to September 2026) sits more than 1% lower (`down`). Do not read either as a single clear rise or fall.
- **2020 BSWS estimation break (`spliced=True`, `break_in_series=1`):** The wage survey changed estimation method in 2020; the 2019 baseline used here is the ministry's own re-working of 2019 on the new method (`306.0k` yen vs `307.7k` first published for all-age scheduled pay). It covers **June only**, private firms with **10+ regular employees**, and excludes part-time workers, public servants, and micro-firms.
- **10,000-person rounding in LFS:** Statistics Bureau counts are published in units of 10,000, so a move of 10,000 (especially on `long_jobless_people` at `50,000`) may be rounding.
- **NEET is an estimate (`estimate=1`):** Derived from `I-2` / `I-5` without separating non-school vocational training.
- **2018 LFS search-window break:** Pre-2018 `ILOSTAT` rows use past-week search (`comparable=0`), incompatible with the post-2018 past-month ILO basis.
- **Missing open loan rate:** No mortgage-rate series or `payment_squeeze_index_2019` exists; city prices and rents exist for nine cities only.
- **Non-two-person CPI basket:** Consumer prices cover households of two or more people (leaving out young people living alone) and include imputed rent. Rent and house price indexes carry `estimate=1`.
- **Large annual bonuses omitted from hourly youth ratio:** Including bonuses lowers the 2025 under-25 ratio from ~`67` yen to ~`60` yen per 100 yen (`docs/comparability/step3_paid.md`).
- **Age bands differ:** Jobs use 15–24 and 25–34; BSWS hourly ratio uses under 25 vs 25+; OECD full-time gap uses 15–24 vs 25–54.
- **Census child-of-head definition & no 2019 year:** Misses young adults who head a household containing a parent; compared with 2015/2020 rather than 2019.
- **Left out of cross-country comparisons (`comparable=0`):** Hello Work openings ratio, Employment Status Survey graduate figures (clerical entry roles), and living with parents aged 20–24.

## How to check it yourself

Run from the repository root (Python 3.13 required):

```sh
npm run setup          # once
npm run verify:data    # checks saved clean CSVs match published JSONs
```

Inspect the rows behind this page (`JPN`):

```sh
# Pay, inflation, rent, house prices and youth pay
for m in real_pay_index_2019 nominal_pay_index_2019 cpi_index_2019 rent_index_2019 rent_squeeze_index_2019 house_price_index_2019 housing_squeeze_index_2019 youth_pay_cents_per_adult_dollar; do
  awk -F, -v m="$m" '$1=="JPN" && $4==m' data/clean/comparable_step3_paid.csv | tail -2
done

# Jobs, graduates and living with parents
awk -F, '$1=="JPN" && ($4=="jobless_per_1000" || $4=="jobless_per_1000_25_34" || $4=="neet_per_1000" || $4=="seekers_per_100_openings")' data/clean/comparable_step1_job.csv | tail -8
awk -F, '$1=="JPN" && $4=="grads_in_nongrad_jobs_per_100"' data/clean/comparable_step2_real_job.csv
awk -F, '$1=="JPN" && $4=="with_parents_per_100"' data/clean/comparable_step4_life.csv

# BSWS yen pay and second pay check
grep '^JPN,' data/clean/youth_pay_annual.csv
grep '^JPN,' data/clean/pay_checks.csv
```

Rebuild all countries from scratch (about 0.9 GB first download): `npm run data` (or `python3 pipeline/build.py --offline`).

**Publisher pages:** [Statistics Bureau LFS](https://www.stat.go.jp/english/data/roudou/index.html) · [MHLW BSWS](https://www.e-stat.go.jp/en/stat-search/files?toukei=00450091&tstat=000001011429) · [MHLW Monthly Labour Survey](https://www.e-stat.go.jp/stat-search/files?toukei=00450071&tstat=000001011791) · [MHLW Hello Work](https://www.e-stat.go.jp/stat-search/files?toukei=00450222&tstat=000001020327) · [Employment Status Survey](https://www.stat.go.jp/english/data/shugyou/index.html) · [Population Census](https://www.e-stat.go.jp/stat-search/files?toukei=00200521) · [Statistics Bureau CPI](https://www.stat.go.jp/english/data/cpi/index.html) · [BIS property prices](https://data.bis.org/topics/RPP) · [OECD wage gap](https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_EARNINGS%40AGE_WAGE_GAP&df[ag]=OECD.ELS.SAE)
