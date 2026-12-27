# Sweden (SWE)

*Figures as of data built on 27 December 2026. Each is compared with Sweden's own 2019, in Swedish kronor.*

[Country index](README.md) · [Inclusion principles](INCLUSION_PRINCIPLES.md)

## Quick takeaway

Out of every 1,000 people aged 15 to 24 in Sweden, 140 had no job and were looking for one in the year to September 2026, up from 111 in 2019, and out of every 1,000 aged 25 to 34, 74 were looking, up from 55 in 2019. Average full-time monthly pay for employees aged 25 to 34 rose from 31,600 kronor in 2019 to 38,700 kronor in 2025, which bought about 30,900 kronor in 2019 money (down 2.1% after Sweden's mortgage-interest-inclusive consumer price index), and the second official pay count agrees. Even though national house prices rose 14% against 22% pay growth between 2019 and 2025, higher loan rates (1.52% to 2.93%) lifted the estimated monthly payment on a 30-year home loan by 37%, taking 12% more of pay in 2025 than in 2019.

"Year to September 2026" means the mean of the four quarters ending in September 2026. "2019" means the 2019 annual mean.

## End-to-end data flow

```mermaid
flowchart LR
    subgraph Sources["Official agencies & series"]
        S_ILO["ILOSTAT BA-2519 UNE_TUNE, POP_XWAP & DUR"]
        S_EU_JOB["Eurostat lfsi_neet_q & jvs_q_r21"]
        S_SCB["Statistics Sweden AM0110 LonYrkeAlder4A & 4AN 25-34"]
        S_EU_LCI["Eurostat lc_lci_r2_q B-S D11 I20 CA"]
        S_OECD_P["OECD DSD_PRICES_COICOP2018 _T and CP041"]
        S_OECD_G["OECD DSD_EARNINGS AGE_WAGE_GAP"]
        S_BIS["BIS WS_SPP Q.SE.N.628 from SCB"]
        S_ECB["ECB MIR.M.SE.B.A2C.A.R.A.2250.SEK.N"]
        S_EU_S24["Eurostat lfsa_eoqgan, lfsa_egaed, ilc_lvho07a, ilc_lvps08, demo_pjangroup"]
        S_MAN["data/manual/price_checks.json CPI notes & IMF grade"]
    end

    subgraph Pipeline["Pipeline scripts & clean tables"]
        P_JOB["ilostat_youth.py, eurostat_youth.py, job_openings.py -> step1_job.py"]
        P_PAID["youth_pay.py, oecd_cpi.py, bis_rpp.py, mortgage_rates.py -> step3_paid.py"]
        P_CHK["eurostat_lci.py, price_checks.py & oecd_earnings.py"]
        P_S24["eurostat_overqual.py, ilostat_edu.py, eurostat.py -> step2 & step4"]
        C_CSV["data/clean/comparable_step1..4.csv, youth_pay_annual.csv, pay_checks.csv, mortgage_rates.csv"]
    end

    subgraph Views["Published JSON & site views"]
        J_JOB["public/data/getting-a-job.json -> Jobs /"]
        J_PAID["public/data/getting-paid.json -> Pay, Inflation, Rent, Buying /getting-paid/"]
        J_CHK["public/data/price-checks.json -> Pay check & CPI notes /getting-paid/"]
        J_DATA["getting-a-real-job.json & getting-a-life.json -> data-only"]
        J_CIB["Can I buy? /getting-paid/#can-i-buy -> 4 areas"]
    end

    S_ILO --> P_JOB
    S_EU_JOB --> P_JOB
    S_SCB --> P_PAID
    S_OECD_P --> P_PAID
    S_BIS --> P_PAID
    S_ECB --> P_PAID
    S_EU_LCI --> P_CHK
    S_OECD_G --> P_CHK
    S_MAN --> P_CHK
    S_EU_S24 --> P_S24

    P_JOB --> C_CSV
    P_PAID --> C_CSV
    P_CHK --> C_CSV
    P_S24 --> C_CSV

    C_CSV --> J_JOB
    C_CSV --> J_PAID
    C_CSV --> J_CHK
    C_CSV --> J_DATA
    P_PAID -.-> J_CIB
```

## Metric-by-metric methodology & source rationale

### 1. Jobs

Jobless figures come from Statistics Sweden's (SCB) part of the EU Labour Force Survey via ILOSTAT series `BA:2519`. Per-1,000 rates divide by all people in that age group (students included), not only the labour force.

| Metric | Agency & series / dataset ID | Period & windowing | Pipeline module & transformation | 2019 -> latest |
|---|---|---|---|---|
| Looking for work, 15–24 | [ILOSTAT](https://ilostat.ilo.org/data/) `UNE_TUNE_SEX_AGE_NB_A` / `POP_XWAP_SEX_AGE_NB_A` and `_Q` (`BA:2519`) | 2019 annual mean -> year to Sep 2026 (`2026-Q3`) | `pipeline/sources/ilostat_youth.py`, `pipeline/harmonise/step1_job.py`; `1000 × count / pop` | 110.8/1,000 (128,245) -> 140.4/1,000 (172,825) |
| Looking for work, 25–34 | ILOSTAT same indicators (`BA:2519`, `AGE_10YRBANDS_Y25-34`) | 2019 annual mean -> year to Sep 2026 (`2026-Q3`) | Same modules; `1000 × count / pop` | 54.8/1,000 (79,016) -> 74.4/1,000 (100,000) |
| Looking for 12+ months, 15–24 | ILOSTAT `UNE_TUNE_SEX_AGE_DUR_NB_A` (`DUR_AGGREGATE_MGE12`, `BA:2519`) | 2019 -> **2025** (annual only; no 2019 quarters) | `ilostat_youth.py`, `step1_job.py`; 2025 flagged **unreliable** (small sample) | 2.82/1,000 (3,260) -> 5.17/1,000 (6,297) |
| Not in work, education or training (NEET), 15–24 | [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/lfsi_neet_q/default/table) `lfsi_neet_q` (quarterly throughout) | `2019-Q4` (4-qtr mean) -> `2026-Q3` (4-qtr mean) | `eurostat_youth.py`, `step1_job.py`; rebased to quarterly series throughout | 52.0/1,000 -> 47.8/1,000 (2025: 49.5/1,000) |
| Open jobs & seekers per 100 openings, all ages | [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/jvs_q_r21/default/table) `jvs_q_r21` (`JOBVAC`, NACE Rev. 2.1 `B-T`, `TOTAL`, `NSA`); seekers from ILOSTAT 15+ (`BA:2519`) | 2019 -> **2023** (stopped before 2024 vacancy survey break) | `pipeline/sources/job_openings.py`, `step1_job.py`; `100,000 × seekers_ths / openings` | 117,976 -> 146,453 open jobs (2023); 319 -> 300 seekers per 100 openings (2023; 376,330 -> 439,564 seekers in 2023) |

**Why these sources were chosen:**
- **ILOSTAT (`BA:2519`)** keeps count and denominator from one survey. No alternative source comparison for Sweden's jobless counts is recorded in the repository.
- **Eurostat `lfsi_neet_q` replaces `edat_lfse_20` for every year** because the 2019 quarterly mean differed from `edat_lfse_20` by more than 2% (`step1_job.py` `REBASE_OVER = 0.02`; `lfsi_neet_q` is break-corrected back to 2009).
- **Open jobs stop at 2023** in `getting-a-job.json` because Statistics Sweden launched a new vacancy survey in 2024 (declared as an unlinked break on `job_openings` in `pipeline/adapters/steps.py`); later rows remain in `comparable_step1_job.csv` (`2024: 123,645`, `2025: 104,225`, `2026-Q3: 106,925`, `476` seekers per 100) but are excluded from the 2019 comparison.

### 2. Pay

Sweden is one of four economies (with USA, Japan, and the UK) whose primary pay series comes directly from the national office's age-specific table (`YOUTH_SERIES` in `pipeline/harmonise/step3_paid.py`).

| Metric | Agency & series / dataset ID | Period & windowing | Pipeline module & transformation | 2019 -> latest |
|---|---|---|---|---|
| Primary pay series (25–34, mean monthly FTE, gross) | [Statistics Sweden](https://www.statistikdatabasen.scb.se/pxweb/en/ssd/START__AM__AM0110__AM0110A/) `AM0110` tables `LonYrkeAlder4A` (`000000C4`) and `LonYrkeAlder4AN` (`000007BN`) | 2019 -> 2025 (annual; spliced at 2023) | `pipeline/sources/youth_pay.py` (`fetch_swe`), `pipeline/adapters/pay.py`, `step3_paid.py`; rebased 2019 = 100 | 31,600 -> 38,700 SEK/month (+22.47%, `122.47`); after prices `real_pay_index_2019` = `97.94` (`-2.06%`, ~30,948 SEK in 2019 money) |
| Second pay count (all ages, hourly, gross) | [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/lc_lci_r2_q/default/table) `lc_lci_r2_q` (NACE `B-S`, `D11`, `I20`, CA) | 2019 -> year to Sep 2026 (`2026-Q3`, **provisional**) | `pipeline/sources/eurostat_lci.py`, `pipeline/price_checks.py`; divided by Sweden CPI | Index 97.62 -> 121.28; after prices `real_pay_index` = `98.98` (`-1.02%`) |
| Young vs prime-age full-time pay | [OECD](https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_EARNINGS%40AGE_WAGE_GAP&df[ag]=OECD.ELS.SAE) `DSD_EARNINGS@AGE_WAGE_GAP` (15–24 vs 25–54, full-time mean) | 2004 -> 2025 (annual) | `pipeline/sources/oecd_earnings.py`, `step3_paid.py` | 72.6 kronor per 100 (2019) -> 70.3 kronor per 100 (2025) |
| Under-30 vs all pay (data-only) | Eurostat Structure of Earnings Survey `earn_ses10..22_28` (`pay.csv`) | 2010–2022 (4-yearly) | `pipeline/sources/eurostat.py` | 2018: 38,783 vs 43,742 (89); 2022: 40,169 vs 46,956 (86) |

**Agreement / split under `src/lib/verdict.ts` (±1% rule):**
- **Pay vs living costs:** Primary 25–34 real pay (`97.94`, 2025) and the second all-ages hourly count (`98.98`, `2026-Q3`) are both below 99 (`"down"`). They **agree**, and because Sweden uses 25–34 pay from SCB, it is `comparable: true`.
- **Rent vs pay:** `rent_squeeze_index_2019` = `97.86` (2025, `down`, -2.14%), while the second count over `2026-Q3` gives `99.03` (`same`, within ±1% of 100). Under `src/lib/verdict.ts`, `agreed` is `false` and `disagree` is `false` (`|97.86 − 99.03| = 1.17 ≤ 2`), so Sweden renders as **`"same"` (neutral grey, `status: "level"`)** on rent-to-pay.
- **Loan payment vs pay:** `payment_squeeze_index_2019` = `112.26` (2025, `up`); second count `111.69` (`up`). Both agree.

**Why these sources were chosen:** Statistics Sweden provides an annual, all-sector 25–34 mean monthly full-time-equivalent salary back to 2019, preferred over OECD all-ages wages and ILOSTAT EU-SILC series. The 2023 split between `LonYrkeAlder4A` and `4AN` raised the survey's upper age limit from 66 to 68, leaving ages 25–34 untouched (`AM0110` quality declaration, section 5.1, cited in `youth_pay.py`). Eurostat `lc_lci_r2_q` serves as the live quarterly second count (`price_checks.py`).

### 3. Inflation

- **Agency & series ID:** [OECD Consumer Price Indices](https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_PRICES%40DF_PRICES_ALL&df[ag]=OECD.SDD.TPS) COICOP 2018 flow `OECD.SDD.TPS,DSD_PRICES_COICOP2018@DF_PRICES_C2018_ALL,1.0` (`SWE.M.N.CPI.IX._T.N._Z`, national CPI, monthly).
- **Period & windowing:** 2019 annual mean -> 2025: `125.05` (used with 2025 SCB pay); newest window `2026-Q3`: `125.51` (+25.5% vs 2019).
- **Pipeline module & transformation:** `pipeline/sources/oecd_cpi.py` (`NEW_FLOW`) -> `pipeline/harmonise/step3_paid.py` (rebased 2019 = 100).
- **Owner-housing treatment & IMF mark (`data/clean/inflation_methods.csv`, `inflation_counts.csv`):** **`own_home: owner_costs`**. Sweden's national CPI uses a user-cost approach that **includes mortgage interest**, municipal property fees, upkeep, and insurance (alongside tenant rents); it excludes buying a home (land is treated as an asset). Source: [Statistics Sweden CPI method (Swedish PDF)](https://www.scb.se/contentassets/a1e257bb3a574420b9d3f2ff59851c0a/pr0101_staf_2025.pdf). IMF Data Adequacy Assessment grade: **A** (July 2026 Article IV report, p. 78).
- **Why this source was chosen:** `oecd_cpi.py` chooses whichever OECD monthly flow reaches furthest, ahead of annual World Bank `FP.CPI.TOTL` (`docs/sources.md`).

### 4. Rent

- **Agency & series ID:** [OECD Consumer Price Indices](https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_PRICES%40DF_PRICES_ALL&df[ag]=OECD.SDD.TPS) `DSD_PRICES_COICOP2018@DF_PRICES_C2018_ALL` (`CP041`, actual rentals for housing, national, monthly).
- **Period & windowing:** 2019 annual mean -> 2025: `119.84` (matched to 2025 SCB pay); newest window `2026-Q3`: `123.02` (+23.0% vs 2019). Covers all tenants, not new leases or queue times.
- **Pipeline module & transformation:** `oecd_cpi.py` -> `step3_paid.py` (`rent_index_2019`, `comparable: true`; `rent_squeeze_index_2019` = `97.86` in 2025, `comparable: true`, `estimate: true`).
- **Companion housing-cost burden:** [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/ilc_lvho07a/default/table) `ilc_lvho07a` (ages 20–29, households spending >40% of disposable income on housing): 14.2 per 100 (2019) -> 15.7 per 100 (2025).
- **City rents:** Not covered in "Can I buy?": Statistics Sweden publishes rent only per square metre, and its flat prices give no flat size, so a rent could not be matched to the price. The reader types the rent, and the page says why.
- **Why this source was chosen:** OECD `CP041` equals Eurostat HICP for Sweden and gives monthly actual rentals back to 2019 (`docs/comparability/step3_paid.md`).

### 5. Home prices, mortgages & "Can I buy?"

- **House prices:** [Bank for International Settlements](https://data.bis.org/topics/RPP) `WS_SPP` `Q.SE.N.628` (nominal, national, all dwellings, from Statistics Sweden; API with bulk zip fallback in `pipeline/sources/bis_rpp.py`). 2019 -> 2025: `113.84`; year to September 2026 (`2026-Q3`): `117.43` (+17.4% vs 2019, `estimate: true`). `housing_squeeze_index_2019` (`100 × 113.84 / 122.47`) = `92.96` (2025, `comparable: true`, `estimate: true`).
- **Home-loan rate:** [European Central Bank](https://data.ecb.europa.eu/data/datasets/MIR) `MIR.M.SE.B.A2C.A.R.A.2250.SEK.N` (new home loans to households, all fixation periods, annualised agreed rate, monthly; `pipeline/sources/mortgage_rates.py`). 2019 mean: `1.52%` -> 2025 mean: `2.93%` -> year to September 2026 (`2026-Q3`): `2.76%` (October 2026: `2.86%`). Cross-checked in `mortgage_rates.py` against Statistics Sweden `FM5001C/RantaT04N` (2019 mean 1.66% vs 1.52% here).
- **Payment index & payment squeeze:** `pipeline/harmonise/payment.py` & `step3_paid.py` (`_Payment`, 30-year annuity, constant deposit share). `payment_index_2019` = `137.48` (2025) and `138.75` (`2026-Q3`, `estimate: true`). `payment_squeeze_index_2019` (`100 × 137.48 / 122.47`) = `112.26` (2025, `comparable: true`, `estimate: true`).
- **City house prices, lending rules & "Can I buy?":** **Included** (27 Dec 2026) for Stockholm, Gothenburg, Malmö and Uppsala (`pipeline/sources/housing_stretch.py`). Prices: Statistics Sweden `BO0501C` (`scb_brf_prices`, CC0), median sale price of a whole tenant-owned flat in 2025 (2019 in brackets): Greater Stockholm SEK 3,500,000 (2,950,000), Greater Gothenburg SEK 2,750,000 (2,520,000), Greater Malmö SEK 2,100,000 (1,700,000), Uppsala county SEK 2,050,000 (1,923,000). These cover the metro area or county, so the page says "in and around". The prices leave out each housing association's own debt and monthly fee. Rules: the 2026 home-loan law (Lag 2026:226): loans up to 90% of the value, and 2% of the first loan repaid each year, so the loan runs 50 years; payments at most 40% of take-home pay (estimate); about SEK 2,072 of association fees. Typical pay: Statistics Sweden, ages 25 to 34, full-time (SEK 464,400 a year).
- **Why these sources were chosen:** BIS `WS_SPP` is the single selected series for all 18 economies. ECB `MIR` (`A2C.A`) gives one harmonised definition across ten European countries (`mortgage_rates.py`). No alternative source comparison for Swedish city prices or lending rules is recorded in the repository.

### 6. Tax & take-home pay / data-only steps

- **Tax & take-home pay ("Can I buy?" only, `se_tax_law_2026`):** worked out from the 2026 income tax law for a single adult: average municipal tax 32.38%, state tax above SEK 660,400 a year, the basic allowance and the earned-income credit. At SEK 464,400 a year take-home pay is SEK 370,935. Pay in Steps 1 to 4 stays before tax.
- **Step 2 (`public/data/getting-a-real-job.json`, data-only):**
  - Graduates aged 25–34 in non-degree jobs (`ISCO 4–9`): [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/lfsa_eoqgan/default/table) `lfsa_eoqgan` (`eurostat_overqual.py`), 16.6 per 100 (2019) -> 14.5 per 100 (2025); head count (`× lfsa_egaed`, `estimate: true`) 100,812 -> 92,075.
  - Graduates all ages (15+) in non-degree jobs: ILOSTAT `EMP_TEMP_SEX_OCU_EDU_NB_A`, 15.7 per 100 (345,257) in 2019 -> 14.1 per 100 (362,185) in 2024.
  - Graduates aged 25–34 unemployed (% of labour force): ILOSTAT `UNE_DEAP_SEX_AGE_EDU_RT_A`, 4.3 per 100 (2019) -> 7.0 per 100 (2025).
  - No alternative source comparison is recorded in the repository.
- **Step 4 (`public/data/getting-a-life.json`, data-only):**
  - Living with at least one parent (`ilc_lvps08`, EU-SILC; `eurostat.py`, `step4_life.py`): ages 25–34, 5.7 per 100 (2019) -> 7.5 per 100 (2025); head count (`× demo_pjangroup` 1 January population, `estimate: true`) 81,593 -> 104,974. Ages 18–24: 53.7 per 100 (2019) -> 55.3 per 100 (2025).
  - No alternative source comparison is recorded in the repository.

## How fresh it is

The automated refresh (`.github/workflows/refresh-data.yml`, Mondays at 06:17 UTC) re-downloads API sources, checks determinism and schemas, and opens a pull request only when all checks pass (never pushing to `main`). Cadences are tracked in `data/refresh_schedule.json`.

| Figure | Publisher release cadence | Updated by | Latest period & why it stops |
|---|---|---|---|
| Home-loan rate (`ecb_mir`) | Monthly | Weekly automated refresh | October 2026 (newest month; ratio uses `2026-Q3` / 2025) |
| Prices and rents (`oecd_cpi`) | Monthly | Weekly automated refresh | Year to Sep 2026 (`2026-Q3`, whole quarters) |
| Jobs & NEET (`ilostat`, `eurostat`) | Quarterly | Weekly automated refresh | July to September 2026 (`2026-Q3`) |
| Hourly wages, second pay count (`eurostat_lci`) | Quarterly | Weekly automated refresh | July to September 2026 (`2026-Q3`, provisional) |
| House prices (`bis_rpp`) | Quarterly | Weekly automated refresh | July to September 2026 (`2026-Q3`) |
| Open jobs (`eurostat_jvs`) | Quarterly | Weekly automated refresh | Compared to **2023** only (new vacancy survey in 2024) |
| Pay at 25–34 (`scb_salary`) | Yearly (spring) | Weekly automated refresh | 2025; every ratio using Sweden's pay stops at 2025 |
| Long-term jobless, graduates, OECD wage gap, overburden, living with parents | Yearly | Weekly automated refresh | 2025 (all-ages ILO graduates: 2024) |
| CPI basket notes & IMF grade | When method changes / yearly | Hand-saved (`data/manual/price_checks.json`) | Reviewed December 2026 |

**Hand-saved inputs:** Only Sweden's CPI basket quotes and IMF adequacy mark in `data/manual/price_checks.json`.

## Methodological caveats, flags & coverage limits

- **2024 vacancy survey break ends open-jobs comparison at 2023:** Statistics Sweden launched a new vacancy survey in 2024 (`break_in_series=1` in `comparable_step1_job.csv`). Newer counts exist in the clean CSV (`2024–2026-Q3`), but `getting-a-job.json` stops Sweden's open jobs and seekers-per-100-openings comparison at **2023** (`coverage: partial, survey_break`).
- **2021 EU Labour Force Survey break:** All Sweden jobless, long-term jobless, NEET, and graduate measures carry `break_in_series=1` in 2021. Students looking for work are included in ages 15–24.
- **Long-term jobless small-sample flag:** ILOSTAT flags Sweden's 2025 long-term jobless value (5.17 per 1,000; 6,297 people) as **unreliable** (small sample), and Sweden has no 2019 quarters, so the series stays yearly.
- **Owner-occupied mortgage interest is inside CPI:** Rising interest rates directly lifted Sweden's CPI (`owner_costs`), making real pay look weaker than in countries that exclude mortgage interest.
- **Pay is an annual mean, spliced at 2023:** SCB's `AM0110` series is an average (pulled up by high earners) and runs only once a year to 2025, holding back Sweden's real-pay, rent-squeeze, and payment-squeeze ratios relative to `2026-Q3` cost data. The 2023 table change (upper age 66 -> 68) is flagged `spliced=True` and does not affect ages 25–34.
- **Provisional second pay count:** `eurostat_lci` (`lc_lci_r2_q`) carries `provisional=1` for `2026-Q3`.
- **Rent-squeeze neutral grey verdict:** Primary 25–34 rent-to-pay (`97.86`, 2025) is slightly below 99 (`down`), while the second count (`99.03`, `2026-Q3`) sits within ±1% of 100 (`same`), leaving the verdict neutral grey under `src/lib/verdict.ts`.
- **Estimates:** `house_price_index_2019`, `housing_squeeze_index_2019`, `rent_squeeze_index_2019`, `payment_index_2019`, `payment_squeeze_index_2019`, `grads_in_nongrad_jobs_people`, and `with_parents_people` carry `estimate=1`.
- **All-tenant rents & national home prices:** Neither city-level asking rents/queue times nor Stockholm/Gothenburg house prices are covered.
- **Coverage limits:** no city rents; prices are metro-area figures and lag to 2025; the stepped-down repayment (1% between 50% and 70% of the value) is not modelled.

## How to check it yourself

Run from the repository root (Python 3.13, Node v24.22.1):

```sh
npm run setup          # once
npm run verify:data    # confirms clean CSVs and published JSON match
.venv/bin/python -m pytest tests/pipeline/test_se_pay.py tests/pipeline/test_youth_pay.py
```

Inspect Sweden's rows directly (`SWE` is the ISO3 code in the data):

```sh
awk -F, '$1=="SWE" && ($4=="real_pay_index_2019" || $4=="rent_index_2019" || $4=="payment_squeeze_index_2019")' data/clean/comparable_step3_paid.csv | tail -6
grep '^SWE,' data/clean/youth_pay_annual.csv
awk -F, '$1=="SWE" && ($4=="jobless_per_1000" || $4=="job_openings")' data/clean/comparable_step1_job.csv | tail -6
awk -F, '$1=="SWE" && $4=="grads_in_nongrad_jobs_per_100"' data/clean/comparable_step2_real_job.csv | tail -2
awk -F, '$1=="SWE" && $4=="with_parents_per_100"' data/clean/comparable_step4_life.csv | tail -2
grep '^SWE,' data/clean/pay_checks.csv
grep '^SWE,' data/clean/mortgage_rates.csv | tail -2
```

To rebuild all 18 countries from scratch (about 0.9 GB first download): `npm run data` (no Sweden-only build). Licences are recorded in `data/manual/source_licences.json`.

**Publisher pages:** [Statistics Sweden AM0110](https://www.statistikdatabasen.scb.se/pxweb/en/ssd/START__AM__AM0110__AM0110A/) · [SCB CPI method (PDF)](https://www.scb.se/contentassets/a1e257bb3a574420b9d3f2ff59851c0a/pr0101_staf_2025.pdf) · [ILOSTAT](https://ilostat.ilo.org/data/) · [Eurostat](https://ec.europa.eu/eurostat/data/database) · [OECD Data Explorer](https://data-explorer.oecd.org/) · [BIS house prices](https://data.bis.org/topics/RPP) · [ECB MIR loan rates](https://data.ecb.europa.eu/data/datasets/MIR)
