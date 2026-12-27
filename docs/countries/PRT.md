# Portugal (PRT)

*Figures as of data built on 27 December 2026. Each is compared with Portugal's own 2019, in euros.*

[Country index](README.md) · [Inclusion principles](INCLUSION_PRINCIPLES.md)

## Quick takeaway

In Portugal, average hourly pay for all workers rose 43% between 2019 and the year to September 2026 while consumer prices rose 22%, so an hour's pay bought 17% more (and the second official yearly pay count agrees). Out of every 1,000 people aged 15 to 24, 65 had no job and were looking for one in the year to September 2026 (against 63 in 2019), and out of every 1,000 aged 25 to 34, 63 were looking (matching 2019). Buying a home became far harder: national house prices doubled (up 101% in the year to June 2026 against 2019) and average new home-loan rates climbed from 1.26% in 2019 to 2.90% in the year to September 2026, raising the estimated monthly payment on a 30-year loan by 150% — or 77% more of a pay packet (year to June 2026).

"Year to September 2026" means the mean of the four quarters ending in September 2026. "2019" means the 2019 annual mean.

## End-to-end data flow

```mermaid
flowchart LR
    subgraph Sources["Official agencies & series"]
        S_ILO["ILOSTAT BA-2252 UNE_TUNE, POP_XWAP, DUR & EAR_EHRA"]
        S_EU_JOB["Eurostat edat_lfse_20, lfsi_neet_q & jvs_q_r21"]
        S_EU_LCI["Eurostat lc_lci_r2_q B-S D11 I20 CA"]
        S_OECD_W["OECD DSD_EARNINGS AV_AN_WAGE"]
        S_OECD_P["OECD DSD_PRICES_COICOP2018 _T and CP041"]
        S_BIS["BIS WS_SPP Q.PT.N.628 from INE sales"]
        S_ECB["ECB MIR.M.PT.B.A2C.A.R.A.2250.EUR.N"]
        S_EU_S24["Eurostat lfsa_eoqgan, lfsa_egaed, ilc_lvho07a, ilc_lvps08, demo_pjangroup"]
        S_MAN["data/manual/price_checks.json CPI notes & IMF grade"]
    end

    subgraph Pipeline["Pipeline scripts & clean tables"]
        P_JOB["ilostat_youth.py, eurostat_youth.py, job_openings.py -> step1_job.py"]
        P_PAID["eurostat_lci.py, oecd_cpi.py, bis_rpp.py, mortgage_rates.py -> step3_paid.py"]
        P_CHK["oecd_wages.py, price_checks.py & ilostat.py"]
        P_S24["eurostat_overqual.py, ilostat_edu.py, eurostat.py -> step2 & step4"]
        C_CSV["data/clean/comparable_step1..4.csv, pay_checks.csv, pay.csv, mortgage_rates.csv"]
    end

    subgraph Views["Published JSON & site views"]
        J_JOB["public/data/getting-a-job.json -> Jobs /"]
        J_PAID["public/data/getting-paid.json -> Pay, Inflation, Rent, Buying /getting-paid/"]
        J_CHK["public/data/price-checks.json -> Pay check & CPI notes /getting-paid/"]
        J_DATA["getting-a-real-job.json & getting-a-life.json -> data-only"]
        J_CIB["Can I buy? /getting-paid/#can-i-buy -> 5 cities"]
    end

    S_ILO --> P_JOB
    S_EU_JOB --> P_JOB
    S_EU_LCI --> P_PAID
    S_OECD_P --> P_PAID
    S_BIS --> P_PAID
    S_ECB --> P_PAID
    S_OECD_W --> P_CHK
    S_ILO --> P_CHK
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

Jobless figures come from Statistics Portugal's (INE) part of the EU Labour Force Survey, served through ILOSTAT survey series `BA:2252`. Per-1,000 rates divide by the total population of that age group (students included), not the labour force alone.

| Metric | Agency & series / dataset ID | Period & windowing | Pipeline module & transformation | 2019 -> latest |
|---|---|---|---|---|
| Looking for work, 15–24 | [ILOSTAT](https://ilostat.ilo.org/data/) `UNE_TUNE_SEX_AGE_NB_A` / `POP_XWAP_SEX_AGE_NB_A` and `_Q` (`BA:2252`) | 2019 annual mean -> year to Sep 2026 (`2026-Q3`) | `pipeline/sources/ilostat_youth.py`, `pipeline/harmonise/step1_job.py`; `1000 × count / pop` | 62.8/1,000 (68,486) -> 65.3/1,000 (71,650) |
| Looking for work, 25–34 | ILOSTAT same indicators (`BA:2252`, `AGE_10YRBANDS_Y25-34`) | 2019 annual mean -> year to Sep 2026 (`2026-Q3`) | Same modules; `1000 × count / pop` | 62.6/1,000 (69,702) -> 63.4/1,000 (78,550) |
| Looking for 12+ months, 15–24 | ILOSTAT `UNE_TUNE_SEX_AGE_DUR_NB_A` (`DUR_AGGREGATE_MGE12`, `BA:2252`) | 2019 -> **2025** (annual only) | `ilostat_youth.py`, `step1_job.py`; stays yearly because `2026-Q1` is marked unreliable | 13.24/1,000 (14,435) -> 12.73/1,000 (13,962) |
| Not in work, education or training (NEET), 15–24 | [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/edat_lfse_20/default/table) `edat_lfse_20` (2019–2025) and [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/lfsi_neet_q/default/table) `lfsi_neet_q` (quarterly) | 2019 annual -> year to Sep 2026 (`2026-Q3`) | `eurostat_youth.py`, `step1_job.py`; percent × 10 = per 1,000 | 80.0/1,000 -> 65.8/1,000 |
| Open jobs & seekers per 100 openings, all ages | [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/jvs_q_r21/default/table) `jvs_q_r21` (`JOBVAC`, NACE Rev. 2.1 `B-T`, `TOTAL`, `NSA`); seekers from ILOSTAT 15+ (`BA:2252`) | 2019 annual mean -> year to Mar 2026 (`2026-Q1`) | `pipeline/sources/job_openings.py`, `step1_job.py`; `100,000 × seekers_ths / openings` | 34,961 -> 58,222 open jobs; 968 -> 571 seekers per 100 openings (338,592 -> 322,550 seekers as of Sep 2026) |

**Why these sources were chosen:**
- **ILOSTAT (`BA:2252`)** keeps count and denominator from one survey. No alternative source comparison for Portugal's jobless counts is recorded in the repository.
- **Eurostat `edat_lfse_20` / `lfsi_neet_q`** replaces ILOSTAT NEET across European countries because ILOSTAT's processing reversed direction for France and Switzerland; Portugal's 2019 quarters matched `edat_lfse_20` within 2%.
- **Long-term jobless stops at 2025** because `2026-Q1` is flagged unreliable (`"u"`) in Eurostat's quarterly share `lfsq_upgal`, leaving no complete 4-quarter window after 2025 (`docs/comparability/step1_job.md`).
- **Eurostat `jvs_q_r21`** replaced `jvs_q_nace2` (which stops at `2025-Q4`); 2019 means differ by under 1%.

### 2. Pay

| Metric | Agency & series / dataset ID | Period & windowing | Pipeline module & transformation | 2019 -> latest |
|---|---|---|---|---|
| Primary pay series (all ages, hourly, gross) | [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/lc_lci_r2_q/default/table) `lc_lci_r2_q` (NACE `B-S`, `D11` wages & salaries, `I20`, calendar-adjusted) | 2019 annual mean -> year to Sep 2026 (`2026-Q3`, **provisional**; year to Jun 2026 for housing/loan ratios) | `pipeline/sources/eurostat_lci.py`, `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 | Nominal +43.00% (`143.00`) to Sep 2026 (+41.14% to Jun 2026; +37.59% in 2025); after prices `real_pay_index_2019` = `117.21` (+17.21%) |
| Second pay count (all ages, yearly, gross per FTE) | [OECD](https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_EARNINGS%40AV_AN_WAGE&df[ag]=OECD.ELS.SAE) `DSD_EARNINGS@AV_AN_WAGE` (`WG`, `PRICE_BASE=V`, EUR) | 2019 -> 2025 (annual) | `pipeline/sources/oecd_wages.py`, `pipeline/price_checks.py`; divided by Portugal CPI in same period | €18,438.36 -> €25,825.88; after prices `real_pay_index` = `117.34` (+17.34%) |
| Young people's hourly pay (15–24 vs 25+, **net/take-home**) | [ILOSTAT](https://ilostat.ilo.org/data/) `EAR_EHRA_SEX_AGE_NB_A` (in `pay.csv`, `comparable: false`) | 2000 -> 2025 (annual) | `pipeline/sources/ilostat.py`, `step3_paid.py` (`youth_pay_cents_per_adult_dollar`) | €4.27/hr (70 cents per €1 of 25+) in 2019 -> €6.60/hr vs €8.71/hr (76 cents per €1) in 2025 |
| Youth pay index & OECD wage gap (secondary) | ILOSTAT `EAR_EHRM_SEX_AGE_NB_A` (`youth_pay_index_2019`); OECD `DSD_EARNINGS@AGE_WAGE_GAP` | ILO: 2019–2020 only; OECD: to 2018 | `step3_paid.py`, `oecd_earnings.py` | ILO 2020: `102.77` (`comparable: false`, stopped); OECD 2018: 65.3 cents/€1 (no 2019) |

**Agreement / split under `src/lib/verdict.ts` (±1% rule):**
- **Pay vs living costs:** Primary hourly real pay (`117.21`, year to Sep 2026) and second yearly FTE real pay (`117.34`, 2025) are both well above 101 (`"up"`), so they **agree** on direction. However, Portugal remains `comparable: false` on pay and cost-to-pay ratios because primary pay covers all ages rather than ages 25–34.
- **Rent vs pay:** `rent_squeeze_index_2019` = `91.74` (`down`, smaller share); second pay count in 2025 gives `90.17` (`down`). Both agree.
- **Loan payment vs pay:** `payment_squeeze_index_2019` = `176.79` (`up`, larger share); second pay count in 2025 gives `166.97` (`up`). Both agree.

**Why these sources were chosen:** Portugal's Labour Force Survey changed in 2021 (flagged by Eurostat, though not on ILOSTAT's pay table), so ILOSTAT 25–34 monthly pay cannot give a clean 2019-to-latest series (`pipeline/adapters/steps.py`, `docs/comparability/step3_paid.md`). `step3_paid.py` therefore uses Eurostat's quarterly `lc_lci_r2_q` (chosen over yearly OECD `AV_AN_WAGE` so pay reaches `2026-Q3`) and uses OECD `AV_AN_WAGE` as the second pay check.

### 3. Inflation

- **Agency & series ID:** [OECD Consumer Price Indices](https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_PRICES%40DF_PRICES_ALL&df[ag]=OECD.SDD.TPS) COICOP 2018 flow `OECD.SDD.TPS,DSD_PRICES_COICOP2018@DF_PRICES_C2018_ALL,1.0` (`PRT.M.N.CPI.IX._T.N._Z`, national CPI, monthly).
- **Period & windowing:** 2019 annual mean -> year to September 2026 (`2026-Q3`): `122.00` (+22.0% vs 2019; 2025: `119.37`).
- **Pipeline module & transformation:** `pipeline/sources/oecd_cpi.py` (`NEW_FLOW`) -> `pipeline/harmonise/step3_paid.py` (rebased 2019 = 100).
- **Owner-housing treatment & IMF mark (`data/clean/inflation_methods.csv`, `inflation_counts.csv`):** `own_home: not_counted`. Counts tenant rents across the whole rented stock and health-related insurance; leaves out imputed rent (2008 methodology PDF, `DOCMET_PDF_246_1_0.pdf`, read via Internet Archive copy because the live site did not respond) and home-loan interest (Statistics Portugal FAQ). IMF Data Adequacy Assessment grade: **A** (June 2026 Article IV report, p. 64).
- **Why this source was chosen:** `oecd_cpi.py` queries both OECD monthly flows and keeps whichever reaches furthest; this beats annual World Bank `FP.CPI.TOTL` for recency (`docs/sources.md`).

### 4. Rent

- **Agency & series ID:** [OECD Consumer Price Indices](https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_PRICES%40DF_PRICES_ALL&df[ag]=OECD.SDD.TPS) `DSD_PRICES_COICOP2018@DF_PRICES_C2018_ALL` (`CP041`, actual rentals for housing, national, monthly).
- **Period & windowing:** 2019 annual mean -> year to September 2026 (`2026-Q3`): `131.18` (+31.2% vs 2019; 2025: `126.30`). Covers all rented homes, existing leases included.
- **Pipeline module & transformation:** `oecd_cpi.py` -> `step3_paid.py` (`rent_index_2019`, `comparable: true`; `rent_squeeze_index_2019` = `91.74`, `estimate: true`, `provisional: true`, `comparable: false`).
- **Companion housing-cost burden:** [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/ilc_lvho07a/default/table) `ilc_lvho07a` (ages 20–29, households spending >40% of disposable income on housing): 6.7 per 100 (2019) -> 7.4 per 100 (2025).
- **City rents ("Can I buy?", `home_rents.csv`):** Statistics Portugal `0014696` (`ine_prt_rents`, CC BY 4.0): median rent per m² of new lease contracts over the 12 months to each quarter, 5 cities, from 2020 (no 2019 under the 2026 method). Year to June 2026: Lisbon €17.43, Porto €14.48, Faro €10.29, Coimbra €9.44, Braga €8.68 per m² a month.
- **Why this source was chosen:** OECD `CP041` equals Eurostat HICP for Portugal and runs monthly from 2019 (`docs/comparability/step3_paid.md`). For city rents, `0014696` is the only official series that covers all five cities, Faro included.

### 5. Home prices, mortgages & "Can I buy?"

- **House prices:** [Bank for International Settlements](https://data.bis.org/topics/RPP) `WS_SPP` `Q.PT.N.628` (nominal, national, all dwellings, based on sales from INE; API with bulk zip fallback in `pipeline/sources/bis_rpp.py`). 2019 -> year to June 2026 (`2026-Q2`): `201.21` (+101.2% vs 2019, `estimate: true`; 2025: `185.96`). `housing_squeeze_index_2019` (`100 × 201.21 / 141.14`) = `142.56` (year to June 2026, `comparable: false`, `estimate: true`, `provisional: true`).
- **Home-loan rate:** [European Central Bank](https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.PT.B.A2C.A.R.A.2250.EUR.N) `MIR.M.PT.B.A2C.A.R.A.2250.EUR.N` (new home loans to households, all fixation periods, annualised agreed rate, monthly; `pipeline/sources/mortgage_rates.py`). 2019 mean: `1.26%` -> year to September 2026 (`2026-Q3`): `2.90%` (2025: `2.97%`; October 2026: `3.12%`).
- **Payment index & payment squeeze:** `pipeline/harmonise/payment.py` & `step3_paid.py` (`_Payment`, 30-year annuity at constant deposit share). `payment_index_2019` = `249.53` (+149.5% vs 2019, year to June 2026, `estimate: true`, `comparable: true`). `payment_squeeze_index_2019` (`100 × 249.53 / 141.14`) = `176.79` (+76.8% more of a pay packet, year to June 2026, `estimate: true`, `provisional: true`, `comparable: false`).
- **City house prices, lending rules & "Can I buy?":** **Included** (27 Dec 2026) for Lisbon, Porto, Braga, Coimbra and Faro (`pipeline/sources/housing_prt.py`). Prices: Statistics Portugal `0012234` (`ine_prt_sales`, CC BY 4.0), median sale price per m² of homes over the 12 months to June 2026 (Oct–Dec 2019 in brackets): Lisbon €5,192 (€3,286), Porto €3,631 (€1,856), Faro €3,150 (€1,622), Coimbra €2,295 (€1,254), Braga €2,199 (€949). Rules: Banco de Portugal Recommendation 1/2026 (loans up to 90% of the value, payments at most 45% of take-home pay from 1 August 2026, at most 40 years up to age 35); the property transfer tax (IMT) by slices of the price from the 2026 code (`home_tax_bands.csv`, `pt_cimt_2026`), 0.8% stamp duty and the €700 Casa Pronta deed fee. Typical pay is the OECD all-ages full-time average (€25,826 a year), not a young-adult figure. The share-fund figure is a past EU average (7.6%), so the savings account is shown first.
- **Why these sources were chosen:** BIS `WS_SPP` is the single selected series for all 18 economies. ECB `MIR` (`A2C.A`) provides one definition across ten European countries (`mortgage_rates.py`). No alternative source comparison for Portuguese city home prices or lending rules is recorded in the repository.

### 6. Tax & take-home pay / data-only steps

- **Tax & take-home pay ("Can I buy?" only, `pt_tax_law_2026`):** worked out from the 2026 income tax law (Decreto-Lei 212/2026) for a single adult without children, with the solidarity surcharge, the specific deduction, the minimum-existence rule and 11% social security. At €25,826 a year take-home pay is €19,432.60, the same as OECD Taxing Wages 2025. Pay in Steps 1 to 4 stays before tax, except ILOSTAT's young-people hourly pay, which is take-home.
- **Step 2 (`public/data/getting-a-real-job.json`, data-only):**
  - Graduates aged 25–34 in non-degree jobs (`ISCO 4–9`): [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/lfsa_eoqgan/default/table) `lfsa_eoqgan` (`eurostat_overqual.py`), 20.4 per 100 (2019) -> 19.1 per 100 (2025); head count (`× lfsa_egaed`, `estimate: true`) 74,338 -> 88,548.
  - Graduates all ages (15+) in non-degree jobs: ILOSTAT `EMP_TEMP_SEX_OCU_EDU_NB_A`, 15.0 per 100 (206,200) in 2019 -> 15.8 per 100 (273,398) in 2024.
  - Graduates aged 25–34 unemployed (% of labour force): ILOSTAT `UNE_DEAP_SEX_AGE_EDU_RT_A`, 6.8 per 100 (2019) -> 5.9 per 100 (2025).
  - No alternative source comparison is recorded in the repository.
- **Step 4 (`public/data/getting-a-life.json`, data-only):**
  - Living with at least one parent (`ilc_lvps08`, EU-SILC; `eurostat.py`, `step4_life.py`): ages 25–34, 45.2 per 100 (2019) -> 42.1 per 100 (2025); head count (`× demo_pjangroup` 1 January population, `estimate: true`) 506,045 -> 607,366 (**population series break in 2022**). Ages 18–24: 91.7 per 100 (2019) -> 90.4 per 100 (2025).
  - No alternative source comparison is recorded in the repository.

## How fresh it is

The automated refresh (`.github/workflows/refresh-data.yml`, Mondays at 06:17 UTC) re-downloads every API source, runs determinism and schema checks, and opens a pull request only when every check passes (never pushing to `main`). Cadences and due windows are tracked in `data/refresh_schedule.json`.

| Figure | Publisher release cadence | Updated by | Latest period & why it stops |
|---|---|---|---|
| Home-loan rate (`ecb_mir`) | Monthly | Weekly automated refresh | October 2026 (newest published; ratio windows end Sep/Jun 2026) |
| Prices and rents (`oecd_cpi`) | Monthly | Weekly automated refresh | Year to Sep 2026 (`2026-Q3`, whole quarters only) |
| Hourly pay (`eurostat_lci`) | Quarterly | Weekly automated refresh | July to September 2026 (`2026-Q3`, provisional) |
| Jobs & NEET (`ilostat`, `eurostat`) | Quarterly | Weekly automated refresh | July to September 2026 (`2026-Q3`) |
| Open jobs (`eurostat_jvs`) | Quarterly | Weekly automated refresh | January to March 2026 (`2026-Q1`, newest published) |
| House prices (`bis_rpp`) | Quarterly | Weekly automated refresh | April to June 2026 (`2026-Q2`, newest published) |
| Long-term jobless (`ilostat`) | Yearly (in this table) | Weekly automated refresh | 2025 (`2026-Q1` marked unreliable by Eurostat) |
| Graduates, housing overburden, living with parents, second pay count, ILO hourly pay | Yearly | Weekly automated refresh | 2025 (all-ages ILO graduates: 2024) |
| CPI basket notes & IMF grade | When method changes / yearly | Hand-saved (`data/manual/price_checks.json`) | Read 25 December 2026 (live INE PDF unavailable; Internet Archive copy used) |

**Hand-saved inputs:** Only Portugal's CPI basket notes and IMF adequacy mark in `data/manual/price_checks.json`.

## Methodological caveats, flags & coverage limits

- **Pay covers all ages, provisional flag:** `eurostat_lci` (`lc_lci_r2_q`) covers all ages, not 25–34, and carries `provisional=1` for 2025 and `2026-Q3`. Pay since 2019, real pay, rent-to-pay, house-price-to-pay, and payment-to-pay are all marked `comparable: false`.
- **2021 EU Labour Force Survey break:** All Portugal jobless, long-term jobless, NEET, graduate, and ILO hourly pay series carry `break_in_series=1` in 2021; part of any change since 2019 may come from the survey redesign.
- **2022 population break affects living-with-parents head count:** Estimated head counts of 25–34-year-olds living with parents rose from 506,045 (2019) to 607,366 (2025) even as the share fell (45.2 to 42.1 per 100), because `demo_pjangroup` carries a break in 2022 (`break_in_series=1`).
- **Low open-jobs level:** Portugal counts far fewer vacancies than many EU neighbours (571 job seekers per 100 open jobs in year to March 2026) with no Eurostat `"definition differs"` flag; treat the change since 2019 as safer than the level.
- **Long-term jobless ends at 2025:** `2026-Q1` is marked unreliable (`"u"`) by Eurostat, blocking a rolling 2026 window.
- **Net youth hourly pay (`pay.csv`):** ILOSTAT `EAR_EHRA_SEX_AGE_NB_A` for Portugal records **take-home (net) pay**, which narrows gaps relative to gross-pay countries; marked `comparable: false`.
- **Estimates:** `house_price_index_2019`, `housing_squeeze_index_2019`, `rent_squeeze_index_2019`, `payment_index_2019`, `payment_squeeze_index_2019`, `grads_in_nongrad_jobs_people`, and `with_parents_people` all carry `estimate=1`.
- **CPI and rents:** Portuguese CPI excludes owner-occupied housing and loan interest. The rent index covers all tenants, not new leases alone.
- **Unreachable live methodology PDF:** `DOCMET_PDF_246_1_0.pdf` (2008 INE methodology) did not answer on 25–26 December 2026 and was read from an Internet Archive copy.
- **Coverage limits:** typical pay covers all ages; the young-buyer reliefs (IRS Jovem, IMT Jovem) and the 0.6% stamp duty on the loan are not modelled; rents start in 2020.

## How to check it yourself

Run from the repository root (Python 3.13, Node v24.22.1):

```sh
npm run setup          # once
npm run verify:data    # confirms clean CSVs and published JSON match
.venv/bin/python -m pytest tests/pipeline/test_mortgage_rates.py tests/pipeline/test_harmonise_step1_job.py \
  tests/pipeline/test_harmonise_step2_real_job.py tests/pipeline/test_harmonise_step3_paid.py \
  tests/pipeline/test_harmonise_step4_life.py
```

Inspect Portugal's rows directly (`PRT` is the ISO3 code in the data):

```sh
awk -F, '$1=="PRT" && ($4=="real_pay_index_2019" || $4=="rent_index_2019" || $4=="house_price_index_2019" || $4=="payment_squeeze_index_2019")' data/clean/comparable_step3_paid.csv | tail -8
awk -F, '$1=="PRT" && $4=="jobless_per_1000"' data/clean/comparable_step1_job.csv | tail -2
awk -F, '$1=="PRT" && $4=="grads_in_nongrad_jobs_per_100"' data/clean/comparable_step2_real_job.csv | tail -2
awk -F, '$1=="PRT" && $4=="with_parents_per_100"' data/clean/comparable_step4_life.csv | tail -2
grep '^PRT,' data/clean/pay.csv | tail -1
grep '^PRT,' data/clean/pay_checks.csv
grep '^PRT,' data/clean/mortgage_rates.csv | tail -2
```

To rebuild all 18 countries from scratch (about 1.1 GB first download): `npm run data` (no Portugal-only rebuild). Licences are recorded in `data/manual/source_licences.json`.

**Publisher pages:** [Eurostat](https://ec.europa.eu/eurostat/data/database) · [ILOSTAT](https://ilostat.ilo.org/data/) · [OECD Data Explorer](https://data-explorer.oecd.org/) · [ECB MIR loan rates](https://data.ecb.europa.eu/data/datasets/MIR/MIR.M.PT.B.A2C.A.R.A.2250.EUR.N) · [BIS house prices](https://data.bis.org/topics/RPP) · [Statistics Portugal CPI method (2008 PDF; read via Internet Archive)](https://www.ine.pt/publicacoes/DOCMET_PDF_246_1_0.pdf)
