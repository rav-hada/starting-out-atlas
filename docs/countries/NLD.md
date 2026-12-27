# Netherlands (NLD)

*Figures as of data built on 27 December 2026. Each is compared with the Netherlands' own 2019, in euros (EUR).*

[Country index](README.md) · [Inclusion principles](INCLUSION_PRINCIPLES.md)

## Quick takeaway

Out of every 1,000 people aged 15 to 24 in the Netherlands, about 74 had no job and were actively looking for work in the year to September 2026, up from 47 out of every 1,000 in 2019 (about 160,100 people, up from 99,700). Two official pay counts for workers of all ages disagree on whether pay beat prices: average hourly pay bought about 3% more in the year to September 2026 than in 2019 (provisional), while yearly pay per full-time job bought less than 1% more in 2025 than in 2019. Rents rose less than hourly pay, yet national house prices climbed about 65% by the year to June 2026 so the estimated monthly payment on a 30-year loan for a typical home took about 47% more of an hourly pay packet than it took in 2019 (provisional).

## End-to-end data flow

```mermaid
flowchart LR
  subgraph Sources["Official agencies & series"]
    ILO["ILOSTAT CBS LFS BA:2236 and edu series"]
    EST["Eurostat lfsi_neet_q jvs_q_r21 lfsa_eoqgan lfsa_egaed lc_lci_r2_q earn_ses22_28 ilc_lvho07a ilc_lvps08 demo_pjangroup"]
    CBS["Statistics Netherlands StatLine 84494NED age 25 to 34"]
    OECDP["OECD DSD_PRICES COICOP 2018 _T and CP041"]
    OECDW["OECD DSD_EARNINGS AV_AN_WAGE and AGE_WAGE_GAP"]
    BIS["BIS WS_SPP Q.N.628 CBS and NVM"]
    ECB["ECB MIR.M.NL.B.A2C.A.R.A.2250.EUR.N"]
    META["CBS CPI notes and IMF Art. IV Jul 2026"]
  end

  subgraph Pipeline["Pipeline scripts & clean tables"]
    P1["sources ilostat.py eurostat_youth.py job_openings.py via harmonise step1_job.py"]
    P2["sources eurostat_overqual.py ilostat_edu.py via harmonise step2_real_job.py"]
    P3["sources eurostat_lci.py oecd_wages.py oecd_cpi.py oecd_earnings.py bis_rpp.py mortgage_rates.py eurostat_overburden.py youth_pay.py via harmonise step3_paid.py and payment.py"]
    PC["pipeline price_checks.py with data manual price_checks.json"]
    P4["sources eurostat.py via harmonise step4_life.py"]
    C1["data clean comparable_step1_job.csv jobless.csv long_jobless.csv neet.csv"]
    C2["data clean comparable_step2_real_job.csv"]
    C3["data clean comparable_step3_paid.csv pay.csv pay_checks.csv youth_pay_annual.csv home_pay.csv mortgage_rates.csv inflation_counts.csv inflation_methods.csv"]
    C4["data clean comparable_step4_life.csv living_with_parents.csv"]
  end

  subgraph Views["Published JSON & site views"]
    J1["public data getting-a-job.json to Jobs /"]
    J2["public data getting-a-real-job.json data only"]
    J3["public data getting-paid.json and price-checks.json to Pay Inflation Rent Buying /getting-paid/"]
    J4["public data getting-a-life.json data only"]
    JH["Can I buy /getting-paid/#can-i-buy not included"]
  end

  ILO --> P1
  EST --> P1
  P1 --> C1 --> J1

  EST --> P2
  ILO --> P2
  P2 --> C2 --> J2

  EST --> P3
  CBS --> P3
  OECDP --> P3
  OECDW --> P3
  BIS --> P3
  ECB --> P3
  OECDW --> PC
  META --> PC
  P3 --> C3 --> J3
  PC --> C3

  EST --> P4
  P4 --> C4 --> J4

  J3 -.-> JH
```

## Metric-by-metric methodology & source rationale

"Year to September 2026" means the unweighted average of the four consecutive quarters ending with 2026-Q3; "2019" means the 2019 annual average (except 25–34 joblessness and NEET, which use four-quarter averages for every year).

### 1. Jobs

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| Looking for work (15–24) | ILOSTAT (`rplumber.ilo.org`), CBS LFS `BA:2236`: `UNE_TUNE_SEX_AGE_NB_A` / `_Q` and `POP_XWAP_SEX_AGE_NB_A` / `_Q` | 2000–2026; annual to 2025, 4-quarter mean to `2026-Q3` | `pipeline/sources/ilostat.py`, `pipeline/harmonise/step1_job.py`; thousands → people, divided by same-survey population × 1,000 | 47.2 per 1,000 (99,702 people) | `2026-Q3`: 74.0 per 1,000 (160,100 people) |
| Looking for work (25–34) | ILOSTAT `UNE_TUNE_SEX_AGE_NB_Q` / `POP_XWAP_SEX_AGE_NB_Q` (`BA:2236`) | 2010–`2026-Q3`; 4-quarter mean for every year | Same module; quarterly 2019 differs 7% from published annual 2019 | 27.4 per 1,000 (60,067 people) | `2026-Q3`: 33.5 per 1,000 (79,700 people) |
| Looking for 12 months or more (15–24) | ILOSTAT `UNE_TUNE_SEX_AGE_DUR_NB_A` (`BA:2236`) | 2000–2025; annual only (quarterly marked unreliable) | Same module; divided by same-survey population × 1,000 | 3.12 per 1,000 (6,593 people) | 2025: 3.40 per 1,000 (7,368 people) |
| Not in employment, education or training (15–24) | Eurostat `lfsi_neet_q` (quarterly LFS main indicator, break-adjusted back to 2009) | 2009–`2026-Q3`; 4-quarter mean for every year | `pipeline/sources/eurostat_youth.py`, `pipeline/harmonise/step1_job.py`; percent × 10 to per 1,000 | 55.5 per 1,000 | `2026-Q3`: 37.5 per 1,000 (2025: 39.0) |
| Open jobs & seekers per 100 openings (all ages) | Eurostat `jvs_q_r21` (NACE B–T, NSA) and ILOSTAT `UNE_TUNE_SEX_AGE_NB_Q` (15+) | 2015–`2026-Q3`; quarterly, 4-quarter mean | `pipeline/sources/job_openings.py`, `pipeline/harmonise/step1_job.py`; `100 × jobless_all ÷ openings` | 281,752 openings; 112 seekers per 100 (314,220 seeking) | `2026-Q3`: 375,775 openings; 108 seekers per 100 (405,975 seeking) |
| Annual NEET cross-check (reference table) | World Bank WDI `SL.UEM.NEET.ZS` (`data/clean/neet.csv`) | Annual, 2019 and 2025 | `pipeline/sources/worldbank.py` | 4.3% (43 per 1,000) | 2025: 3.9% (39 per 1,000) |

- **Why these sources were chosen over alternatives:** Same European survey architecture as Germany, France, Italy, and Switzerland (`docs/comparability/step1_job.md`). Because 2019 quarterly averages differ from published 2019 annual figures by 7% (ages 25–34 jobless) and 29% (NEET `lfsi_neet_q` vs `edat_lfse_20`), quarterly series are used consistently for every year including 2019 (`docs/v2/freshness.md`). Long-term joblessness remains annual because Dutch quarterly cells are marked unreliable.

### 2. Pay

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| Primary pay (nominal & real index, all ages) | Eurostat labour cost index `lc_lci_r2_q` (NACE `B-S`, `D11` wages & salaries per hour, `I20`, calendar adjusted), deflated by OECD monthly CPI (`_T`) | 2019–`2026-Q3`; quarterly, 4-quarter mean | `pipeline/sources/eurostat_lci.py`, `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 (`comparable=0`, **`provisional=1` for 2025 and `2026-Q3`**) | Nominal 100.0; Real 100.0 | `2026-Q3`: Nominal 133.64 (+33.6%); Real 103.21 (+3.2%), provisional |
| Second pay check | OECD `DSD_EARNINGS@AV_AN_WAGE` (gross mean annual wage per FTE, all ages, EUR, current prices) | 2019–2025; annual | `pipeline/sources/oecd_wages.py`, `pipeline/price_checks.py` (`OECD_SECOND`), `data/clean/pay_checks.csv`; divided by 2025 CPI (`126.68`) | €48,188.09 (index 100.0) | 2025: €61,492.13; Real 100.73 (+0.7%) |
| Young adults' pay (25–34, reference) | Statistics Netherlands (CBS) StatLine `84494NED` (`A047878` wage from employment, `53500` ages 25 to 35, median yearly, incl. part-time & part-year) | 2019–2024; annual | `pipeline/sources/youth_pay.py` (`cbs_income`), `data/clean/youth_pay_annual.csv`, `home_pay.csv` (`2024` **`provisional=1`**) | €31,500/yr | 2024: €41,900/yr (+33.0% vs CPI +22.8%), provisional |
| Pay under 30 vs all ages (four-yearly) | Eurostat Structure of Earnings Survey `earn_ses18_28` / `earn_ses22_28` | 2018, 2022; four-yearly | `pipeline/sources/eurostat.py`, `data/clean/pay.csv` (not comparable) | No 2019 (2018: €29,187 vs €44,595, 65¢) | 2022: €34,109 vs €50,942 (67¢ per €1) |
| Full-time youth wage ratio (15–24 vs 25–54) | OECD `DSD_EARNINGS@AGE_WAGE_GAP` (`Y_PA_WP`, mean) | 2002–2018 (no 2019) | `pipeline/sources/oecd_earnings.py`; `100 − gap` (`comparable=1`) | No 2019 (2010: 54.4¢) | 2018: 55.0¢ per €1 |

- **Agreement under `src/lib/verdict.ts` (±1% rule):** The two official counts **disagree** (`disagree=true`, `status="split"`) on **Pay**:
  - **Pay:** Primary hourly real pay is `103.21` (`2026-Q3`, `up`, >1% above 100) while OECD full-time annual wage check is `100.73` (2025, `same`, within ±1%); difference `2.48` points (>2).
  - **Rent-to-pay:** Primary `92.24` (`2026-Q3`, `down`) vs second count implied `93.33` (2025, `down`); agree (`disagree=false`).
  - **Loan payment-to-pay:** Primary `146.83` (`2026-Q2`, `up`) vs second count implied `146.42` (2025, `up`); agree (`disagree=false`).
  - Because primary pay covers all ages (`comparable=0`), the Netherlands is excluded from cross-country headline counts on Pay, Rent squeeze, and Buying squeeze.
- **Why these sources were chosen over alternatives:**
  - ILOSTAT's 25–34 earnings series comes from EU-SILC (`BB:` yearly survey), so `_pay_levels` rejects it (`docs/comparability/step3_paid.md`). Eurostat `lc_lci_r2_q` runs to `2026-Q3`, ahead of annual OECD `AV_AN_WAGE`.
  - CBS tables `86355NED`, `83931NED`, and `86162NED` were tested for youth pay and rejected because they lack age breakdowns on hourly pay; `84494NED` is stored for reference only because it includes part-time and part-year work (`docs/v2/pay.md`, `pipeline/sources/youth_pay.py`).

### 3. Inflation

- **Official agency & dataset:** OECD monthly national CPI (`OECD.SDD.TPS,DSD_PRICES_COICOP2018@DF_PRICES_C2018_ALL,1.0`, `_T`, methodology `N`), carrying Statistics Netherlands' national CPI.
- **Period, frequency & window:** Monthly from 2018; 2019 = `100.0`; 2024 = `122.75`; 2025 = `126.68`; 4-quarter mean ending `2026-Q3` = `129.48` (+29.5%).
- **Pipeline module & transformation:** `pipeline/sources/oecd_cpi.py` (`NEW_FLOW`), `pipeline/harmonise/step3_paid.py`, `pipeline/price_checks.py`.
- **Owner-occupied housing, IMF mark & `inflation_counts`:** `own_home = as_if_rented`. IMF Article IV mark for Prices: **`A`** (July 2026, page 75, [report PDF](https://www.imf.org/-/media/files/publications/cr/2026/english/1nldea2026001.pdf)). `data/clean/inflation_counts.csv` records as **counted**: rent, imputed rent for owners' homes (tracked via rent changes), and top-up health insurance (partial). Recorded as **left out**: compulsory basic health insurance and its deductible, buying a home, and home-loan interest.
- **Why this source was chosen over alternatives:** Monthly OECD national CPI provides consistent 4-quarter windowing through `2026-Q3` (`pipeline/sources/oecd_cpi.py`).

### 4. Rent

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| Rent index | OECD `DSD_PRICES_COICOP2018@DF_PRICES_C2018_ALL` `CP041` (actual rentals, all tenants) | 2019–`2026-Q3`; monthly, 4-quarter mean | `pipeline/sources/oecd_cpi.py`, `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 (`comparable=1`) | 100.0 | `2026-Q3`: 123.27 (+23.3%) |
| Rent-to-pay squeeze | `rent_index_2019` ÷ Eurostat `lc_lci_r2_q` nominal pay index | 2019–`2026-Q3`; matched 4-quarter window | `pipeline/harmonise/step3_paid.py` (`pay_index=133.64`, `cost_index=123.27`, `comparable=0`, `estimate=1`, **`provisional=1`**) | 100.0 | `2026-Q3`: 92.24 (−7.8%), provisional |
| Housing cost overburden (20–29) | Eurostat `ilc_lvho07a` (EU-SILC) | 2005–2025; annual | `pipeline/sources/eurostat_overburden.py` (`comparable=1`) | 20.7 per 100 | 2025: 16.6 per 100 |
| Typical city rent | Not covered | None | No Dutch city rent series is collected | — | — |

- **Why these sources were chosen over alternatives:** OECD `CP041` matches Eurostat HICP actual rentals and runs monthly to `2026-Q3` (`docs/comparability/step3_paid.md`). No Dutch city rent-level source comparison is recorded in the repository.

### 5. Home prices, mortgages & "Can I buy?"

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| House price index | BIS `WS_SPP`, key `Q.NL.N.628` (nominal, all dwellings, quality-adjusted, CBS & NVM) | 2019–`2026-Q2`; quarterly, 4-quarter mean | `pipeline/sources/bis_rpp.py`, `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 (`comparable=1`, `estimate=1`) | 100.0 | `2026-Q2`: 165.09 (+65.1%) |
| Home price to pay | `house_price_index_2019` ÷ `lc_lci_r2_q` nominal pay index | 2019–`2026-Q2`; matched 4-quarter window | `pipeline/harmonise/step3_paid.py` (`pay_index=132.53`, `cost_index=165.09`, `comparable=0`, `estimate=1`, **`provisional=1`**) | 100.0 | `2026-Q2`: 124.57 (+24.6%), provisional |
| New home-loan rate | ECB Data Portal `MIR.M.NL.B.A2C.A.R.A.2250.EUR.N` (annualised agreed rate, new loans, all fixations) | Jan 2019–Oct 2026; monthly | `pipeline/sources/mortgage_rates.py`, `pipeline/adapters/rates.py` (`comparable=1`) | 2.27% (2019 mean) | `2026-Q3`: 3.65%; Oct 2026: 3.99% |
| Monthly loan payment index | `house_price_index_2019` × 30-year annuity factor at `ecb_mir` | 2019–`2026-Q2`; matched 4-quarter window | `pipeline/harmonise/payment.py`; rebased 2019 = 100 (`comparable=1`, `estimate=1`) | 100.0 | `2026-Q2`: 194.59 (+94.6%) |
| Loan payment to pay | `payment_index_2019` ÷ `lc_lci_r2_q` nominal pay index | 2019–`2026-Q2`; matched 4-quarter window | `pipeline/harmonise/step3_paid.py` (`pay_index=132.53`, `cost_index=194.59`, `comparable=0`, `estimate=1`, **`provisional=1`**) | 100.0 | `2026-Q2`: 146.83 (+46.8%), provisional |
| City prices, lending rules & "Can I buy?" | **Not included** in `public/data/home-affordability.json` | None | `pipeline/home.py` excludes `NLD` | — | — |

- **Why these sources were chosen over alternatives:** BIS `WS_SPP` provides a unified quarterly index across all 18 economies (bulk zip fallback), and ECB `MIR.M.NL.B.A2C.A.R.A.2250.EUR.N` aligns the Netherlands with the other nine ECB-covered economies (`pipeline/sources/mortgage_rates.py`). The Netherlands is excluded from "Can I buy?" because no sourced Dutch city price, city rent, or lending limit has been added (`docs/comparability/home.md`).

### 6. Tax & take-home pay and data-only steps

- **Tax & take-home pay:** Not covered. Pay figures are before tax. No alternative Dutch tax source comparison is recorded in the repository.
- **Data-only — Step 2 (`public/data/getting-a-real-job.json`, `data/clean/comparable_step2_real_job.csv`):**
  - *Graduates 25–34 in ISCO 4–9:* Eurostat `lfsa_eoqgan` × `lfsa_egaed` (`comparable=1`; head count `estimate=1`; **breaks 2019, 2021**). `2019`: **16.9 per 100** (164,521) → `2025`: **12.4 per 100** (151,689).
  - *Graduates all ages (15+) in ISCO 4–9:* ILOSTAT `EMP_TEMP_SEX_OCU_EDU_NB_A` (`comparable=1`). `2019`: **17.2 per 100** (606,507) → `2024`: **14.5 per 100** (595,910).
  - *Graduate unemployment rate (25–34, ISCED 5–8):* ILOSTAT `UNE_DEAP_SEX_AGE_EDU_RT_A` (`comparable=1`). `2019`: **2.1 per 100** → `2025`: **3.3 per 100**.
- **Data-only — Step 4 (`public/data/getting-a-life.json`, `data/clean/comparable_step4_life.csv`):**
  - *Adults living with parents:* Eurostat EU-SILC `ilc_lvps08` × `demo_pjangroup` (`comparable=1`; head count `estimate=1`). Ages 25–34: `2019`: **10.2 per 100** (224,274) → `2025`: **10.9 per 100** (261,866). Ages 18–24: `2019`: **71.1 per 100** → `2025`: **71.5 per 100**.

## How fresh it is

The automated workflow (`.github/workflows/refresh-data.yml`) runs **every Monday at 06:17 UTC** without API keys and opens a pull request only when all checks pass. Release cadences from `data/refresh_schedule.json`:

| Figure | Publisher release cadence | Updated by | Latest period & stop reason |
|---|---|---|---|
| Consumer prices & rents (`oecd_cpi`) | Monthly | Automated Monday refresh | `2026-Q3`: whole quarters only |
| Home-loan rate (`ecb_mir`) | Monthly | Automated Monday refresh | Oct 2026 (`2026-Q3` mean): newest published |
| Hourly pay (`eurostat_lci`) | Quarterly | Automated Monday refresh | `2026-Q3`: newest published (2025 & `2026-Q3` provisional) |
| Jobless, NEET, open jobs | Quarterly | Automated Monday refresh | `2026-Q3`: newest published |
| Long-term jobless (15–24) | Yearly | Automated Monday refresh | 2025: Dutch quarters unreliable |
| House prices (`bis_rpp`) | Quarterly | Automated Monday refresh (bulk zip fallback) | `2026-Q2`: newest published |
| Second pay check (`oecd_wages`), graduates, overburden, parents | Yearly | Automated Monday refresh | 2025: newest published |
| Young adults' pay (`cbs_income`, `84494NED`) | Yearly | Automated Monday refresh | 2024: newest listed (provisional) |
| Under-30 ratio (`earn_ses`) | Every 4 years | Automated Monday refresh | 2022: newest survey |
| Inflation basket notes (`data/manual/price_checks.json`) | Annual manual review | Hand-saved file | Checked Dec 2026; review yearly |

## Methodological caveats, flags & coverage limits

- **Provisional flags (`provisional=1`):** **Both 2025 and `2026-Q3` / `2026-Q2`** rows for `nominal_pay_index_2019`, `real_pay_index_2019`, `rent_squeeze_index_2019`, `housing_squeeze_index_2019`, and `payment_squeeze_index_2019` (`eurostat_lci` / `ecb_mir`), plus **2024** `cbs_income` (`youth_pay_annual.csv` / `home_pay.csv`).
- **Dual pay-count disagreement (`split`):** Primary hourly pay (`103.21`, `up`) and OECD full-time annual wage (`100.73`, `same`) disagree under `src/lib/verdict.ts` (difference `2.48` > 2). Pay and all pay ratios are also **`comparable=0`** (all ages, excluded from cross-country headline counts).
- **Survey breaks (`break_in_series=1`, spliced/kept):** **2021** on CBS LFS / EU-LFS job and graduate series; **2019** (the base year) and **2021** on `grads_in_nongrad_jobs_*` (`lfsa_eoqgan`).
- **NEET fall is likely overstated by the 2021 break:** Eurostat `lfsi_neet_q` moves from `55.5` per 1,000 (2019) to `37.5` (`2026-Q3`), with most of the drop occurring between late 2020 and early 2021 when the survey changed. World Bank's annual series (`data/clean/neet.csv`) moves only from `43` (2019) to `39` per 1,000 (2025). Read NEET as roughly level to lower, not a one-third fall.
- **2019 quarterly baselines:** `jobless_*_25_34` (7% gap vs published 2019 year) and `neet_per_1000` (29% gap) use four-quarter averages for every year including 2019.
- **Young adults' pay includes part-time and part-year work:** `cbs_income` (`84494NED`) moves with hours worked, so the euro level cannot be compared across countries.
- **Estimate flags (`estimate=1`):** `house_price_index_2019`, `payment_index_2019`, `housing_squeeze_index_2019`, `payment_squeeze_index_2019`, `rent_squeeze_index_2019`, `grads_in_nongrad_jobs_people`, and `with_parents_people`.
- **Basket & coverage limits:** Dutch CPI prices owner-occupied homes via imputed rent and excludes buying a home, loan interest, and compulsory basic health insurance ([CBS methodology](https://www.cbs.nl/nl-nl/longread/diversen/2026/cpi-lange-onderzoeksbeschrijving/1-wat-meet-de-cpi-)). No city rents, city house prices, lending rules, or tax/take-home model; excluded from "Can I buy?".
- **Licences (`data/manual/source_licences.json`):** CBS (`cbs_income`, `cpi_nld`) and ILOSTAT are CC BY 4.0; Eurostat, OECD, ECB MIR, and BIS are open with attribution; IMF Article IV is `quoted_with_credit`.

## How to check it yourself

Run from the repository root (Python 3.13 required):

```sh
npm run setup          # once
npm run verify:data    # confirms clean CSVs and public JSONs match
.venv/bin/python -m pytest tests/pipeline/test_youth_pay.py tests/pipeline/test_harmonise_step1_job.py \
  tests/pipeline/test_step1_latest.py tests/pipeline/test_harmonise_step3_paid.py
```

Inspect the Netherlands' rows (`NLD`):

```sh
for m in nominal_pay_index_2019 real_pay_index_2019 cpi_index_2019 rent_index_2019 rent_squeeze_index_2019 \
         house_price_index_2019 mortgage_rate payment_squeeze_index_2019 young_housing_overburden_per_100; do
  awk -F, -v m="$m" '$1=="NLD" && $4==m && ($3==2019 || $3>=2025)' data/clean/comparable_step3_paid.csv
done
for m in jobless_people jobless_per_1000 jobless_people_25_34 jobless_per_1000_25_34 long_jobless_people \
         long_jobless_per_1000 neet_per_1000 seekers_per_100_openings; do
  awk -F, -v m="$m" '$1=="NLD" && $4==m && ($3==2019 || $3>=2025)' data/clean/comparable_step1_job.csv
done
awk -F, '$1=="NLD" && ($3==2019 || $3==2025)' data/clean/neet.csv
grep '^NLD,' data/clean/youth_pay_annual.csv
grep '^NLD,' data/clean/pay.csv | tail -1
grep '^NLD,' data/clean/pay_checks.csv
grep '^NLD,' data/clean/mortgage_rates.csv | tail -2
```

Full rebuild (~0.9 GB first run): `npm run data`, then `git diff -- data/clean | grep -E '^[+-]NLD,'`.

**Direct publisher links:**
[Eurostat `lc_lci_r2_q`](https://ec.europa.eu/eurostat/databrowser/view/lc_lci_r2_q/default/table) ·
[OECD `AV_AN_WAGE`](https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_EARNINGS%40AV_AN_WAGE&df[ag]=OECD.ELS.SAE) ·
[CBS StatLine `84494NED`](https://opendata.cbs.nl/statline/#/CBS/nl/dataset/84494NED/table) ·
[OECD `DSD_PRICES`](https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_PRICES%40DF_PRICES_ALL&df[ag]=OECD.SDD.TPS) ·
[ILOSTAT](https://ilostat.ilo.org/data/) ·
[Eurostat `lfsi_neet_q`](https://ec.europa.eu/eurostat/databrowser/view/lfsi_neet_q/default/table) ·
[Eurostat `jvs_q_r21`](https://ec.europa.eu/eurostat/databrowser/view/jvs_q_r21/default/table) ·
[Eurostat `ilc_lvho07a`](https://ec.europa.eu/eurostat/databrowser/view/ilc_lvho07a/default/table) ·
[Eurostat `earn_ses22_28`](https://ec.europa.eu/eurostat/databrowser/view/earn_ses22_28/default/table) ·
[BIS `WS_SPP`](https://data.bis.org/topics/RPP) ·
[ECB `MIR`](https://data.ecb.europa.eu/data/datasets/MIR) ·
[World Bank NEET](https://data.worldbank.org/indicator/SL.UEM.NEET.ZS)
