# Poland (POL)

*Figures as of data built on 27 December 2026. Each is compared with Poland's own 2019, in Polish złoty.*

[Country index](README.md) · [Inclusion principles](INCLUSION_PRINCIPLES.md)

## Quick takeaway

In Poland, average hourly pay for all workers rose 85% between 2019 and the year to September 2026 while consumer prices rose 53%, so an hour's pay bought 21% more, and the second official yearly pay count agrees (up 16% after prices in 2025). Rents paid by all tenants rose 58% against that 85% pay rise, taking a smaller share of pay, yet 51 out of every 100 people aged 25 to 34 lived with their parents in 2025 (up from 44 in 2019). Flat prices rose 82% in the year to June 2026 (matching 83% pay growth), but higher loan rates (4.32% in 2019 to 6.06% in the year to September 2026) pushed the estimated monthly payment on a 30-year loan to 126% above 2019 — taking 24% more of pay (year to June 2026).

"Year to September 2026" means the mean of the four quarters ending in September 2026; "year to June 2026" ends in June 2026. "2019" means the 2019 annual mean.

## End-to-end data flow

```mermaid
flowchart LR
    subgraph Sources["Official agencies & series"]
        S_ILO["ILOSTAT BA-432 UNE_TUNE, POP_XWAP & DUR"]
        S_EU_JOB["Eurostat edat_lfse_20, lfsi_neet_q & jvs_q_r21"]
        S_EU_LCI["Eurostat lc_lci_r2_q B-S D11 I20 CA"]
        S_OECD_W["OECD DSD_EARNINGS AV_AN_WAGE"]
        S_OECD_P["OECD DSD_PRICES _T to 2025 & GUS 2026 YoY"]
        S_EU_RENT["Eurostat prc_hicp_minr CP041"]
        S_BIS["BIS WS_SPP Q.PL.N.628 flats only"]
        S_ECB["ECB MIR.M.PL.B.A2C.A.R.A.2250.PLN.N"]
        S_EU_S24["Eurostat lfsa_eoqgan, lfsa_egaed, ilc_lvho07a, ilc_lvps08, demo_pjangroup"]
        S_MAN["data/manual/price_checks.json CPI notes & IMF grade"]
    end

    subgraph Pipeline["Pipeline scripts & clean tables"]
        P_JOB["ilostat_youth.py, eurostat_youth.py, job_openings.py -> step1_job.py"]
        P_PAID["eurostat_lci.py, oecd_cpi.py, national_cpi.py, eurostat.py, bis_rpp.py, mortgage_rates.py -> step3_paid.py"]
        P_CHK["oecd_wages.py, price_checks.py & oecd_earnings.py"]
        P_S24["eurostat_overqual.py, ilostat_edu.py, eurostat.py -> step2 & step4"]
        C_CSV["data/clean/comparable_step1..4.csv, pay_checks.csv, pay.csv, mortgage_rates.csv"]
    end

    subgraph Views["Published JSON & site views"]
        J_JOB["public/data/getting-a-job.json -> Jobs /"]
        J_PAID["public/data/getting-paid.json -> Pay, Inflation, Rent, Buying /getting-paid/"]
        J_CHK["public/data/price-checks.json -> Pay check & CPI notes /getting-paid/"]
        J_DATA["getting-a-real-job.json & getting-a-life.json -> data-only"]
        J_CIB["Can I buy? /getting-paid/#can-i-buy -> 3 cities"]
    end

    S_ILO --> P_JOB
    S_EU_JOB --> P_JOB
    S_EU_LCI --> P_PAID
    S_OECD_P --> P_PAID
    S_EU_RENT --> P_PAID
    S_BIS --> P_PAID
    S_ECB --> P_PAID
    S_OECD_W --> P_CHK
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

Jobless figures come from Statistics Poland's Labour Force Survey (BAEL, the Polish part of the EU Labour Force Survey) via ILOSTAT series `BA:432`. Per-1,000 rates divide by all people in that age group (students included), not only the labour force. **All ILOSTAT jobless series stop at `2026-Q2` (year to June 2026)** because `2026-Q3` comes from a different ILOSTAT source, and the pipeline does not mix two sources (`docs/comparability/step1_job.md`).

| Metric | Agency & series / dataset ID | Period & windowing | Pipeline module & transformation | 2019 -> latest |
|---|---|---|---|---|
| Looking for work, 15–24 | [ILOSTAT](https://ilostat.ilo.org/data/) `UNE_TUNE_SEX_AGE_NB_A` / `POP_XWAP_SEX_AGE_NB_A` and `_Q` (`BA:432`) | 2019 annual mean -> year to Jun 2026 (`2026-Q2`) | `pipeline/sources/ilostat_youth.py`, `pipeline/harmonise/step1_job.py`; `1000 × count / pop` | 34.8/1,000 (123,076) -> 34.7/1,000 (125,024) |
| Looking for work, 25–34 | ILOSTAT same indicators (`BA:432`, `AGE_10YRBANDS_Y25-34`) | 2019 annual mean -> year to Jun 2026 (`2026-Q2`) | Same modules; `1000 × count / pop` | 31.5/1,000 (157,120) -> 30.0/1,000 (124,849) |
| Looking for 12+ months, 15–24 | ILOSTAT `UNE_TUNE_SEX_AGE_DUR_NB_A` / `_Q` (`DUR_AGGREGATE_MGE12`, `BA:432`) | 2019 annual mean -> year to Jun 2026 (`2026-Q2`) | Same modules; `1000 × count / pop` | 3.47/1,000 (12,290) -> 7.49/1,000 (26,990) |
| Not in work, education or training (NEET), 15–24 | [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/edat_lfse_20/default/table) `edat_lfse_20` (2019–2025) and [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/lfsi_neet_q/default/table) `lfsi_neet_q` (quarterly) | 2019 annual -> year to Sep 2026 (`2026-Q3`) | `eurostat_youth.py`, `step1_job.py`; percent × 10 = per 1,000 | 79.0/1,000 -> 68.2/1,000 |
| Open jobs & seekers per 100 openings, all ages | [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/jvs_q_r21/default/table) `jvs_q_r21` (`JOBVAC`, NACE Rev. 2.1 `B-T`, `TOTAL`, `NSA`); seekers from ILOSTAT 15+ (`BA:432`) | Open jobs: year to Sep 2026 (`2026-Q3`); ratio: year to Jun 2026 (`2026-Q2`) | `pipeline/sources/job_openings.py`, `step1_job.py`; `100,000 × seekers_ths / openings` | 141,654 -> 94,514 open jobs; 394 -> 581 seekers per 100 openings (558,506 -> 549,462 seekers) |

**Why these sources were chosen:**
- **ILOSTAT (`BA:432`)** keeps numerator and denominator on one survey and stops at `2026-Q2` rather than splicing a different source for `2026-Q3`. No alternative source comparison for Poland's jobless counts is recorded in the repository.
- **Eurostat `edat_lfse_20` / `lfsi_neet_q`** is the shared EU NEET series; Poland's 2019 quarterly mean was within 2% of `edat_lfse_20`.
- **Eurostat `jvs_q_r21`** replaced `jvs_q_nace2` (stops at `2025-Q4`).

### 2. Pay

| Metric | Agency & series / dataset ID | Period & windowing | Pipeline module & transformation | 2019 -> latest |
|---|---|---|---|---|
| Primary pay series (all ages, hourly, gross) | [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/lc_lci_r2_q/default/table) `lc_lci_r2_q` (NACE `B-S`, `D11`, `I20`, CA) | 2019 annual mean -> year to Sep 2026 (`2026-Q3`; year to Jun 2026 for housing/loan ratios) | `pipeline/sources/eurostat_lci.py`, `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 | Nominal +85.41% (`185.41`) to Sep 2026 (+82.59% to Jun 2026; +77.44% in 2025); after prices `real_pay_index_2019` = `121.48` (+21.48%) |
| Second pay count (all ages, yearly, gross per FTE) | [OECD](https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_EARNINGS%40AV_AN_WAGE&df[ag]=OECD.ELS.SAE) `DSD_EARNINGS@AV_AN_WAGE` (`WG`, `PRICE_BASE=V`, PLN) | 2019 -> 2025 (annual) | `pipeline/sources/oecd_wages.py`, `pipeline/price_checks.py`; divided by Poland CPI in same period | 58,602.68 -> 101,247.58 PLN; after prices `real_pay_index` = `115.69` (+15.69%) |
| Youth vs older pay (data-only) | OECD `DSD_EARNINGS@AGE_WAGE_GAP` (15–24 vs 25–54 full-time); Eurostat SES `earn_ses10..22_28` (under 30 vs all) | OECD: to 2018; SES: 2010–2022 (4-yearly) | `oecd_earnings.py`, `eurostat.py` -> `comparable_step3_paid.csv`, `pay.csv` | OECD 2018: 73.8 groszy/złoty (no 2019); SES 2018: 11,193 vs 13,738 (81), 2022: 14,435 vs 17,388 (83) |

**Agreement / split under `src/lib/verdict.ts` (±1% rule):**
- **Pay vs living costs:** Primary hourly real pay (`121.48`, `2026-Q3`) and second yearly FTE real pay (`115.69`, 2025) are both well above 101 (`"up"`), so they **agree** on direction. Poland remains `comparable: false` on pay and cost-to-pay ratios because primary pay covers all ages rather than ages 25–34.
- **Rent vs pay:** `rent_squeeze_index_2019` = `84.98` (`down`); second count in 2025 gives `88.47` (`down`). Both agree.
- **Loan payment vs pay:** `payment_squeeze_index_2019` = `123.71` (`up`); second count in 2025 gives `136.17` (`up`). Both agree.
- **House price vs pay (separate check):** `housing_squeeze_index_2019` = `99.85` (`2026-Q2`, `pay=182.59`, `cost=182.31`), within ±1% of 100 (`"same"`).

**Why these sources were chosen:** Poland's ILOSTAT 25–34 series comes from EU-SILC (`BB:`), so `step3_paid.py` falls back to quarterly Eurostat `lc_lci_r2_q` (chosen over yearly OECD `AV_AN_WAGE` so pay reaches `2026-Q3`), with OECD `AV_AN_WAGE` moved to the second pay check (`docs/comparability/step3_paid.md`).

### 3. Inflation

- **Agency & series ID:** [OECD Consumer Price Indices](https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_PRICES%40DF_PRICES_ALL&df[ag]=OECD.SDD.TPS) `OECD.SDD.TPS,DSD_PRICES@DF_PRICES_ALL,1.0` (`POL.M.N.CPI.IX._T.N._Z`) through December 2025, extended into 2026 using [Statistics Poland (GUS)](https://stat.gov.pl/obszary-tematyczne/ceny-handel/wskazniki-cen/wskazniki-cen-towarow-i-uslug-konsumpcyjnych-pot-inflacja-/miesieczne-wskazniki-cen-towarow-i-uslug-konsumpcyjnych-od-1982-roku/) monthly CSV (`"Analogiczny miesiąc poprzedniego roku = 100"` year-on-year ratio).
- **Period & windowing:** 2019 annual mean -> 2025: `149.34`; year to September 2026 (`2026-Q3`): `152.63` (+52.6% vs 2019). Manifest newest month for `pl_cpi`: `2026-11`.
- **Pipeline module & transformation:** `pipeline/sources/oecd_cpi.py` (`OLD_FLOW`) + `pipeline/sources/national_cpi.py` (`fetch_pl`, `extend`, handles `utf-8-sig` / `cp1250`) -> `step3_paid.py`.
- **Owner-housing treatment & IMF mark (`data/clean/inflation_methods.csv`, `inflation_counts.csv`):** `own_home: not_counted`. Counts actual rents for a main home; leaves out buying property, owner-occupied homes, interest/debt repayments, and social/public health insurance contributions. IMF Data Adequacy Assessment grade: **A** (January 2026 Article IV report, p. 57).
- **Why this source was chosen:** Statistics Poland changed its index base in 2026, and the OECD's national CPI stops at `2025-12` (its 2026 series is HICP, a different index). Multiplying the 2025 month by GUS's own 12-month change extends the national series without mixing in HICP (`national_cpi.py`).

### 4. Rent

- **Agency & series ID:** [Eurostat](https://ec.europa.eu/eurostat/data/database) `prc_hicp_minr` (`CP041`, harmonised actual rentals for housing, monthly, `unit=I15`).
- **Period & windowing:** 2019 annual mean -> 2025: `152.85`; year to September 2026 (`2026-Q3`): `157.56` (+57.6% vs 2019). Covers all tenants, not new leases alone.
- **Pipeline module & transformation:** `pipeline/sources/eurostat.py` (`RENT_M_GEOS`, `fetch_rent_monthly`) -> `step3_paid.py` (`rent_index_2019`, `comparable: true`; `rent_squeeze_index_2019` = `84.98`, `estimate: true`, `comparable: false`).
- **Companion housing-cost burden:** [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/ilc_lvho07a/default/table) `ilc_lvho07a` (ages 20–29, households spending >40% of disposable income on housing): 6.1 per 100 (2019) -> 3.8 per 100 (2025).
- **City rents:** Not covered: no official city rent can be read by a script (the National Bank of Poland's pages sit behind a bot check), so in "Can I buy?" the reader types a rent.
- **Why this source was chosen:** The national rent series carried by OECD stops at December 2025, so Eurostat `prc_hicp_minr` `CP041` is used for Poland (`step3_paid.py`, `eurostat.py`).

### 5. Home prices, mortgages & "Can I buy?"

- **House prices:** [Bank for International Settlements](https://data.bis.org/topics/RPP) `WS_SPP` `Q.PL.N.628` (nominal, national, **new and existing flats only**, from Statistics Poland; API with bulk zip fallback in `pipeline/sources/bis_rpp.py`). 2019 -> 2025: `176.95`; year to June 2026 (`2026-Q2`): `182.31` (+82.3% vs 2019, `estimate: true`). `housing_squeeze_index_2019` = `99.85` (`2026-Q2`, `comparable: false`, `estimate: true`).
- **Home-loan rate:** [European Central Bank](https://data.ecb.europa.eu/data/datasets/MIR) `MIR.M.PL.B.A2C.A.R.A.2250.PLN.N` (new home loans in złoty, all fixation periods, annualised agreed rate, monthly; `pipeline/sources/mortgage_rates.py`). 2019 mean: `4.32%` -> 2025: `6.91%` -> year to September 2026 (`2026-Q3`): `6.06%` (October 2026: `6.01%`). Cross-checked in `mortgage_rates.py` against Narodowy Bank Polski `stopy_proc_pl_srdW.xlsx` sheet `"4 OPN2PLN"` (within 0.2 points a year).
- **Payment index & payment squeeze:** `pipeline/harmonise/payment.py` & `step3_paid.py` (`_Payment`, 30-year annuity, constant deposit share). `payment_index_2019` = `235.26` (2025) and `225.88` (`2026-Q2`, `estimate: true`). `payment_squeeze_index_2019` (`100 × 225.88 / 182.59`) = `123.71` (`2026-Q2`, `comparable: false`, `estimate: true`).
- **City house prices, lending rules & "Can I buy?":** **Included** (27 Dec 2026) for Warsaw, Kraków and Wrocław (`pipeline/sources/housing_aut_pol.py`). Prices: National Bank of Poland `ceny_mieszkan.xlsx` (`nbp_barn`, reused with attribution, no stated licence), average transaction price of resale flats per m², July to September 2026 (Oct–Dec 2019 in brackets): Warsaw zł17,089 (9,732), Kraków zł15,282 (8,112), Wrocław zł12,778 (7,327). Rules: Polish Financial Supervision Authority Recommendation S (20% deposit, the loan tested over at most 25 years, so the tool offers 15, 20 or 25 years; payments at most 40% of take-home pay, estimate), 2% transfer tax on resale homes and about 0.5% notary fees. Typical pay is the OECD all-ages full-time average (zł101,248 a year). The share-fund figure is a past EU average (7.6%), so the savings account is shown first.
- **Why these sources were chosen:** BIS `WS_SPP` is the single selected series for all 18 economies. ECB `MIR` (`A2C.A`) gives one definition across ten European countries (`mortgage_rates.py`). No alternative source comparison for Polish city prices or lending rules is recorded in the repository.

### 6. Tax & take-home pay / data-only steps

- **Tax & take-home pay ("Can I buy?" only, `pl_tax_law_2026`):** worked out from the 2026 law for a single adult aged 26 or over: income tax 12% and 32% with a zł30,000 allowance, social insurance and the 9% health contribution. At zł101,248 a year take-home pay is zł72,980. The zero tax for under-26s is left out. Pay in Steps 1 to 4 stays before tax.
- **Step 2 (`public/data/getting-a-real-job.json`, data-only):**
  - Graduates aged 25–34 in non-degree jobs (`ISCO 4–9`): [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/lfsa_eoqgan/default/table) `lfsa_eoqgan` (`eurostat_overqual.py`), 24.2 per 100 (2019) -> 21.8 per 100 (2025); head count (`× lfsa_egaed`, `estimate: true`) 486,202 -> 385,337.
  - Graduates all ages (15+) in non-degree jobs: ILOSTAT `EMP_TEMP_SEX_OCU_EDU_NB_A`, 18.8 per 100 (1,107,897) in 2019 -> 20.1 per 100 (1,472,333) in 2025.
  - Graduates aged 25–34 unemployed (% of labour force): ILOSTAT `UNE_DEAP_SEX_AGE_EDU_RT_A`, 2.6 per 100 (2019) -> 1.9 per 100 (2025).
  - No alternative source comparison is recorded in the repository.
- **Step 4 (`public/data/getting-a-life.json`, data-only):**
  - Living with at least one parent (`ilc_lvps08`, EU-SILC; `eurostat.py`, `step4_life.py`): ages 25–34, 43.9 per 100 (2019) -> 51.0 per 100 (2025); head count (`× demo_pjangroup` 1 January population, `estimate: true`) 2,438,170 -> 2,231,116 (head count fell because the 25–34 population shrank). Ages 18–24: 88.4 per 100 (2019) -> 93.9 per 100 (2025).
  - No alternative source comparison is recorded in the repository.

## How fresh it is

The automated refresh (`.github/workflows/refresh-data.yml`, Mondays at 06:17 UTC) re-downloads API sources, verifies determinism and schemas, and opens a pull request only when all checks pass (never pushing to `main`). Cadences are tracked in `data/refresh_schedule.json`.

| Figure | Publisher release cadence | Updated by | Latest period & why it stops |
|---|---|---|---|
| Home-loan rate (`ecb_mir`) | Monthly | Weekly automated refresh | October 2026 (newest month; ratio windows end Sep/Jun 2026) |
| Consumer prices (`oecd_cpi`, `gus_cpi`) | Monthly | Weekly automated refresh | November 2026 in manifest (`2026-Q3` rolling window) |
| Rents (`eurostat` `prc_hicp_minr`) | Monthly | Weekly automated refresh | Year to Sep 2026 (`2026-Q3`, whole quarters) |
| Looking for work & long-term jobless (`ilostat`) | Quarterly | Weekly automated refresh | Year to June 2026 (`2026-Q2`: `2026-Q3` uses a different source) |
| NEET & open jobs (`eurostat`, `eurostat_jvs`) | Quarterly | Weekly automated refresh | July to September 2026 (`2026-Q3`) |
| Hourly pay (`eurostat_lci`) | Quarterly | Weekly automated refresh | July to September 2026 (`2026-Q3`) |
| House prices (`bis_rpp`) | Quarterly | Weekly automated refresh | April to June 2026 (`2026-Q2`, newest published) |
| Yearly pay check (`oecd_wages`), graduates, housing overburden, living with parents | Yearly | Weekly automated refresh | 2025 |
| Youth wage ratios (`oecd_earnings`, `eurostat` SES) | Survey years only | Weekly automated refresh | 2018 (OECD), 2022 (SES) |
| CPI basket notes & IMF grade | When method changes / yearly | Hand-saved (`data/manual/price_checks.json`) | Reviewed December 2026 |

**Hand-saved inputs:** Only Poland's CPI basket notes and IMF adequacy mark in `data/manual/price_checks.json`.

## Methodological caveats, flags & coverage limits

- **Survey breaks in both 2019 (baseline) and 2021:** Every Poland Step 1 and Step 2 series carries `break_in_series=1` in **2019**, and Step 1 carries it again in **2021**. Part of any change since 2019 may come from survey redesigns rather than the labour market.
- **Jobless data stop at `2026-Q2`:** ILOSTAT's `2026-Q3` Poland count comes from a different source; the pipeline stops at `2026-Q2` rather than mixing two sources (`docs/comparability/step1_job.md`). `seekers_per_100_openings` therefore also ends at `2026-Q2` even though `job_openings` reaches `2026-Q3`.
- **2019 long-term jobless small samples:** Quarterly 2019 figures are flagged unreliable (`docs/comparability/step1_job.md`), so treat the rise from 12,290 (2019) to 26,990 (`2026-Q2`) with caution.
- **Pay covers all ages:** `eurostat_lci` (`lc_lci_r2_q`) covers all ages, not 25–34. Pay, real pay, rent-to-pay, house-price-to-pay, and payment-to-pay are all marked `comparable: false`. (Unlike Spain and Portugal, Poland's `2026-Q3` LCI row is not flagged provisional.)
- **House prices cover flats only:** BIS `Q.PL.N.628` measures new and existing flats, not detached houses.
- **CPI leaves out owner-occupied housing and loan interest:** Rising purchase prices and borrowing rates do not enter Poland's CPI.
- **All-tenant rents:** HICP `CP041` covers existing leases as well as new ones, not asking rents facing a newcomer.
- **Estimates:** `house_price_index_2019`, `housing_squeeze_index_2019`, `rent_squeeze_index_2019`, `payment_index_2019`, `payment_squeeze_index_2019`, `grads_in_nongrad_jobs_people`, and `with_parents_people` carry `estimate=1`.
- **Youth wage ratios use different groups:** OECD's 2018 ratio (15–24 vs 25–54 full-time) and Eurostat SES (under 30 vs all employees) cannot be compared with each other.
- **Coverage limits:** no city rents; typical pay covers all ages; the first-time buyer exemption from transfer tax and the under-26 income tax relief are not applied.

## How to check it yourself

Run from the repository root (Python 3.13, Node v24.22.1):

```sh
npm run setup          # once
npm run verify:data    # confirms clean CSVs and published JSON match
```

Inspect Poland's rows directly (`POL` is the ISO3 code in the data):

```sh
awk -F, '$1=="POL" && ($4=="real_pay_index_2019" || $4=="rent_index_2019" || $4=="house_price_index_2019" || $4=="payment_squeeze_index_2019")' data/clean/comparable_step3_paid.csv | tail -8
awk -F, '$1=="POL" && $4=="jobless_per_1000"' data/clean/comparable_step1_job.csv | tail -2
awk -F, '$1=="POL" && $4=="grads_in_nongrad_jobs_per_100"' data/clean/comparable_step2_real_job.csv | tail -2
awk -F, '$1=="POL" && $4=="with_parents_per_100"' data/clean/comparable_step4_life.csv | tail -2
grep '^POL,' data/clean/pay_checks.csv
grep '^POL,' data/clean/pay.csv
grep '^POL,' data/clean/mortgage_rates.csv | tail -2
```

To rebuild all 18 countries from scratch (about 0.9 GB first download): `npm run data` (no Poland-only build). Diff Poland's rows with `git diff -- data/clean | grep -E '^[+-]POL,'`. Licences are recorded in `data/manual/source_licences.json`.

**Publisher pages:** [ILOSTAT](https://ilostat.ilo.org/data/) · [Eurostat](https://ec.europa.eu/eurostat/data/database) · [OECD Data Explorer](https://data-explorer.oecd.org/) · [Statistics Poland (GUS)](https://stat.gov.pl/) · [ECB MIR loan rates](https://data.ecb.europa.eu/data/datasets/MIR) · [BIS house prices](https://data.bis.org/topics/RPP)
