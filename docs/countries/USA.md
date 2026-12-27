# United States (USA)

*Figures as of data built on 27 December 2026. Each is compared with the United States' own 2019, in US dollars.*

[Country index](README.md) · [Inclusion principles](INCLUSION_PRINCIPLES.md)

## Quick takeaway

In the year to September 2026, 47 out of every 1,000 Americans aged 15 to 24 had no job and were actively looking for one (up from 42 in 2019, an estimate), and 39 out of every 1,000 aged 25 to 34 were looking (up from 31 in 2019). From January to September 2026, typical weekly pay before tax for full-time workers aged 25 to 34 bought about 6% more after consumer price rises than in the same months of 2019, while all-ages private hourly pay bought about 3% more; the two official pay counts disagree on whether rent took a smaller or roughly unchanged share of pay. Buying the same home on a new 30-year loan took about 43% more of a 25 to 34 year old's pay packet in 2025 than in 2019 (an estimate), driven by higher house prices and higher loan rates.

## End-to-end data flow

```mermaid
flowchart LR
  subgraph Sources["Official agencies & series"]
    S1["ILOSTAT UNE_TUNE/POP_XWAP/EIP_NEET (CPS BA:453)"]
    S2["BLS JOLTS JTS000000000000000JOL"]
    S3["BLS CPS LEU0252888500 (25-34 weekly pay)"]
    S4["BLS CES0500000003 via FRED (all-ages hourly check)"]
    S5["BLS CPI-U CUUR0000SA0 & rent CUUR0000SEHA"]
    S6["Census HVS Table 11A (histtab11.xlsx)"]
    S7["BIS WS_SPP Q.N.628 (Fed, CoreLogic, NAR)"]
    S8["FHFA NMDB AVE_INTRATE (conventional loans)"]
    S9["Census ACS B25077, B25031, B24021, B25103, B25141"]
    S10["IRS 2026, 19 states, 6 cities & CFPB/DOJ rules"]
    S11["FDIC deposit rate & Philadelphia Fed SPF"]
    S12["Census CPS PUF, NY Fed & Census Table AD-1"]
  end

  subgraph Pipeline["Pipeline scripts & clean tables"]
    P1["ilostat_youth.py, job_openings.py -> step1_job.py"]
    P2["youth_pay.py, bls.py -> step3_paid.py"]
    P3["pay_second.py & price_checks.py (price_checks.json)"]
    P4["bis_rpp.py, mortgage_rates.py, census_hvs.py -> step3_paid.py"]
    P5["census_homes.py, home_rates.py, take_home.py, savings_returns.py, home.py"]
    P6["cps.py, nyfed.py, census.py -> step2_real_job.py, step4_life.py"]
    C1["comparable_step1_job.csv"]
    C2["comparable_step3_paid.csv, youth_pay_annual.csv, rent.csv, rent_share_us.csv"]
    C3["pay_checks.csv, inflation_methods.csv, inflation_counts.csv"]
    C4["home_prices.csv, home_rents.csv, home_pay.csv, home_rates.csv, home_us_costs.csv, home_take_home.csv, home_rules.csv, mortgage_rates.csv, savings_returns.csv"]
    C5["comparable_step2_real_job.csv, comparable_step4_life.csv"]
  end

  subgraph Views["Published JSON & site views"]
    J1["getting-a-job.json -> Jobs /"]
    J2["getting-paid.json & price-checks.json -> Pay, Inflation, Rent, Buying /getting-paid/"]
    J3["home-affordability.json -> Can I buy? /getting-paid/#can-i-buy (30 metros)"]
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
  S8 --> P5
  S9 --> P5
  S10 --> P5
  S11 --> P5
  P5 --> C4
  C4 --> J3
  S12 --> P6
  P6 --> C5
  C5 --> J4
```

*`sources.json` records licence terms and dataset metadata for every source ID above.*

## Metric-by-metric methodology & source rationale

### 1. Jobs (Step 1: `getting-a-job.json`)

- **Looking for work, aged 15–24 (`jobless_per_1000`, `jobless_people`):** International Labour Organization (`ILOSTAT`, `ilostat`, Current Population Survey `BA:453`), `UNE_TUNE_SEX_AGE_NB_Q` and `POP_XWAP_SEX_AGE_NB_Q` (annual series `_A` for historical years). Because the US survey starts at age 16, head counts cover ages 16–24: 1.77 million people (`1,770,092`) in 2019 and 2.07 million (`2,068,659`) in the four quarters to September 2026. For cross-country comparison per 1,000 people aged 15–24, `pipeline/harmonise/step1_job.py` adds one-fifth of the UN 15–19 population band (9.9 of every 100 aged 15–24) to the denominator and counts 15-year-olds as zero job seekers (`estimate=1`): 42.2 per 1,000 in 2019 and 47.0 in the year to September 2026.
- **Looking for work, aged 25–34 (`jobless_per_1000_25_34`, `jobless_people_25_34`):** Same `ILOSTAT` `BA:453` survey (`UNE_TUNE_SEX_AGE_NB_Q / POP_XWAP_SEX_AGE_NB_Q`). Head count: 1.38 million (`1,383,739`) in 2019 and 1.76 million (`1,763,024`) in the year to September 2026. Rate out of all Americans aged 25–34: 30.8 per 1,000 in 2019 and 38.7 in the year to September 2026.
- **Looking for a year or more (`long_jobless_people`, `long_jobless_per_1000`):** `ILOSTAT` `UNE_TUNE_SEX_AGE_DUR_NB_Q` (`BA:453`). Ages 16–24: 140,095 people in 2019 and 236,933 in the year to September 2026 (3.34 to 5.38 per 1,000 aged 15–24 with 15-year-olds added, `estimate=1`).
- **Not in work, education or training (`neet_per_1000`):** `ILOSTAT` `EIP_NEET_SEX_NB_Q / POP_XWAP_SEX_AGE_NB_Q` (`BA:453`), with 15-year-olds added as zero (`estimate=1`): 93.7 per 1,000 aged 15–24 in 2019 and 101.6 in the year to September 2026.
- **Open jobs (`job_openings`, `seekers_per_100_openings`):** Bureau of Labor Statistics (`bls_jolts`), Job Openings and Labor Turnover Survey (`JTS000000000000000JOL`, monthly, seasonally adjusted, nonfarm employers, all ages), divided into `ILOSTAT` all-ages unemployed (`6.00` million in 2019; `7.31` million in the year to September 2026). Open jobs averaged `7,153,833` in 2019 and `7,164,083` in the year to September 2026, yielding 84 job seekers per 100 openings in 2019 and 102 in the year to September 2026.
- **Pipeline modules & windowing:** `pipeline/sources/ilostat_youth.py` and `pipeline/sources/job_openings.py` feed `pipeline/adapters/steps.py` and `pipeline/harmonise/step1_job.py`, writing `data/clean/comparable_step1_job.csv`. "Now" is the four-quarter average ending September 2026 (`2026-Q3`). Note: October 2025 was not surveyed due to the federal government shutdown, so October–December 2025 rests on November and December 2025.
- **Why chosen over alternatives:** `ILOSTAT` keeps one standardised survey (`BA:453`, the survey with the most observations) across countries; BLS `LNU03000012+36` / `LNU00000012+36` cross-checked exactly against `ILOSTAT` for 2019 (1,770,000 unemployed; 37.7 million population aged 16–24). Adding 15-year-olds reproduced the ILO modelled estimate closely (42.2 vs 42.6 per 1,000 in 2019). For open jobs, no alternative source comparison is recorded in the repository.

### 2. Pay (Step 3: `getting-paid.json` & `price-checks.json`)

- **Primary pay series (`nominal_pay_index_2019`, `real_pay_index_2019`):** Bureau of Labor Statistics (`bls_cps_earnings`), Current Population Survey usual weekly earnings, series `LEU0252888500` — **median** gross weekly earnings of full-time wage and salary workers aged 25–34. Annual value: $846 a week in 2019 (`$43,992/yr` in `home_pay.csv`) and $1,143 in 2025 (`$59,436/yr`, `35.11%` higher). Full-year 2025 after inflation: `107.29` (about 7% more than in 2019). Latest matched window (January–September 2026 against January–September 2019, because October 2025 CPI was never collected): nominal pay `138.37` (about 38% higher), consumer prices `130.21` (about 30% higher), giving real pay `106.26` (about 6% more). Quarterly `2026-Q3` annualised figure in `home_pay.csv`: `$60,996/yr`.
- **Second pay check (`data/clean/pay_checks.csv`):** Bureau of Labor Statistics (`bls_ces`, fetched via FRED `fredgraph.csv?id=CES0500000003`), average gross hourly pay of all employees on private nonfarm payrolls (all ages). January–September 2026 against the same months of 2019: `$27.89/hr` in 2019 to `$37.50/hr` in 2026, which buys about 3% more after CPI-U (`real_pay_index = 103.27`).
- **Dual-count verdict (`src/lib/verdict.ts`, ±1% rule):**
  - *Pay vs living costs:* Both counts sit more than 1% above 100 (`106.26` and `103.27`), so they **agree** that pay outpaced prices.
  - *Rent vs pay:* Over January–September 2026, the primary 25–34 series puts rent-to-pay at `97.76` (more than 1% lower/better), while the all-ages hourly pay check puts it at `100.60` (within ±1%, flat). Under `verdict.ts`, opposing directions separated by more than 2 index points (`|97.76 - 100.60| = 2.84`) produce a **split** verdict (grey) on Rent.
  - *Loan payment vs pay:* Both counts agree that buying got **harder** (`142.78` on the 25–34 series for 2025; `148.34` on the all-ages check).
- **Other youth-pay reference series in `comparable_step3_paid.csv`:** `ILOSTAT` `EAR_EHRA_SEX_AGE_NB_A` (mean gross hourly pay, ages 16–24 vs 25+, `52.5` cents per dollar in 2019 vs `47.2` cents in 2025, 11-month average; `break_in_series=1`), `EAR_EHRM_SEX_AGE_NB_A` (`youth_pay_index_2019`, `140.0` in 2025), and OECD `DSD_EARNINGS@AGE_WAGE_GAP` (full-time 15–24 vs 25–54: `55.7` cents in 2019 vs `53.5` in 2025).
- **Pipeline modules:** `pipeline/sources/youth_pay.py` (with `BLS_API_KEY` support), `pipeline/sources/pay_second.py`, `pipeline/adapters/steps.py`, `pipeline/adapters/pay.py`, `pipeline/harmonise/step3_paid.py`, and `pipeline/price_checks.py`.
- **Why chosen over alternatives:** `docs/comparability/step3_paid.md` explains that the `ILOSTAT` 25–34 CPS monthly mean series carries survey break flags in 2020 and 2025 and rose 48% from 2019–2025 on all-ages monthly pay versus 33% on OECD average annual wages (`DSD_EARNINGS@AV_AN_WAGE`), so national BLS `LEU0252888500` (quarterly, exact 25–34 band) replaced OECD as the primary US series on 25 December 2026.

### 3. Inflation (Step 3: `getting-paid.json` & `price-checks.json`)

- **Series & endpoint:** Bureau of Labor Statistics (`bls_cpi`), Consumer Price Index for All Urban Consumers (`CPI-U`, all items, `CUUR0000SA0`, monthly via BLS public API v1/v2 `api.bls.gov/publicAPI/v1/timeseries/data/`, with optional `FRED_API_KEY` fallback in `pipeline/sources/fred.py`).
- **Period & windowing:** Annual average for 2025 is the bureau's published average (`125.93`, about 26% higher than 2019). Because October 2025 prices were never collected, the 2026 figure (`130.21`, about 30% higher) compares **January–September 2026 with January–September 2019** rather than a rolling four-quarter window. (Note: `cpi.csv` keeps World Bank `FP.CPI.TOTL`, which stops in 2024 for the USA, so PPP conversions in `step3_paid.py` carry 2025 forward with BLS CPI-U.)
- **Owner-occupied housing, IMF mark & `inflation_counts.csv`:** Counts rent and **imputed rent** (`as_if_rented`, owners' equivalent rent), plus health insurance paid directly by households (employer-paid share excluded). Leaves out buying a home, home-loan interest, and rural areas. **IMF Data Adequacy mark: A** (Article IV report, April 2026, page 64).
- **Pipeline modules:** `pipeline/sources/bls.py`, `pipeline/harmonise/step3_paid.py`, `pipeline/price_checks.py` (from `data/manual/price_checks.json`).
- **Why chosen over alternatives:** OECD `DSD_PRICES` CPI was rejected as the single cross-country source because its US series stopped in 2024, and World Bank `FP.CPI.TOTL` stopped in 2024 for the USA. FRED's unauthenticated CSV endpoint previously timed out/reset; BLS answered directly, so `bls.py` queries BLS first and falls back to keyed FRED only if `FRED_API_KEY` is set.

### 4. Rent (Step 3: `getting-paid.json` & `/getting-paid/#can-i-buy`)

- **Rent index (`rent_index_2019`):** Bureau of Labor Statistics (`bls_cpi`), CPI-U rent of primary residence (`CUUR0000SEHA`, monthly, all urban tenants — mostly existing leases). In January–September 2026 rents were `35.27%` higher than in January–September 2019 (`135.27`; full year 2025: `131.34`).
- **Rent-to-pay squeeze (`rent_squeeze_index_2019`):** `100 × rent_index / nominal_pay_index` (`estimate=1`, `comparable=1`). Full year 2025: `97.21` (about 3% lower share than 2019). January–September 2026: `97.76` (about 2% lower share on the 25–34 series, though the all-ages pay check gives `100.60`, causing a **split** verdict under `verdict.ts`).
- **National asking rent & secondary rent-to-pay measures:** US Census Bureau Housing Vacancy Survey (`census_hvs`), Table 11A (`histtab11.xlsx`, quarterly median asking rent of vacant homes offered for rent). Averaged `$1,005.25/mo` in 2019, `$1,490/mo` in 2025, and `$1,541/mo` in July–September 2026. Fed into two non-comparable estimate tables: `rent_cents_per_young_dollar` (against 16–24 `ILOSTAT` hourly pay × 40 hrs/week: `35.9` cents in 2019 to `38.9` cents in 2025) and `data/clean/rent_share_us.csv` (against NY Fed recent-graduate median pay in 2025 dollars: `26.8` cents in 2019 to `29.8` cents in 2025).
- **City rents for "Can I buy?" (`data/clean/home_rents.csv`):** US Census Bureau American Community Survey 1-year table `B25031` (`census_acs_homes`, bulk summary files at `www2.census.gov/programs-surveys/acs/summary_file/`), median gross rent (utilities included) for a 3-bedroom home across **30 metro areas** (2019 and 2021–2025). Examples: New York metro `$1,744/mo` (2019) to `$2,270/mo` (2025); Chicago `$1,332/mo` (2019) to `$1,875/mo` (2025).
- **Pipeline modules:** `pipeline/sources/bls.py`, `pipeline/sources/census_hvs.py`, `pipeline/sources/census_homes.py`, `pipeline/adapters/home.py`, `pipeline/harmonise/step3_paid.py`.
- **Why chosen over alternatives:** IMF SDMX 3.0 `USA.CPI.04.1.IX.A` was rejected (dots split the SDMX key); FRED's CSV copy of `CUUR0000SEHA` reset during testing; BLS answered directly. For asking rents and metro rents, Zillow was replaced on 25 December 2026 due to private terms, and HUD Fair Market Rents blocked scripted access, leaving Census HVS and ACS bulk files as the open official sources.

### 5. Home prices, mortgages & "Can I buy?" (`getting-paid.json` & `home-affordability.json`)

- **House price index (`house_price_index_2019`):** Bank for International Settlements (`bis_rpp`), `WS_SPP Q.N.628` (nominal, quarterly, national existing dwellings, seasonally adjusted, compiled from Federal Reserve, CoreLogic and NAR data; `estimate=1`). Primary API `stats.bis.org/api/v2/data/dataflow/BIS/WS_SPP/1.0/...` with automatic fallback to bulk zip `data.bis.org/static/bulk/WS_SPP_csv_flat.zip`. Full year 2025: `152.67` (about 53% above 2019). Four quarters to September 2026: `154.20` (about 54% above 2019). `housing_squeeze_index_2019` (price relative to 25–34 pay): `113.00` in 2025 and `112.37` in the year to September 2026.
- **Home-loan rate (`mortgage_rate`, `home_rates.csv`):** Federal Housing Finance Agency (`fhfa_nmdb`), National Mortgage Database (`AVE_INTRATE`, new conventional home-purchase loans, all terms, average contract rate, quarterly). 2019 average: `4.33%`. Full year 2025: `6.42%`. Latest published quarter (January–March 2026, `2026-03`): **`6.00%`** in `home_rates.csv` and `mortgage_rates.csv`, while the **four-quarter average** ending `2026-Q1` in `comparable_step3_paid.csv` is **`6.25%`**. Marked `comparable=0` as a rate level because loan types differ across countries.
- **Loan payment squeeze (`payment_index_2019`, `payment_squeeze_index_2019`):** Derived in `pipeline/harmonise/payment.py` on a 30-year fixed loan at the period's average rate applied to the BIS house-price index (`estimate=1`). Full year 2025 (latest matched period with full-year rate and pay): payment index `192.91` (about 93% higher monthly payment in dollars) and payment squeeze `142.78` (about 43% more of a 25–34 year old's pay packet than in 2019). Four-quarter payment index to `2026-Q1`: `189.77` (not yet matched into a 2026 squeeze row because FHFA stops at Q1 2026).
- **City house prices, pay & running costs (`home_prices.csv`, `home_pay.csv`, `home_us_costs.csv`):** Census ACS 1-year bulk files (`census_acs_homes`), **30 metro areas**, 2019 and 2021–2025 (2020 omitted as experimental):
  - `B25077` (owner-reported median home value): New York metro `$482,900` (2019) to `$691,700` (2025); Chicago `$253,800` to `$347,700`.
  - `B24021` (median full-time year-round earnings, all ages 16+): New York `$61,392` (2019) to `$77,285` (2025), so typical home value rose from **7.9 to 8.9 years of pay** (`691,700 / 77,285 = 8.95`, rounding to `8.9`); Chicago `$55,192` to `$71,244`, from **4.6 to 4.9 years of pay**.
  - `B25103` (median property tax, top-coded at `$10,000` "or more") divided by `B25077`: e.g. New York `1.45%` (`property_tax_at_least=true`), Chicago `1.92%`.
  - `B25141` (interpolated homeowner insurance cost band for mortgaged homes, `estimate`): New York `$1,735/yr`, Chicago `$1,484/yr`.
- **Lending rules & savings returns (`home_rules.csv`, `savings_returns.csv`):** Rules cite CFPB guidance (`20%` deposit to avoid PMI, `3%` closing costs, `30`-year fixed loan, `28%` max housing payment share of gross pay, `35%` stretched threshold, `36%` max total debt share) and US Department of Justice (`6%` selling cost assumption); all marked `estimate=1`, checked December 2026. Savings benchmarks: FDIC 12-month CD national average (`1.84%`, December 2026, `fdic_national_rates`) and Philadelphia Fed Survey of Professional Forecasters 10-year US equity forecast (`7.0%`, 2026, `philadelphia_fed_spf`). City coordinates come from GeoNames `cities15000` (`geonames`).
- **"Can I buy?" inclusion:** **Included** at `/getting-paid/#can-i-buy` for 30 metro areas (has official loan rate, city prices, city rents, tax tables, and rules).
- **Why chosen over alternatives:** FHFA NMDB replaced private mortgage surveys (which forbid republication, including their FRED mirror), HUD FHA (insured loans only), and CFPB/FFIEC HMDA (large reporters only). Census bulk files replaced the Census API (requires a key) and Zillow (private terms). For BIS house prices, Case-Shiller showed `+56.9%` vs BIS `+52.8%` for 2019–2025; BIS is kept for one uniform dataset across all 18 economies.

### 6. Tax & take-home pay / Data-only steps

- **Take-home pay (`data/clean/home_take_home.csv`, `us_tax_2026`):** Computed by `pipeline/sources/take_home.py` from 2026 IRS rules (Rev. Proc. 2025-32, Pub. 15, Topic 751) plus hand-read `data/manual/us_state_tax.json` for **19 states and 6 cities** (`NY/New York`, `PA/Philadelphia`, `PA/Pittsburgh`, `MI/Detroit`, `CO/Denver`, `OR/Portland`), single employee about age 30, no children, wage income only (`344` rows total). National rows (`region=""`) cover **federal income tax and payroll taxes only** (no state/city tax): `$30,000` → `$26,285/yr`, `$66,500` → `$55,613/yr`, `$130,000` → `$100,121/yr`. OECD Taxing Wages 2025 matched Michigan/Detroit within `0.1–0.4` percentage points (`docs/v2/tax.md`).
- **Why chosen over alternatives:** OECD Taxing Wages provides only three pay levels (67%, 100%, 167% of average pay), so statutory tax formulas were implemented directly.
- **Step 2 — Graduates (`getting-a-real-job.json`, data-only):**
  - *Cross-country (`grads_in_nongrad_jobs_per_100`, `grads_in_nongrad_jobs_people`):* Census Bureau CPS basic monthly public-use files (`census_cps`, `pipeline/sources/cps.py`, Feb/May/Aug/Nov average, ages 25–34, associate degree or higher, occupations mapped to ISCO 4–9 by this project, `estimate=1`, `comparable=1`). 2019: `28.6` per 100 (`5.53 million`); 2025: `28.2` per 100 (`5.76 million`).
  - *All-ages (`grads_all_ages_in_nongrad_jobs_per_100`):* `ILOSTAT` `EMP_TEMP_SEX_OCU_EDU_NB_A` (16+): `28.3` in 2019 to `26.6` in 2025 (`22.87 million`). *Graduate unemployment (`young_grad_jobless_per_100`):* `ILOSTAT` `UNE_DEAP_SEX_AGE_EDU_RT_A` (25–34): `2.4` in 2019 to `3.2` in 2025.
  - *National measure (`grads_in_nongrad_jobs_national_per_100`, `comparable=0`):* Federal Reserve Bank of New York (`nyfed`, `college-labor-underemployment-data.csv`, ages 22–27, 12-month moving average December value): `41.5` per 100 in 2019 to `42.2` in 2025 (monthly series runs to September 2026 in `grads_us_monthly.csv`). Kept non-comparable because O*NET degree-job rules differ from ISCO 1–3.
  - *Why chosen over alternatives:* `ILOSTAT` does not cross age × education × occupation, BLS crosswalk scripts returned HTTP 403, and ACS microdata was far larger than CPS.
- **Step 4 — Living with parents (`getting-a-life.json`, data-only):** Census Bureau Table AD-1 (`census_ad1`, `ad1.xls`, CPS ASEC, `pipeline/sources/census.py`, child-of-householder definition; dorm students count as at home). Ages 25–34: `16.8` per 100 (`7.58 million`) in March 2019 to `17.9` per 100 (`8.25 million`) in March 2026. Ages 18–24: `54.6` per 100 in 2019 to `60.0` in 2026.

## How fresh it is

A scheduled GitHub workflow checks sources **every Monday** and opens a pull request only when every check passes (never pushing straight to `main`). Cadences below come from `data/refresh_schedule.json` (which also records a legacy monthly runner metadata note `check_day_of_month: 8`):

| Source / Figure | Publisher cadence | Update route | Latest data & why |
|---|---|---|---|
| `bls_cpi` (CPI-U & rent index) | Monthly | Automated API (`BLS_API_KEY` avoids daily cap) | July–September 2026 (Jan–Sep 2026 vs Jan–Sep 2019; Oct 2025 missing) |
| `bls_cps_earnings` (25–34 pay) | Quarterly | Automated API | July–September 2026 (`2026-Q3` in `home_pay.csv`; 2025 in `youth_pay_annual.csv`) |
| `bls_ces` (all-ages hourly check) | Monthly / quarterly | Automated API (via FRED CSV) | July–September 2026 (Jan–Sep 2026 vs Jan–Sep 2019) |
| `ilostat` & `bls_jolts` (jobs, openings) | Monthly / quarterly | Automated API | Four quarters to September 2026 (`2026-Q3`) |
| `census_hvs` (national asking rent) | Quarterly | Automated file download | July–September 2026 (`2026-07`) |
| `bis_rpp` (house price index) | Quarterly | Automated API (bulk zip fallback) | Four quarters to September 2026 (`2026-Q3`) |
| `fhfa_nmdb` (home-loan rate) | Quarterly (~6–9 mo lag) | Automated file download | January–March 2026 (`2026-03`; newest published) |
| `census_acs_homes` (30 metros) | Yearly (September) | Automated bulk download (bump `YEAR` for new year) | 2025 |
| `census_cps` (graduates 25–34) | Yearly | Automated discovery (`cps.py`) | 2025 |
| `nyfed` (recent graduates) | Quarterly (Feb/May/Aug/Nov) | Automated file download | 2025 annual / September 2026 monthly |
| `census_ad1` (living with parents) | Yearly (November) | Automated file download | March 2026 |
| `fdic_national_rates` | Monthly | Automated API | December 2026 |
| `us_tax_2026`, `home_rules`, `philadelphia_fed_spf` | Annual (January) / rule changes | **Manual** (`data/manual/*.json`, `pipeline/home.py`) | 2026 / checked 26 December 2026 (due each January) |

## Methodological caveats, flags & coverage limits

- **October 2025 federal shutdown gap:** No CPS labour survey and no CPI prices were collected in October 2025. Jobs windows covering Q4 2025 rest on November and December 2025; 2026 CPI, rent, and real-pay figures compare **January–September 2026 with January–September 2019** (not a 4-quarter rolling window). The 2025 annual CPI uses BLS's published annual average.
- **Survey breaks flagged (`break_in_series=1`):** CPS carries ILO break flags in **2020** and **2025** across Step 1 job counts, Step 2 graduate counts (`2020` new Census occupation codes, splitting secretaries from 1 code to 4), and Step 3 youth hourly pay. Table AD-1 flags **2025** and **2026** (new population controls, note `t`).
- **Age-15 re-banding (`estimate=1`):** Because CPS starts at age 16, rates per 1,000 aged 15–24 add one-fifth of the UN 15–19 band as non-seeking 15-year-olds. Head counts remain ages 16–24.
- **Split Rent verdict:** On January–September 2026, 25–34 weekly pay says rent took ~2% less of pay (`97.76`), while all-ages private hourly pay says flat (`100.60`), triggering a `split` (grey) verdict under `src/lib/verdict.ts`.
- **Two distinct mortgage-rate figures:** Single-quarter `2026-03` is `6.00%` (`home_rates.csv` / `mortgage_rates.csv`); the four-quarter average ending `2026-Q1` is `6.25%` (`comparable_step3_paid.csv`). FHFA covers conventional purchase loans only (all terms, not 30-year-only) and lags by 6–9 months.
- **City limits:** Metro figures cover 30 metro areas, not the nation. ACS home values are owner-reported estimates, not sale prices; ACS 3-bedroom rents are paid rents with utilities, not new-lease asking rents. County definitions changed between 2019 and 2025 for New York, Chicago, Houston, Washington, Atlanta, Pittsburgh, and Nashville. Property tax table `B25103` is top-coded at `$10,000` ("or more").
- **Tax simplifications & partial verification:** Federal-only rows omit state/city taxes (6–7 points higher take-home than OECD). Several state entries (Arizona, Colorado/Denver, Massachusetts, Michigan/Detroit) were read from search excerpts rather than full official pages, and local EITC/renter credits are omitted (`docs/v2/tax.md`).
- **NY Fed wage unit note:** `college-labor-wages-data.csv` has no unit column; reading values as constant 2025 dollars is inferred (consistent with `rent_share_us.csv`), not confirmed against an NY Fed methods note.
- **BLS keyless rate limit:** Unauthenticated requests to `api.bls.gov` hit a low daily cap; cached copies protect repeat runs, and setting the free `BLS_API_KEY` env var avoids the cap.
- **Left out of cross-country comparisons (`comparable=0`):** Mortgage-rate level, NY Fed recent-graduate measure (ages 22–27), `rent_cents_per_young_dollar` (ages 16–24 against vacant asking rent), and metro-level figures.

## How to check it yourself

Run from the repository root (Python 3.13 required):

```sh
npm run setup          # once
npm run verify:data    # checks saved clean CSVs match published JSONs
```

Inspect the rows behind this page (`USA`):

```sh
# Pay, inflation, rent, home prices, loan rate and payment
for m in real_pay_index_2019 nominal_pay_index_2019 cpi_index_2019 rent_index_2019 rent_squeeze_index_2019 house_price_index_2019 mortgage_rate payment_squeeze_index_2019; do
  awk -F, -v m="$m" '$1=="USA" && $4==m' data/clean/comparable_step3_paid.csv | tail -2
done

# Jobs, graduates and living with parents
awk -F, '$1=="USA" && ($4=="jobless_per_1000" || $4=="jobless_per_1000_25_34" || $4=="seekers_per_100_openings")' data/clean/comparable_step1_job.csv | tail -6
grep '^USA,.*grads_in_nongrad_jobs' data/clean/comparable_step2_real_job.csv | tail -2
grep '^USA,.*with_parents' data/clean/comparable_step4_life.csv | tail -2

# Pay check, weekly pay, loan rate, asking rent, metro data, take-home tax
grep '^USA,' data/clean/pay_checks.csv
grep '^USA,' data/clean/youth_pay_annual.csv
grep '^USA,' data/clean/mortgage_rates.csv | tail -2
grep '^USA,' data/clean/rent.csv | tail -3
grep '^USA,New York,' data/clean/home_prices.csv data/clean/home_rents.csv data/clean/home_pay.csv
grep '^USA,,' data/clean/home_take_home.csv
```

Rebuild all countries from scratch (about 0.9 GB first download): `BLS_API_KEY=... npm run data` (or `python3 pipeline/build.py --offline` from cache).

**Publisher pages:** [BLS earnings](https://www.bls.gov/cps/earnings.htm) · [BLS CES0500000003](https://data.bls.gov/timeseries/CES0500000003) · [BLS CPI](https://www.bls.gov/cpi/) · [BLS JOLTS](https://www.bls.gov/jlt/) · [ILOSTAT](https://ilostat.ilo.org/data/) · [Census CPS PUF](https://www.census.gov/data/datasets/time-series/demo/cps/cps-basic.html) · [Census AD-1](https://www.census.gov/data/tables/time-series/demo/families/adults.html) · [Census HVS](https://www.census.gov/housing/hvs/data/histtabs.html) · [Census ACS](https://www.census.gov/programs-surveys/acs) · [NY Fed college labor market](https://www.newyorkfed.org/research/college-labor-market) · [BIS property prices](https://data.bis.org/topics/RPP) · [FHFA NMDB](https://www.fhfa.gov/data/nmdb) · [CFPB](https://www.consumerfinance.gov/owning-a-home/) · [IRS](https://www.irs.gov/) · [FDIC rates](https://www.fdic.gov/national-rates-and-rate-caps) · [Philadelphia Fed SPF](https://www.philadelphiafed.org/surveys-and-data/real-time-data-research/survey-of-professional-forecasters)
