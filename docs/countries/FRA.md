# France (FRA)

*Figures as of data built on 27 December 2026. Each is compared with France's own 2019, in euros.*

[Country index](README.md) · [Inclusion principles](INCLUSION_PRINCIPLES.md)

## Quick takeaway

In the year to September 2026, 92 out of every 1,000 people aged 15 to 24 in France had no job and were actively looking for one (up from 70 in 2019), while 85 out of every 1,000 aged 25 to 34 were looking (about flat against 86 in 2019). Hourly wages before tax for employees of **all ages** bought about 1% more after consumer price rises in the year to September 2026 than in 2019 (roughly level, matching the OECD all-ages full-time check in 2025), and France is marked not directly comparable on pay because the series covers all ages. Higher home-loan rates drove the estimated monthly payment on a 30-year loan for the same home to take about 22% more of a worker's pay packet in the year to June 2026 than in 2019, even as all-tenant rents rose more slowly than pay.

## End-to-end data flow

```mermaid
flowchart LR
  subgraph Sources["Official agencies & series"]
    S1["ILOSTAT UNE_TUNE/POP_XWAP (INSEE LFS BA:148)"]
    S2["Eurostat lfsq_upgal, lfsi_neet_q & jvs_q_r21"]
    S3["Eurostat lc_lci_r2_q (B-S, D11 hourly wages, I20)"]
    S4["OECD DSD_EARNINGS AV_AN_WAGE (second pay check)"]
    S5["ILOSTAT EAR_EHRM/EAR_EHRA (15-24 net) & OECD wage gap"]
    S6["OECD DSD_PRICES CPI _T & CP041 rent (INSEE)"]
    S7["BIS WS_SPP Q.N.628 (INSEE house prices)"]
    S8["ECB MIR M.FR.B.A2C.A.R.A.2250.EUR.N"]
    S9["Eurostat lfsa_eoqgan, ilc_lvho07a, ilc_lvps08 & demo_pjangroup"]
  end

  subgraph Pipeline["Pipeline scripts & clean tables"]
    P1["ilostat_youth.py, eurostat_youth.py, job_openings.py -> step1_job.py"]
    P2["eurostat_lci.py, oecd_cpi.py, ilostat.py, oecd_earnings.py -> step3_paid.py"]
    P3["pay_second.py & price_checks.py (price_checks.json)"]
    P4["bis_rpp.py, mortgage_rates.py, eurostat_overburden.py -> step3_paid.py"]
    P5["eurostat_overqual.py, eurostat.py -> step2_real_job.py, step4_life.py"]
    C1["comparable_step1_job.csv"]
    C2["comparable_step3_paid.csv, pay.csv"]
    C3["pay_checks.csv, inflation_methods.csv, inflation_counts.csv"]
    C4["mortgage_rates.csv"]
    C5["comparable_step2_real_job.csv, comparable_step4_life.csv"]
  end

  subgraph Views["Published JSON & site views"]
    J1["getting-a-job.json -> Jobs /"]
    J2["getting-paid.json & price-checks.json -> Pay, Inflation, Rent, Buying /getting-paid/"]
    J3["Can I buy? /getting-paid/#can-i-buy (not included)"]
    J4["getting-a-real-job.json & getting-a-life.json (data-only)"]
  end

  S1 --> P1
  S2 --> P1
  P1 --> C1
  C1 --> J1
  S3 --> P2
  S5 --> P2
  S6 --> P2
  S7 --> P4
  S8 --> P4
  P2 --> C2
  P4 --> C2
  P4 --> C4
  S4 --> P3
  P3 --> C3
  C2 --> J2
  C3 --> J2
  C4 --> J2
  C4 -.-> J3
  S9 --> P5
  P5 --> C5
  C5 --> J4
```

*`sources.json` records licence terms and dataset metadata for every source ID above. France has no city house prices, city rents, tax tables, or lending rules in the repository, so it is absent from `home-affordability.json`.*

## Metric-by-metric methodology & source rationale

### 1. Jobs (Step 1: `getting-a-job.json`)

- **Looking for work, aged 15–24 (`jobless_per_1000`, `jobless_people`):** `ILOSTAT` (`ilostat`, INSEE Employment Survey `BA:148`), `UNE_TUNE_SEX_AGE_NB_Q / POP_XWAP_SEX_AGE_NB_Q`. Head count: `514,325` in 2019 and `727,232` in the year to September 2026. Rate per 1,000 aged 15–24: `70.2` in 2019 and `91.9` in the year to September 2026.
- **Looking for work, aged 25–34 (`jobless_per_1000_25_34`, `jobless_people_25_34`):** Same `ILOSTAT` `BA:148` survey. Head count: `652,046` in 2019 and `672,431` in the year to September 2026. Rate per 1,000 aged 25–34: `85.9` in 2019 and `85.1` in the year to September 2026.
- **Looking for a year or more (`long_jobless_people`, `long_jobless_per_1000`):** Eurostat **`lfsq_upgal`** share × `ILOSTAT` `BA:148` jobless count (`eurostat`). Used **quarterly throughout** because 2019 quarterly averages (`133,850` in `2019-Q4` mean, `18.28` per 1,000) differed from the published 2019 annual figure (`126,200`) by 6%. Year to September 2026: `77,674` people (`9.82` per 1,000 aged 15–24).
- **Not in work, education or training (`neet_per_1000`):** Eurostat `lfsi_neet_q` (2019 annual `edat_lfse_20` kept because within 2% of quarters): `106.0` per 1,000 aged 15–24 in 2019 and `116.0` in the year to September 2026.
- **Open jobs (`job_openings`, `seekers_per_100_openings`, `comparable=0`):** Eurostat `jvs_q_r21` (`eurostat_jvs`, NACE Rev. 2.1 sections B–T, NSA, all ages), paired with `ILOSTAT` all-ages unemployed (`2.49 million` in 2019; `2.62 million` in the year to September 2026). Openings averaged `395,092` in 2019 and `472,388` in the year to September 2026 (`631` to `554` seekers per 100 openings).
- **Pipeline modules & windowing:** `pipeline/sources/ilostat_youth.py`, `pipeline/sources/eurostat_youth.py`, `pipeline/sources/job_openings.py` → `pipeline/harmonise/step1_job.py` → `data/clean/comparable_step1_job.csv`. "Now" is the four-quarter average ending September 2026 (`2026-Q3`).
- **Why chosen over alternatives:** Eurostat `lfsi_neet_q` replaced `ILOSTAT` NEET, which pointed the opposite way for France since 2019 (`126` → `107` vs Eurostat's `106` → `110` in 2025; cause in ILO processing unverified). `jvs_q_r21` replaced `jvs_q_nace2`, which stopped at 2025-Q4 (`docs/comparability/step1_job.md`).

### 2. Pay (Step 3: `getting-paid.json` & `price-checks.json`)

- **Primary pay series (`nominal_pay_index_2019`, `real_pay_index_2019`, `comparable=0`):** Eurostat labour cost index (`eurostat_lci`, dataset `lc_lci_r2_q`, sections B–S, component `D11` wages and salaries per hour worked, index `I20`, calendar-adjusted, **all ages**, gross). Full year 2025: nominal `116.82`, CPI `116.04`, real **`100.68`**. Year to September 2026: nominal `118.61` (about 19% higher than 2019), CPI `117.67` (about 18% higher), real **`100.80`** (about 0.8% higher — within ±1%).
- **Second pay check (`data/clean/pay_checks.csv`):** OECD `DSD_EARNINGS@AV_AN_WAGE` (`oecd_wages`, average annual gross pay per full-time-equivalent employee, all ages, annual). 2025 against 2019: `€38,078.28` to `€44,303.99`, real **`100.27`** (about 0.3% more — within ±1%).
- **Dual-count verdict (`src/lib/verdict.ts`, ±1% rule):** Both counts point the same way on all three slices — Pay **flat** (`same`: `100.80` / `100.27`), Rent squeeze **down** (`93.06` / `93.68`), Payment squeeze **up** (`121.70` / `123.11`). France stays `comparable=0` (`broke`) in cross-country comparisons because `eurostat_lci` covers all ages rather than 25–34.
- **Young people's hourly pay (`data/clean/pay.csv`, `comparable_step3_paid.csv`, `comparable=0`):** `ILOSTAT` `EAR_EHRA_SEX_AGE_NB_A` (mean, 15–24 vs 25+) and `EAR_EHRM_SEX_AGE_NB_A` (median, 15–24) from the French Employment Survey — recorded **net (after social contributions)** rather than gross: `€8.85/hr` (2019) to `€10.53/hr` (2025; `€9.08` in 2019 prices), or `60.8` cents per euro in 2019 and `61.3` cents in 2025 (`youth_pay_index_2019 = 116.74`, median). OECD `DSD_EARNINGS@AGE_WAGE_GAP` (full-time 15–24 vs 25–54): `66.9` cents in 2018 (no 2019 value).
- **Pipeline modules:** `pipeline/sources/eurostat_lci.py`, `pipeline/sources/ilostat.py`, `pipeline/sources/oecd_earnings.py`, `pipeline/sources/pay_second.py`, `pipeline/harmonise/step3_paid.py`, `pipeline/price_checks.py`.
- **Why chosen over alternatives:** `ILOSTAT`'s French 25–34 Employment Survey series reports **net** pay and crosses Eurostat LFS breaks in 2021 and 2024 (`docs/comparability/step3_paid.md`), so `eurostat_lci` (quarterly, gross, to `2026-Q3`) replaced OECD yearly wages as primary on 26 December 2026.

### 3. Inflation (Step 3: `getting-paid.json` & `price-checks.json`)

- **Series & endpoint:** OECD `DSD_PRICES` (`oecd_cpi`, INSEE national monthly CPI `_T`, all households).
- **Period & windowing:** 2025: `116.04`. Four quarters to September 2026 (`2026-Q3`): `117.67` (about 18% higher than 2019).
- **Owner-occupied housing, IMF mark & `inflation_counts.csv`:** Counts rent and top-up (*mutuelle*) health insurance. Leaves out **owners' homes / buying a home** (`not_counted`), home-loan interest, and public health insurance. **IMF Data Adequacy mark: A** (Article IV report, July 2026, page 65).
- **Pipeline modules:** `pipeline/sources/oecd_cpi.py`, `pipeline/harmonise/step3_paid.py`, `pipeline/price_checks.py`.
- **Why chosen over alternatives:** OECD monthly CPI replaced annual World Bank CPI in Step 3 for quarterly freshness; no other French CPI source comparison is recorded in the repository.

### 4. Rent (Step 3: `getting-paid.json`)

- **Rent index (`rent_index_2019`):** OECD `DSD_PRICES` `CP041` (`oecd_cpi`, actual rentals for housing, national, monthly, mostly existing tenants, `comparable=1`). 2025: `109.00`; year to September 2026: `110.38` (about 10% higher than 2019).
- **Rent-to-pay squeeze (`rent_squeeze_index_2019`, `comparable=0`):** Year to September 2026: **`93.06`** (for every €100 of pay rent took in 2019, the same existing rent takes about €93, `estimate=1`).
- **Housing overburden (`young_housing_overburden_per_100`):** Eurostat `ilc_lvho07a` (ages 20–29, households spending >40% of disposable income on housing, `comparable=1`): `10.4` per 100 in 2019 and `8.7` in 2025 (`break_in_series=1` in 2020 and 2022).
- **City rents:** **Not covered** (none loaded, and no search for French city rents is recorded in the repository).
- **Pipeline modules:** `pipeline/sources/oecd_cpi.py`, `pipeline/sources/eurostat_overburden.py`, `pipeline/harmonise/step3_paid.py`.
- **Why chosen over alternatives:** No alternative source comparison is recorded in the repository for French rent data.

### 5. Home prices, mortgages & "Can I buy?" (`getting-paid.json`)

- **House price index (`house_price_index_2019`):** Bank for International Settlements (`bis_rpp`), `WS_SPP Q.N.628` (from INSEE, national, all dwellings, quality-adjusted; `estimate=1`). Full year 2025: `114.79`; four quarters to June 2026 (`2026-Q2`): **`114.59`** (about 15% above 2019). `housing_squeeze_index_2019` (`comparable=0`): `97.11` (hourly wages rose `18.00%` over the same period).
- **Home-loan rate (`mortgage_rate`, `mortgage_rates.csv`):** European Central Bank MIR (`ecb_mir`), `MIR.M.FR.B.A2C.A.R.A.2250.EUR.N` (new home loans to households, all fixation periods, annualised agreed rate, monthly). 2019 mean `1.36%`, 2025 mean `3.02%`, year to September 2026 mean **`3.10%`**, October 2026 **`3.23%`** (`comparable=1`).
- **Loan payment squeeze (`payment_index_2019`, `payment_squeeze_index_2019`):** 30-year loan payment applied to BIS house prices (`pipeline/harmonise/payment.py`, `estimate=1`). Year to June 2026 (`2026-Q2`, latest matched period): payment index `143.60` (about 44% higher payment), payment squeeze **`121.70`** (about 22% more of a worker's pay packet than in 2019; `comparable=0` because of `eurostat_lci` all-ages pay).
- **City house prices & lending rules:** **Not covered** (none loaded, and no search for French city house prices is recorded in the repository).
- **"Can I buy?" inclusion:** **Not included** in `/getting-paid/#can-i-buy` or `home-affordability.json` (no French city prices, city rents, tax tables, or lending rules).
- **Why chosen over alternatives:** No alternative source comparison is recorded in the repository for French house prices or mortgage rates.

### 6. Tax & take-home pay / Data-only steps

- **Take-home pay:** **Not covered.** Pay since 2019 (`eurostat_lci` and OECD check) is before tax; young people's hourly pay (`ILOSTAT`) is after social contributions. No French tax calculation exists in the pipeline.
- **Step 2 — Graduates (`getting-a-real-job.json`, data-only):** Eurostat `lfsa_eoqgan` (`eurostat_oq`, ages 25–34, `comparable=1`): `23.8` per 100 employed graduates (`757,721`, `× lfsa_egaed`, `estimate=1`) in 2019 to `20.6` (`776,002`) in 2025. All-ages `ILOSTAT` `EMP_TEMP_SEX_OCU_EDU_NB_A`: `21.9` (2019) to `20.5` (2025). Graduate unemployment `ILOSTAT` `UNE_DEAP_SEX_AGE_EDU_RT_A` (25–34): `6.1` (2019) to `7.3` (2025).
- **Step 4 — Living with parents (`getting-a-life.json`, data-only):** Eurostat `ilc_lvps08` × `demo_pjangroup` (`eurostat`, `comparable=1`, head count `estimate=1`). Ages 25–34: `11.4` per 100 (`899,843`) in 2019 to `14.8` per 100 (`1.18 million`) in 2025. Ages 18–24: `71.6` (2019) to `73.9` (2025). **Do not read as a clear rise** — see caveats below.

## How fresh it is

A scheduled GitHub workflow checks sources **every Monday** and opens a pull request only when checks pass. Cadences from `data/refresh_schedule.json` (which also notes a legacy monthly runner metadata field `check_day_of_month: 8`):

| Source / Figure | Publisher cadence | Update route | Latest data & why |
|---|---|---|---|
| `ecb_mir` (home-loan rate) | Monthly (~5 wk lag) | Automated API | October 2026 (`2026-10`; year to Sep 2026 in Step 3) |
| `oecd_cpi` (CPI & rent) | Monthly | Automated API | September 2026 (4-quarter average `2026-Q3`) |
| `eurostat_lci` (`lc_lci_r2_q`) | Quarterly (~3 mo lag) | Automated API | July–September 2026 (`2026-Q3`) |
| `ilostat` & `eurostat` (`lfsi_neet_q`, `lfsq_upgal`, `jvs_q_r21`) | Quarterly | Automated API | Four quarters to September 2026 (`2026-Q3`) |
| `bis_rpp` (house price index) | Quarterly (~3 mo lag) | Automated API (bulk zip fallback) | April–June 2026 (`2026-Q2`) |
| `eurostat` (`lfsa_eoqgan`, `ilc_lvps08`, `ilc_lvho07a`), `ilostat` youth pay, `oecd_wages` | Yearly | Automated API | 2025 |
| `oecd_earnings` (full-time wage gap, unused in headlines) | Every 4 years | Automated API | 2018 (newest in OECD file) |
| `price_checks.json` (inflation method notes) | Yearly | **Manual** | Checked December 2026 (from INSEE pages) |

## Methodological caveats, flags & coverage limits

- **Survey breaks flagged (`break_in_series=1`):**
  - INSEE Employment Survey (Step 1 jobs & Step 2 graduates): redesigned in **2021** and **2024**; part of the sharp fall in long-term youth unemployment (`133,850` in 2019 quarters to `77,674` in the year to Sep 2026) may reflect the redesign.
  - EU-SILC `ilc_lvps08` (living with parents) & `ilc_lvho07a` (housing overburden): flagged breaks in **2020** and **2022** (living with parents jumped `11.4` → `15.7` in 2020, then dropped unexpectedly in 2024 without a break flag).
- **All-ages pay series (`comparable=0`):** Because `eurostat_lci` covers all ages rather than 25–34, France is marked `comparable=0` on nominal pay, real pay, rent squeeze, housing squeeze, and payment squeeze.
- **Youth pay is net (after social contributions):** Unlike gross-pay reference countries, `ILOSTAT` French hourly pay (`15–24`) records take-home pay after social contributions, making `youth_pay_cents_per_adult_dollar`, `youth_hourly_pay_ppp`, and `youth_pay_index_2019` non-comparable (`comparable=0`).
- **Open jobs definition differs (`comparable=0`):** Eurostat flags every French quarter of `jvs_q_r21` as "definition differs" (far fewer vacancies counted than neighbours, inflating seekers per 100 openings to `554–631`). One 2020 quarter is missing.
- **Survey vs registered unemployment:** Counts use the ILO survey definition, not the count of people registered with the French employment service.
- **Existing-tenant rents & national-only scope:** Rent indexes reflect mostly ongoing leases rather than new Paris/regional leases. No city prices, city rents, tax tables, or "Can I buy?" calculator data exist.
- **No 2019 OECD wage gap:** Full-time wage gap stops at 2018.
- **Left out of cross-country comparisons (`comparable=0`):** Nominal/real pay, rent squeeze, housing squeeze, payment squeeze, youth hourly pay / PPP / index, and job openings / seekers per 100 openings.

## How to check it yourself

Run from the repository root (Python 3.13 required):

```sh
npm run setup          # once
npm run verify:data    # checks saved clean CSVs match published JSONs
```

Inspect the rows behind this page (`FRA`):

```sh
# Pay, inflation, rent, house prices, loan rate, payment and overburden
for m in nominal_pay_index_2019 real_pay_index_2019 cpi_index_2019 rent_index_2019 rent_squeeze_index_2019 house_price_index_2019 mortgage_rate payment_squeeze_index_2019 young_housing_overburden_per_100; do
  awk -F, -v m="$m" '$1=="FRA" && $4==m' data/clean/comparable_step3_paid.csv | tail -1
done

# Jobs, graduates and living with parents
awk -F, '$1=="FRA" && ($4=="jobless_per_1000" || $4=="jobless_per_1000_25_34" || $4=="long_jobless_people" || $4=="neet_per_1000" || $4=="seekers_per_100_openings")' data/clean/comparable_step1_job.csv | tail -10
awk -F, '$1=="FRA" && $4=="grads_in_nongrad_jobs_per_100"' data/clean/comparable_step2_real_job.csv | tail -2
awk -F, '$1=="FRA" && $4=="with_parents_per_100"' data/clean/comparable_step4_life.csv | tail -2

# Second pay check, youth hourly pay and home-loan rate
grep '^FRA,' data/clean/pay_checks.csv
grep '^FRA,' data/clean/pay.csv | tail -2
grep '^FRA,' data/clean/mortgage_rates.csv | tail -2
```

Rebuild all countries from scratch (about 0.9 GB first download): `npm run data` (or `python3 pipeline/build.py --offline`).

**Publisher pages:** [ILOSTAT](https://ilostat.ilo.org/data/) · [Eurostat](https://ec.europa.eu/eurostat/data/database) · [Eurostat `lc_lci_r2_q`](https://ec.europa.eu/eurostat/databrowser/view/lc_lci_r2_q/default/table) · [Eurostat `jvs_q_r21`](https://ec.europa.eu/eurostat/databrowser/view/jvs_q_r21/default/table) · [Eurostat `lfsa_eoqgan`](https://ec.europa.eu/eurostat/databrowser/view/lfsa_eoqgan) · [OECD Data Explorer](https://data-explorer.oecd.org/) · [BIS property prices](https://data.bis.org/topics/RPP) · [ECB MIR](https://data.ecb.europa.eu/data/datasets/MIR) · [INSEE CPI](https://www.insee.fr/fr/statistiques/4126450)
