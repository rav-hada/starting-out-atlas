# Germany (DEU)

*Figures as of data built on 27 December 2026. Each is compared with Germany's own 2019, in euros.*

[Country index](README.md) · [Inclusion principles](INCLUSION_PRINCIPLES.md)

## Quick takeaway

In the year to September 2026, 41 out of every 1,000 people aged 15 to 24 in Germany had no job and were actively looking for one (up from 30 in 2019), and 44 out of every 1,000 aged 25 to 34 were looking (up from 34 in 2019). Monthly pay before tax for employees of **all ages** bought about 1% more after consumer price rises in the year to September 2026 than in 2019 (roughly level on the primary count, while the OECD all-ages full-time check in 2025 puts it about 3% higher), and Germany is marked not directly comparable on pay because the series spans all ages and a 2022 survey change. Higher interest rates drove the estimated monthly payment on a 30-year loan for the same home to take about 28% more of a worker's pay packet in the year to June 2026 than in 2019, even as all-tenant rents rose more slowly than pay.

## End-to-end data flow

```mermaid
flowchart LR
  subgraph Sources["Official agencies & series"]
    S1["ILOSTAT UNE_TUNE/POP_XWAP (EU-LFS BA:2242)"]
    S2["Eurostat lfsq_upgal, lfsi_neet_q & jvs_q_r21"]
    S3["Destatis table 62361 quarterly wage index (.xlsx)"]
    S4["OECD DSD_EARNINGS AV_AN_WAGE (second pay check)"]
    S5["BA Entgeltstatistik (under 25 & 25-54) & Destatis 62361/62111"]
    S6["OECD DSD_PRICES CPI _T & CP041 rent"]
    S7["BIS WS_SPP Q.N.628 (Destatis house prices)"]
    S8["ECB MIR M.DE.B.A2C.A/P.R.A.2250.EUR.N (Bundesbank fallback)"]
    S9["5 valuation boards (NRW, HH, BE, BB, HL) & Deutschlandatlas"]
    S10["German tax law 2026, state taxes & ECB/BMF savings"]
    S11["Eurostat lfsa_eoqgan, ilc_lvho07a, ilc_lvps08 & demo_pjangroup"]
  end

  subgraph Pipeline["Pipeline scripts & clean tables"]
    P1["ilostat_youth.py, eurostat_youth.py, job_openings.py -> step1_job.py"]
    P2["destatis_index.py, destatis_earnings.py, oecd_cpi.py -> step3_paid.py"]
    P3["pay_second.py, price_checks.py (price_checks.json)"]
    P4["bis_rpp.py, mortgage_rates.py -> step3_paid.py"]
    P5["german_boards.py, deutschlandatlas.py, youth_pay.py, home_rates.py, take_home.py, savings_returns.py, home.py"]
    P6["eurostat_overqual.py, eurostat_overburden.py, eurostat.py -> step2_real_job.py, step4_life.py"]
    C1["comparable_step1_job.csv"]
    C2["comparable_step3_paid.csv"]
    C3["pay_checks.csv, inflation_methods.csv, inflation_counts.csv"]
    C4["home_prices.csv, home_rents.csv, home_pay.csv, home_rates.csv, home_take_home.csv, home_rules.csv, mortgage_rates.csv, savings_returns.csv"]
    C5["comparable_step2_real_job.csv, comparable_step4_life.csv"]
  end

  subgraph Views["Published JSON & site views"]
    J1["getting-a-job.json -> Jobs /"]
    J2["getting-paid.json & price-checks.json -> Pay, Inflation, Rent, Buying /getting-paid/"]
    J3["home-affordability.json -> Can I buy? /getting-paid/#can-i-buy (7 cities)"]
    J4["getting-a-real-job.json & getting-a-life.json (data-only)"]
  end

  S1 --> P1
  S2 --> P1
  P1 --> C1
  C1 --> J1
  S3 --> P2
  S6 --> P2
  S7 --> P4
  S8 --> P4
  P2 --> C2
  P4 --> C2
  S4 --> P3
  P3 --> C3
  C2 --> J2
  C3 --> J2
  S5 --> P5
  S8 --> P5
  S9 --> P5
  S10 --> P5
  P5 --> C4
  C4 --> J3
  S11 --> P6
  P6 --> C5
  C5 --> J4
```

*`sources.json` records licence terms and dataset metadata for every source ID above.*

## Metric-by-metric methodology & source rationale

### 1. Jobs (Step 1: `getting-a-job.json`)

- **Looking for work, aged 15–24 (`jobless_per_1000`, `jobless_people`):** `ILOSTAT` (`ilostat`, EU Labour Force Survey / Microcensus `BA:2242`), `UNE_TUNE_SEX_AGE_NB_Q / POP_XWAP_SEX_AGE_NB_Q`. Head count: `252,959` in 2019 and `338,000` in the year to September 2026. Rate per 1,000 aged 15–24: `30.1` in 2019 and `40.8` in the year to September 2026.
- **Looking for work, aged 25–34 (`jobless_per_1000_25_34`, `jobless_people_25_34`):** Same `ILOSTAT` `BA:2242` survey. Head count: `347,635` in 2019 and `435,300` in the year to September 2026. Rate per 1,000 aged 25–34: `33.7` in 2019 and `43.5` in the year to September 2026.
- **Looking for a year or more (`long_jobless_people`, `long_jobless_per_1000`):** `ILOSTAT` for 2019 (`52,105`, `6.21` per 1,000); newest four quarters from **Eurostat `lfsq_upgal`** share × `ILOSTAT` `BA:2242` jobless count (`eurostat`, `49,862` people, `6.02` per 1,000 in the year to September 2026).
- **Not in work, education or training (`neet_per_1000`):** **Eurostat `lfsi_neet_q`** (break-corrected main indicator, quarterly throughout because 2019 quarters differed from annual `edat_lfse_20` by 14%): `65.2` per 1,000 aged 15–24 in 2019 (`2019-Q4` mean) and `82.8` in the year to September 2026.
- **Open jobs (`job_openings`, `seekers_per_100_openings`):** Eurostat job vacancy statistics (`eurostat_jvs`, `jvs_q_r21`, NACE Rev. 2.1 sections B–T, not seasonally adjusted, all ages), paired with `ILOSTAT` all-ages unemployed (`1.38 million` in 2019; `1.73 million` in the year to September 2026). Openings averaged `1,362,962` in 2019 and `1,088,594` in the year to September 2026 (`102` to `159` seekers per 100 openings).
- **Pipeline modules & windowing:** `pipeline/sources/ilostat_youth.py`, `pipeline/sources/eurostat_youth.py`, and `pipeline/sources/job_openings.py` feed `pipeline/harmonise/step1_job.py` → `data/clean/comparable_step1_job.csv`. "Now" is the four-quarter average ending September 2026 (`2026-Q3`).
- **Why chosen over alternatives:** Eurostat `lfsi_neet_q` replaced `ILOSTAT` NEET (which pointed the wrong way for France and Switzerland) and `edat_lfse_20` (not break-corrected; 5.7% vs 6.5% in 2019). Eurostat `jvs_q_r21` replaced `jvs_q_nace2`, which stopped at 2025-Q4 (`<1%` 2019 difference).

### 2. Pay (Step 3: `getting-paid.json` & `price-checks.json`)

- **Primary pay series (`nominal_pay_index_2019`, `real_pay_index_2019`, `comparable=0`):** Destatis (`destatis_wage_index`), quarterly nominal wage index from table `62361` (*Statistischer Bericht*, table `b01` `.xlsx` downloaded from the Destatis topic page; all ages, full-time/part-time/marginal jobs, gross monthly earnings including bonuses). Full year 2025: nominal `122.03`, CPI `122.10`, real **`99.94`**. Year to September 2026: nominal `125.72` (about 26% higher than 2019), CPI `124.48` (about 24% higher), real **`101.00`** (right on the 1% tolerance boundary).
- **Second pay check (`data/clean/pay_checks.csv`):** OECD `DSD_EARNINGS@AV_AN_WAGE` (`oecd_wages`, average annual gross pay per full-time-equivalent employee, all ages, annual). 2025 against 2019: `€43,670.06` to `€54,839.64`, real **`102.85`** (about 3% more).
- **Dual-count verdict (`src/lib/verdict.ts`, ±1% rule):** Under `even(101.0, 100)`, Destatis reads **flat** (`same`) in the year to September 2026 while OECD reads **up** (`+2.85%`) in 2025, and Germany is always grouped as **`broke`** (`comparable=0`) across Pay, Rent, and Buying because pay covers all ages and Destatis's 2022 splice cannot fully remove the survey break. Rent squeeze agrees on down (`89.93` Destatis / `88.61` OECD check); payment squeeze agrees on up (`128.47` Destatis / `125.16` OECD check).
- **Young-worker pay references (`youth_pay_annual.csv`, `home_pay.csv`, `comparable_step3_paid.csv`):**
  - Federal Employment Agency (`ba_entgelt`, `pipeline/sources/youth_pay.py`): median gross monthly pay of full-time employees excluding trainees, December values — under 25: `€2,493.80` (2019) to `€3,201.50` (2025); ages 25–54: `€3,450.40` (`€41,405/yr` in `home_pay.csv`) to `€4,285.60` (`€51,427/yr`). Used as the "Can I buy?" default pay (ages 25–54).
  - Destatis earnings surveys (`destatis_earnings`, tables `62111-0005` + `62111-0003` for 2018; `62361-0047` + `62361-0045` for April 2026): under-25 vs 25+ hourly pay (`54.9` cents per euro in April 2026, `estimate=1`, `comparable=0`, `break_in_series=1`).
  - OECD `DSD_EARNINGS@AGE_WAGE_GAP`: full-time 15–24 vs 25–54: `67.3` cents (2019) to `62.8` cents (2023).
- **Pipeline modules:** `pipeline/sources/destatis_index.py`, `pipeline/sources/destatis_earnings.py`, `pipeline/sources/youth_pay.py`, `pipeline/adapters/pay.py`, `pipeline/harmonise/step3_paid.py`, `pipeline/price_checks.py`.
- **Why chosen over alternatives:** `ILOSTAT` 25–34 pay (`EU-SILC BB:5863`) jumped 47% in 2020 and stopped in 2022 (`docs/comparability/step3_paid.md`). Destatis's `.xlsx` report replaced GENESIS REST/web API queries, which returned HTTP 401 without an account (`docs/sources.md`). Table `62361-0031` was rejected for the hourly ratio because it covers full-time staff only.

### 3. Inflation (Step 3: `getting-paid.json` & `price-checks.json`)

- **Series & endpoint:** OECD `DSD_PRICES` (`oecd_cpi`, national monthly CPI `_T`, all items, all households).
- **Period & windowing:** 2025: `122.10` (about 22% higher than 2019). Four quarters to September 2026 (`2026-Q3`): `124.48` (about 24% higher than 2019).
- **Owner-occupied housing, IMF mark & `inflation_counts.csv`:** Counts rent, **imputed rent** (`as_if_rented`, what owners' homes would rent for), and private health insurance. Leaves out buying a home, home-loan interest (note: sourced from a 2004 Destatis article, weaker evidence), and public health insurance. **IMF Data Adequacy mark: A** (Article IV report, February 2026, page 81).
- **Pipeline modules:** `pipeline/sources/oecd_cpi.py`, `pipeline/sources/oecd_earnings.py` (April CPI for `youth_hourly_pay_ppp`), `pipeline/harmonise/step3_paid.py`, `pipeline/price_checks.py`.
- **Why chosen over alternatives:** OECD monthly CPI replaced annual World Bank CPI in Step 3 for quarterly freshness. No other national CPI comparison is recorded in the repository.

### 4. Rent (Step 3: `getting-paid.json` & `/getting-paid/#can-i-buy`)

- **Rent index (`rent_index_2019`):** OECD `DSD_PRICES` `CP041` (`oecd_cpi`, actual rentals for housing, monthly, mostly existing leases). 2025: `111.28`; year to September 2026: `113.07` (about 13% higher than 2019; `comparable=1`).
- **Rent-to-pay squeeze (`rent_squeeze_index_2019`, `comparable=0`):** Year to September 2026: `89.93` (for every €100 of pay rent took in 2019, the same existing rent takes about €90, `estimate=1`).
- **Housing overburden (`young_housing_overburden_per_100`):** Eurostat `ilc_lvho07a` (ages 20–29, households spending >40% of disposable income on all housing costs, `comparable=1`): `16.0` per 100 in 2019 and `16.1` in 2025 (`break_in_series=1` in 2020 and 2023).
- **City asking rents (`data/clean/home_rents.csv`):** **Deutschlandatlas** (`deutschlandatlas_rents`, field `preis_miet`, BBSR basis, asking rents before heating per m² for re-letting unfurnished flats, 2025, 7 cities): Berlin `€14.09`, Hamburg `€14.68`, Cologne `€13.79`, Potsdam `€12.02`, Münster `€11.84`, Lübeck `€11.73`, Wuppertal `€8.62`.
- **Pipeline modules:** `pipeline/sources/oecd_cpi.py`, `pipeline/sources/eurostat_overburden.py`, `pipeline/sources/deutschlandatlas.py`, `pipeline/harmonise/step3_paid.py`.
- **Why chosen over alternatives:** Deutschlandatlas replaced immowelt (private terms), Zensus 2022 (existing leases only), and INKAR (empty data call) (`docs/comparability/home.md`, `docs/sources.md`).

### 5. Home prices, mortgages & "Can I buy?" (`getting-paid.json` & `home-affordability.json`)

- **House price index (`house_price_index_2019`):** Bank for International Settlements (`bis_rpp`), `WS_SPP Q.N.628` (from Destatis, all dwellings, national; `estimate=1`). 2025: `118.66`; four quarters to June 2026 (`2026-Q2`): `119.19` (about 19% above 2019). `housing_squeeze_index_2019` (`comparable=0`): `95.76` (pay rose `24.47%` over the same period).
- **Home-loan rate (`mortgage_rate`, `mortgage_rates.csv`, `home_rates.csv`):** European Central Bank MIR (`ecb_mir`, Bundesbank `BBIM1` / `SUD119` fallback, monthly CSV, no key):
  - Step 3 `mortgage_rates.csv` uses **`M.DE.B.A2C.A.R.A.2250.EUR.N`** (all fixation periods): 2019 mean `1.52%`, 2025 mean `3.67%`, year to September 2026 mean `3.84%`, October 2026 `4.26%` (`comparable=1`).
  - "Can I buy?" `home_rates.csv` uses **`M.DE.B.A2C.P.R.A.2250.EUR.N`** (fixed over 10 years): 2019 mean `1.54%`, October 2026 **`4.30%`** (`provisional=1`).
- **Loan payment squeeze (`payment_index_2019`, `payment_squeeze_index_2019`):** 30-year loan payment applied to BIS house prices (`pipeline/harmonise/payment.py`, `estimate=1`). Year to June 2026 (`2026-Q2`, latest matched period): payment index `159.91` (about 60% higher payment), payment squeeze **`128.47`** (about 28% more of a pay packet than in 2019; `comparable=0` because of Destatis pay).
- **City house prices (`data/clean/home_prices.csv`, 7 cities, 2025, `eur_per_sqm`):** Open-licence official valuation boards (`pipeline/sources/german_boards.py`): Hamburg `€6,345` (`€5,310` in 2019; `3,115` sales, all flats), Berlin `€5,511` (no 2019; board mean, package sales excluded, `berlin_gaa`), Cologne `€4,709` (`€3,805` in 2019; `4,067` sales, all flats), Potsdam `€4,131` (no 2019; `287` resales, `brandenburg_board`), Münster `€3,980` (`€2,845` in 2019; `845` resales, `nrw_boards`), Lübeck `€3,679` (`€2,666` in 2019; `723` resales, `luebeck_board`), Wuppertal `€1,785` (`€1,340` in 2019; `632` resales, `nrw_boards`).
- **Lending rules & savings returns (`home_rules.csv`, `savings_returns.csv`):** 16 state *Grunderwerbsteuer* transfer-tax rates (`3.5%–6.5%`, `estimate=0`, statutory law), plus assumptions (`estimate=1`): `20%` deposit (referencing Bundesbank Financial Stability Report 2025), `3.57%` agent fee (buyer half under BGB §§656c–656d), `2.0%` notary/registry (GNotKG), `2%` initial repayment (*Tilgung*), `10`-year fix, `35%` max net payment share (`40%` stretched, referencing BaFin notice 12/2026), `3.57%` selling cost, `1%` upkeep. Savings benchmarks: ECB household term deposits (`2.63%`, October 2026) and Federal Finance Ministry fund example (`5.0%`, 2026).
- **"Can I buy?" inclusion:** **Included** at `/getting-paid/#can-i-buy` for 7 cities (has ECB loan rate, board prices, Deutschlandatlas rents, tax law, and rules).
- **Why chosen over alternatives:** GREIX was rejected (no open licence); Destatis/BBSR lacked flat prices; NRW's state table `we.csv` was dropped on 25 December 2026 because Dortmund's sales count sat in the wrong column as a price and Düsseldorf, Essen, Duisburg, and Bochum omitted many sales. Nine large cities (including Munich, Frankfurt, Stuttgart, Leipzig, Dresden) lack a reusable open city-wide price (`docs/comparability/home.md`).

### 6. Tax & take-home pay / Data-only steps

- **Take-home pay (`data/clean/home_take_home.csv`, `de_tax_law_2026`):** Computed by `pipeline/sources/take_home.py` from 2026 German tax law (EStG §§9a, 10c, 32a, 39b; SolzG; SGB IV §20) for a single employee aged 23+ with no children, no church tax, statutory health insurance at average extra rate, outside Saxony (`17` saved points). Direct rows: `€24,000` → `€17,722/yr`, `€45,000` → `€29,642/yr`, `€60,000` → `€37,561/yr`. Matches the Finance Ministry's PAP 2026 calculator on 9 incomes (`€25,000–€400,000`) to the cent, and OECD Taxing Wages 2025 within `0.1–0.3` points (`docs/v2/tax.md`).
- **Why chosen over alternatives:** OECD Taxing Wages publishes only 3 pay levels, so statutory formulas were coded directly.
- **Step 2 — Graduates (`getting-a-real-job.json`, data-only):** Eurostat `lfsa_eoqgan` (`eurostat_oq`, ages 25–34, `comparable=1`): `17.9` per 100 employed graduates in 2019 (`543,032`, `× lfsa_egaed`, `estimate=1`) to `18.3` in 2025 (`663,796`). All-ages `ILOSTAT` `EMP_TEMP_SEX_OCU_EDU_NB_A`: `18.7` (2019) to `19.4` (2024). Graduate unemployment `ILOSTAT` `UNE_DEAP_SEX_AGE_EDU_RT_A` (25–34): `2.8` (2019) to `4.1` (2025).
- **Step 4 — Living with parents (`getting-a-life.json`, data-only):** Eurostat `ilc_lvps08` × `demo_pjangroup` (`eurostat`, `comparable=1`, head count `estimate=1`). Ages 25–34: `16.6` per 100 (`1.76 million`) in 2019 to `13.5` per 100 (`1.38 million`) in 2025 — **broken by the 2020 Microcensus redesign** (`12.0` in 2020). Ages 18–24: `85.5` (2019) to `63.7` (2025, same break).

## How fresh it is

A scheduled GitHub workflow checks sources **every Monday** and opens a pull request only when checks pass. Cadences from `data/refresh_schedule.json` (which also notes a legacy monthly runner metadata field `check_day_of_month: 8`):

| Source / Figure | Publisher cadence | Update route | Latest data & why |
|---|---|---|---|
| `ecb_mir` (home-loan rates) | Monthly (~5 wk lag) | Automated API (Bundesbank fallback) | October 2026 (`provisional=1` on >10y fix; Sep 2026 in Step 3) |
| `oecd_cpi` (prices & rent) | Monthly | Automated API | September 2026 (4-quarter average `2026-Q3`) |
| `destatis_wage_index` (`62361`) | Quarterly (~2 mo lag) | Automated report `.xlsx` scrape | July–September 2026 (`2026-Q3`) |
| `ilostat` & `eurostat` (`lfsi_neet_q`, `lfsq_upgal`, `jvs_q_r21`) | Quarterly | Automated API | Four quarters to September 2026 (`2026-Q3`) |
| `bis_rpp` (house price index) | Quarterly (~3 mo lag) | Automated API (bulk zip fallback) | April–June 2026 (`2026-Q2`) |
| `ba_entgelt` (median pay by age) | Yearly (summer) | Automated file download | December 2025 (`2025-12`) |
| `german_boards`, `berlin_gaa`, `deutschlandatlas_rents` | Yearly (spring–summer) | Automated PDF / data download | 2025 |
| `eurostat` (`lfsa_eoqgan`, `ilc_lvps08`, `ilc_lvho07a`), `oecd_wages` | Yearly | Automated API | 2025 |
| `destatis_earnings` (April hourly ratio) | Yearly (latest snapshot only) | Automated download | April 2026 (overwritten when 2027 replaces it) |
| `de_tax_law_2026`, `home_rules`, `bmf_fund_example`, `price_checks.json` | Annual (January) / when changed | **Manual** (`pipeline/sources/take_home.py`, `home.py`, `data/manual/*.json`) | 2026 / checked 26 December 2026 (due each January) |

## Methodological caveats, flags & coverage limits

- **2022 wage-index break (`spliced=True`, `comparable=0`):** Destatis joined the old and new earnings surveys over 2022 and states the break cannot be fully removed. Because Step 3 pay also covers **all ages** (not 25–34), Germany is marked `comparable=0` on nominal pay, real pay, rent squeeze, housing squeeze, and payment squeeze.
- **Borderline real-pay reading:** Destatis year-to-September-2026 real pay is `101.00` — **exactly** on the `±1%` `even()` tolerance (`same`), while OECD 2025 gives `102.85` (`up`). Treat pay as roughly level against prices.
- **Survey breaks flagged (`break_in_series=1`):** EU-LFS / Microcensus carries breaks in **2020**, **2021**, and **2024** (affecting Step 1 jobs and Step 2 graduates). EU-SILC living with parents carries breaks in **2020** (`16.6` → `12.0` per 100 — do not compare 2019 with later years) and `demo_pjangroup` population breaks in **2023**; housing overburden carries breaks in **2020** and **2023**. Destatis hourly pay carries a **2022** survey change (SES replaced by Earnings Survey) and flags **2026**!
- **Registered vs survey unemployment:** Counts follow the ILO survey definition, not the Federal Employment Agency's registered unemployment statistics.
- **Provisional rate:** The ECB October 2026 >10-year mortgage rate (`4.30%`) is flagged `provisional=1`.
- **City coverage limits:** Only 7 cities have open, reusable valuation-board prices (missing Munich, Frankfurt, Stuttgart, Leipzig, Dresden, and others). Definitions mix all-flat sales (Hamburg, Cologne, Berlin) with resales (Münster, Lübeck, Wuppertal, Potsdam — only `287` sales). Deutschlandatlas gives asking rents, not signed leases.
- **Outdated Bundesbank review citation:** Lending assumptions cite the Bundesbank's 2025 Financial Stability Report; the November 2026 edition has not yet been read into `home.py`.
- **Tax simplifications:** Omits church tax, private insurance, and Saxony's care split; social-insurance rates (`18.6%` pension, `2.6%` unemployment, `3.6% + 0.6%` care, `2.9%` average health extra rate, `0.6619` low-pay band factor) were read from secondary pages citing official notices rather than the Federal Gazette (`docs/v2/tax.md`).
- **Left out of cross-country comparisons (`comparable=0`):** Nominal/real pay, rent squeeze, housing squeeze, payment squeeze, Destatis under-25/25+ hourly ratio, and city prices/rents.

## How to check it yourself

Run from the repository root (Python 3.13 required):

```sh
npm run setup          # once
npm run verify:data    # checks saved clean CSVs match published JSONs
.venv/bin/python -m pytest tests/pipeline/test_de_official.py tests/pipeline/test_take_home.py tests/pipeline/test_mortgage_rates.py tests/pipeline/test_home.py tests/pipeline/test_youth_pay.py
```

Inspect the rows behind this page (`DEU`):

```sh
# Pay, inflation, rent, house prices, loan rate, payment and overburden
for m in nominal_pay_index_2019 real_pay_index_2019 cpi_index_2019 rent_index_2019 rent_squeeze_index_2019 house_price_index_2019 mortgage_rate payment_squeeze_index_2019 young_housing_overburden_per_100; do
  awk -F, -v m="$m" '$1=="DEU" && $4==m' data/clean/comparable_step3_paid.csv | tail -1
done

# Jobs, graduates and living with parents
awk -F, '$1=="DEU" && ($4=="jobless_per_1000" || $4=="jobless_per_1000_25_34" || $4=="neet_per_1000" || $4=="seekers_per_100_openings")' data/clean/comparable_step1_job.csv | tail -8
grep '^DEU,.*,grads_in_nongrad_jobs_per_100,' data/clean/comparable_step2_real_job.csv | grep -E ',(2019|2025),'
grep '^DEU,.*,with_parents_per_100,' data/clean/comparable_step4_life.csv | grep -E ',(2019|2025),'

# Second pay check, age medians, loan rates, city data, rules, take-home tax
grep '^DEU,' data/clean/pay_checks.csv
grep '^DEU,' data/clean/home_pay.csv | grep -E ',(2019|2025)'
grep '^DEU,' data/clean/mortgage_rates.csv | tail -2
grep '^DEU,' data/clean/home_rates.csv | tail -2
grep '^DEU,' data/clean/home_prices.csv data/clean/home_rents.csv
grep '^DEU,' data/clean/home_take_home.csv
```

Rebuild all countries from scratch (about 1 GB first download): `python3 pipeline/build.py` (or `--offline`).

**Publisher pages:** [ILOSTAT](https://ilostat.ilo.org/data/) · [Eurostat](https://ec.europa.eu/eurostat/data/database) · [OECD Data Explorer](https://data-explorer.oecd.org/) · [Destatis earnings](https://www.destatis.de/EN/Themes/Labour/Earnings/_node.html) · [Destatis real/nominal wages](https://www.destatis.de/DE/Themen/Arbeit/Verdienste/Realloehne-Nominalloehne/_inhalt.html) · [BA Entgeltstatistik](https://statistik.arbeitsagentur.de/SiteGlobals/Forms/Suche/Einzelheftsuche_Formular.html?topic_f=beschaeftigung-entgelt-entgelt) · [BIS property prices](https://data.bis.org/topics/RPP) · [ECB MIR](https://data.ecb.europa.eu/data/datasets/MIR) · [Deutschlandatlas](https://deutschlandatlas.bund.de/service/daten-herunterladen/aktuelle-downloaddaten/aktuelle-downloaddateien) · [NRW BORIS](https://www.boris.nrw.de/) · [Hamburg IMB](https://daten-hamburg.de/opendata/immobilienmarktberichte/IMB2026.pdf) · [Berlin GAA](https://www.berlin.de/gutachterausschuss/marktinformationen/marktanalyse/) · [Brandenburg GMB](https://gutachterausschuss.brandenburg.de/sixcms/media.php/9/GMB_Land.pdf) · [Lübeck GAA](https://www.schleswig-holstein.de/gaa/DE/gaPdf/pdf_Luebeck/gaMUeb2025Luebeck.pdf?__blob=publicationFile&v=1) · [EStG §32a](https://www.gesetze-im-internet.de/estg/__32a.html)
