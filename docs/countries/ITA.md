# Italy (ITA)

*Figures as of data built on 27 December 2026. Each is compared with Italy's own 2019, in euros (EUR).*

[Country index](README.md) · [Inclusion principles](INCLUSION_PRINCIPLES.md)

## Quick takeaway

Out of every 1,000 people aged 15 to 24 in Italy, about 42 had no job and were actively looking for work in the year to September 2026, down from 76 out of every 1,000 in 2019 (about 245,000 people, down from 436,000). Over that same period, average hourly pay for workers of all ages bought about 4% less than it bought in 2019 once consumer prices rose, while a yearly full-time pay check for 2025 against 2019 likewise bought about 4% less. For a buyer taking a 30-year loan on a typical home at the national house price, the estimated monthly payment took about 30% more of an average hourly pay packet in the year to June 2026 than it took in 2019, and about 507 out of every 1,000 people aged 25 to 34 lived with a parent in 2025 compared with 531 out of every 1,000 in 2019.

## End-to-end data flow

```mermaid
flowchart LR
  subgraph Sources["Official agencies & series"]
    ILO["ILOSTAT Istat LFS BA:2238 and edu series"]
    EST["Eurostat lfsq_ugad lfsi_neet_q lfsa_eoqgan lfsa_egaed lc_lci_r2_q prc_hicp_minr ilc_lvho07a ilc_lvps08 demo_pjangroup"]
    OECDP["OECD DSD_PRICES COICOP 2018 _T monthly CPI"]
    OECDW["OECD DSD_EARNINGS AV_AN_WAGE and AGE_WAGE_GAP"]
    BIS["BIS WS_SPP Q.N.628 Bank of Italy and Istat"]
    ECB["ECB MIR.M.IT.B.A2C.A.R.A.2250.EUR.N"]
    META["Istat basket notes and IMF Art. IV Jul 2026"]
  end

  subgraph Pipeline["Pipeline scripts & clean tables"]
    P1["sources ilostat.py and eurostat_youth.py via adapters steps.py and harmonise step1_job.py"]
    P2["sources eurostat_overqual.py and ilostat_edu.py via harmonise step2_real_job.py"]
    P3["sources eurostat_lci.py oecd_wages.py oecd_cpi.py eurostat.py bis_rpp.py mortgage_rates.py eurostat_overburden.py via harmonise step3_paid.py and payment.py"]
    PC["pipeline price_checks.py with data manual price_checks.json"]
    P4["sources eurostat.py via harmonise step4_life.py"]
    C1["data clean comparable_step1_job.csv jobless.csv long_jobless.csv neet.csv"]
    C2["data clean comparable_step2_real_job.csv"]
    C3["data clean comparable_step3_paid.csv pay.csv pay_checks.csv mortgage_rates.csv inflation_counts.csv inflation_methods.csv"]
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

"Year to September 2026" means the unweighted average of the four consecutive quarters ending with 2026-Q3; "2019" means the 2019 annual average (except where Eurostat's quarterly series replaces 2019, noted below). Rebuild and validation live in `pipeline/build.py` and `pipeline/schemas.py`.

### 1. Jobs

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| Looking for work (15–24) | ILOSTAT (`rplumber.ilo.org`), Istat EU-LFS `BA:2238`: `UNE_TUNE_SEX_AGE_NB_A` / `_Q` and `POP_XWAP_SEX_AGE_NB_A` / `_Q` | 2000–2026; annual to 2025, 4-quarter mean to `2026-Q3` | `pipeline/sources/ilostat.py`, `pipeline/adapters/steps.py`, `pipeline/harmonise/step1_job.py`; thousands converted to people, divided by same-survey population × 1,000 | 75.5 per 1,000 (436,376 people) | 41.7 per 1,000 (244,850 people) |
| Looking for work (25–34) | Same ILOSTAT / Istat `BA:2238` series | 2000–2026; annual to 2025, 4-quarter mean to `2026-Q3` | Same module & transformation on ages 25–34 | 108.5 per 1,000 (697,011 people) | 67.0 per 1,000 (414,425 people) |
| Looking for 12 months or more (15–24) | 2019–2025: ILOSTAT `UNE_TUNE_SEX_AGE_DUR_NB_A` (`BA:2238`). Latest quarters: Eurostat `lfsq_ugad` (four duration bands ≥12 months) ÷ ILOSTAT `POP_XWAP_SEX_AGE_NB_Q` | 2000–2026; annual to 2025, 4-quarter mean to `2026-Q3` | `pipeline/sources/ilostat.py`, `pipeline/sources/eurostat_youth.py`, `pipeline/harmonise/step1_job.py`; sums `M12-17`, `M18-23`, `M24-47`, `M_GE48` (all four required) and divides by `POP_XWAP_SEX_AGE_NB_Q` | 34.58 per 1,000 (199,815 people) | 14.57 per 1,000 (85,525 people) |
| Not in employment, education or training (15–24) | Eurostat `lfsi_neet_q` (quarterly LFS main indicator, break-adjusted back to 2009) | 2009–2026; 4-quarter mean for every year, latest `2026-Q3` | `pipeline/sources/eurostat_youth.py`, `pipeline/harmonise/step1_job.py`; published percent × 10 to per 1,000 | 190.5 per 1,000 | 94.2 per 1,000 |
| Open jobs & seekers per 100 openings | Not covered | None | Excluded in `pipeline/sources/job_openings.py` (`JVS_GEO` omits `ITA`) | — | — |
| Usual unemployment rate (15–24, reference table only) | World Bank WDI `SL.UEM.1524.ZS` (stored in `data/clean/jobless.csv`, not shown as headline) | Annual, 2019 and 2025 | `pipeline/sources/worldbank.py`; percent of labour force (working or looking) | 29.1% (291 per 1,000 in labour force) | 20.5% (205 per 1,000 in labour force) |

- **Why these sources were chosen over alternatives:**
  - **One survey per country:** ILOSTAT survey `BA:2238` (Istat's Labour Force Survey) is selected because it holds the most observations for Italy (`pipeline/sources/ilostat.py`). Dividing by the same survey's population cancels weighting differences and keeps students in the denominator.
  - **Eurostat `lfsi_neet_q` instead of ILOSTAT or `edat_lfse_20`:** Eurostat's NEET figures replace the ILO's NEET count because the ILO processing pointed the opposite direction for France and Switzerland since 2019 (`docs/comparability/step1_job.md`). For Italy, the 2019 mean of `lfsi_neet_q` (`190.5` per 1,000) differs by 6% from the unadjusted annual `edat_lfse_20` (`181` per 1,000, matching World Bank `SL.UEM.NEET.ZS` at `18.1%` in 2019), exceeding the pipeline's 2% agreement test (`docs/v2/freshness.md`), so `lfsi_neet_q` is used for every year including 2019.
  - **Eurostat `lfsq_ugad` for latest long-term jobless:** Italy's 2019 quarterly sum matches the 2019 annual ILOSTAT count (`199,815` vs Eurostat `lfsa_ugad` `199,800`, 0.0% difference; `docs/comparability/step1_job.md`).
  - **Open jobs excluded:** Both Eurostat (`jvs_q_nace2`) and Istat SDMX (`534_1038_DF_DCSC_POSTIVAC_2_1`) were tested on 22 December 2026; both publish only vacancy *rates*, with absolute counts confidential (`pipeline/sources/job_openings.py`).

### 2. Pay

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| Primary pay (nominal & real index, all ages) | Eurostat labour cost index `lc_lci_r2_q` (NACE `B-S`, `lcstruct=D11` wages & salaries per hour worked, `unit=I20`, calendar adjusted `s_adj=CA`), deflated by OECD monthly CPI (`_T`) | 2019–`2026-Q3`; quarterly, 4-quarter mean | `pipeline/sources/eurostat_lci.py`, `pipeline/harmonise/step3_paid.py`; rebased so 2019 = 100 (`comparable=0`, `provisional=0`) | Nominal 100.0; Real 100.0 | `2026-Q3`: Nominal 116.55 (+16.6%); Real 95.90 (−4.1%) |
| Second pay check | OECD `DSD_EARNINGS@AV_AN_WAGE` (gross mean annual wage per full-time-equivalent employee, all ages, EUR, current prices) | 2019–2025; annual | `pipeline/sources/oecd_wages.py`, `pipeline/price_checks.py` (`OECD_SECOND`), `data/clean/pay_checks.csv`; divided by 2025 CPI (`119.21`) | €30,444.17 (index 100.0) | 2025: €34,732.90; Real 95.71 (−4.3%) |
| Young workers' hourly pay (reference, stops 2020) | ILOSTAT `EAR_EHRA_SEX_AGE_NB_A` (15–24 vs 25+, net monthly pay per hour derived by ILO) | 2008–2020; annual | `pipeline/sources/ilostat.py`, `pipeline/harmonise/step3_paid.py`, `data/clean/pay.csv`; `comparable=0` (net pay; ends 2020) | €6.93 vs €9.77/hr (71.0¢ per €1) | 2020: €7.85 vs €10.73/hr (73.1¢ per €1) |
| Youth median hourly pay index (reference, stops 2020) | ILOSTAT `EAR_EHRM_SEX_AGE_NB_A` (15–24) | 2019–2020; annual | `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 (`comparable=0`) | 100.0 | 2020: 106.2 |
| Full-time youth wage ratio (historical) | OECD `DSD_EARNINGS@AGE_WAGE_GAP` (`Y_PA_WP`, mean, 15–24 vs 25–54) | 2002–2018 (no 2019); four-yearly | `pipeline/sources/oecd_earnings.py`, `pipeline/harmonise/step3_paid.py`; `100 − gap` | No 2019 (2018: 74.6¢ per €1) | 2018: 74.6¢ per €1 |

- **Agreement under `src/lib/verdict.ts` (±1% rule):** In `2026-Q3`, primary hourly real pay is `95.90` (more than 1% below 100, direction `down`). In 2025, the OECD full-time annual wage check is `95.71` (also `down`, difference `0.19` index points). The two counts agree (`disagree=false`) on Pay (`95.90` vs `95.71`), Rent (`98.06` vs `97.56` in 2025 check), and Loan payment (`130.15` vs `126.71` in 2025 check). However, because primary pay covers all ages rather than ages 25–34, `comparable=0` on every pay-based series in `comparable_step3_paid.csv`, so Italy is excluded from cross-country headline counts on Pay, Rent squeeze, and Buying squeeze.
- **Why these sources were chosen over alternatives:**
  - The pipeline's pay rule (`_pay_levels` in `pipeline/harmonise/step3_paid.py`) prefers an unbroken 25–34 ILOSTAT `EAR_EMTA_SEX_AGE_NB_A` series from 2019 onward, but Italy's LFS earnings series ends in 2020 and EU-SILC (`BB:` source) starts in 2021 as a separate survey (`docs/comparability/step3_paid.md`).
  - With no unbroken 25–34 series, the pipeline promotes Eurostat's quarterly labour cost index (`lc_lci_r2_q`) over yearly OECD wages (`DSD_EARNINGS@AV_AN_WAGE`) so pay updates through `2026-Q3` (`docs/v2/freshness.md`), shifting OECD wages to the live second pay check (`pipeline/price_checks.py`). Earlier documentation in `docs/comparability/step3_paid.md` recorded Istat contract pay (−8.6% to end-2025) before `price_checks.py` switched Italy to live OECD wages.

### 3. Inflation

- **Official agency & dataset:** OECD monthly national Consumer Price Index (`_T`, methodology `N`, COICOP 2018 flow `OECD.SDD.TPS,DSD_PRICES_COICOP2018@DF_PRICES_C2018_ALL,1.0`), sourcing Istat's national consumer price index.
- **Period, frequency & window:** Monthly from 2018; 2019 annual mean = `100.0`; 2025 = `119.21`; 4-quarter mean ending `2026-Q3` = `121.54` (+21.5%).
- **Pipeline module & transformation:** `pipeline/sources/oecd_cpi.py` (`fetch_cpi_monthly`, picking whichever of the COICOP 2018 and 1999 flows runs furthest), `pipeline/harmonise/step3_paid.py`, `pipeline/price_checks.py` (`data/manual/price_checks.json`).
- **Owner-occupied housing, IMF mark & `inflation_counts`:** `own_home = not_counted`. IMF Article IV mark for Prices: **`A`** (July 2026, page 67, [report PDF](https://www.imf.org/-/media/files/publications/cr/2026/english/1itaea2026001.pdf)). `data/clean/inflation_counts.csv` records as **counted**: actual rents (`affitti reali`) and accident insurance (partial: nothing found on health insurance more broadly). Recorded as **left out**: buying a home (`acquisto dell'abitazione`) and imputed rents for owners' homes (`fitti figurativi`). Home-loan interest is not confirmed in `inflation_counts.csv`.
- **Why this source was chosen over alternatives:** `pipeline/sources/oecd_cpi.py` reads monthly national CPI so ratios match exact 4-quarter windows through `2026-Q3`. World Bank `FP.CPI.TOTL` (kept in `data/clean/cpi.csv`) is annual only and earlier OECD annual CPI had gaps for Japan and the USA (`docs/comparability/step3_paid.md`).

### 4. Rent

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| Rent index | Eurostat `prc_hicp_minr`, `coicop18=CP041`, `unit=I15` (actual rentals paid by tenants, monthly HICP) | 2019–`2026-Q3`; monthly, 4-quarter mean | `pipeline/sources/eurostat.py` (`fetch_rent_monthly`), `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 (`comparable=1`) | 100.0 | `2026-Q3`: 114.30 (+14.3%) |
| Rent-to-pay squeeze | `rent_index_2019` ÷ Eurostat `lc_lci_r2_q` nominal pay index | 2019–`2026-Q3`; matched 4-quarter window | `pipeline/harmonise/step3_paid.py`; `100 × rent ÷ pay` (`estimate=1`, `comparable=0`, `pay_index=116.55`, `cost_index=114.30`) | 100.0 | `2026-Q3`: 98.06 (−1.9%) |
| Housing cost overburden (20–29) | Eurostat `ilc_lvho07a` (EU-SILC, `sex=T`, `age=Y20-29`, `rskpovth=TOTAL`) | 2004–2025; annual | `pipeline/sources/eurostat_overburden.py`, `pipeline/harmonise/step3_paid.py`; percent read as per 100 (`comparable=1`) | 8.9 per 100 | 2025: 4.0 per 100 |
| Typical city rent ("Can I buy?") | Revenue Agency property market observatory (OMI) open data, table 013 "Locazioni di abitazioni per comune" (CC BY 4.0): new ordinary long-term leases (`ORD_L`) of whole homes registered in the year, 8 biggest cities | Yearly, 2019 and 2025 | `pipeline/sources/housing_ita.py`; total yearly rent ÷ total floor area ÷ 12 = € per m² a month (`data/clean/home_rents.csv`) | Milan €12.64 per m² a month | 2025: Milan €17.17 per m² a month |

- **Why these sources were chosen over alternatives:** `pipeline/sources/eurostat.py` (`RENT_M_GEOS`) uses Eurostat's monthly harmonised actual rentals (`prc_hicp_minr`) for Italy alongside Austria, Ireland, and Poland (`pipeline/harmonise/step3_paid.py`). No alternative city-level rent source comparison is recorded in the repository (`docs/comparability/step3_paid.md` notes Italian rent levels were not tested).

### 5. Home prices, mortgages & "Can I buy?"

| Metric | Official agency & dataset / series | Period, frequency & window | Pipeline module & transformation | 2019 | Latest |
|---|---|---|---|---:|---:|
| House price index | BIS `WS_SPP`, key `Q.IT.N.628` (nominal, all dwellings, quality-adjusted, Bank of Italy & Istat) | 2019–`2026-Q2`; quarterly, 4-quarter mean | `pipeline/sources/bis_rpp.py` (API, fallback bulk zip `WS_SPP_csv_flat.zip`), `pipeline/harmonise/step3_paid.py`; rebased 2019 = 100 (`comparable=1`, `estimate=1`) | 100.0 | `2026-Q2`: 120.58 (+20.6%) |
| Home price to pay | `house_price_index_2019` ÷ `lc_lci_r2_q` nominal pay index | 2019–`2026-Q2`; matched 4-quarter window | `pipeline/harmonise/step3_paid.py` (`pay_index=115.56`, `cost_index=120.58`, `estimate=1`, `comparable=0`) | 100.0 | `2026-Q2`: 104.34 (+4.3%) |
| New home-loan rate | ECB Data Portal `MIR.M.IT.B.A2C.A.R.A.2250.EUR.N` (annualised agreed rate, new loans to households, all fixation periods) | Jan 2019–Oct 2026; monthly | `pipeline/sources/mortgage_rates.py`, `pipeline/adapters/rates.py`, `data/clean/mortgage_rates.csv` (`comparable=1`) | 1.69% (2019 mean) | `2026-Q3` mean: 3.44%; Oct 2026: 3.70% |
| Monthly loan payment index | `house_price_index_2019` × 30-year annuity factor at `mortgage_rate` | 2019–`2026-Q2`; matched 4-quarter window | `pipeline/harmonise/payment.py`; rebased 2019 = 100 (`comparable=1`, `estimate=1`) | 100.0 | `2026-Q2`: 150.41 (+50.4%) |
| Loan payment to pay | `payment_index_2019` ÷ `lc_lci_r2_q` nominal pay index | 2019–`2026-Q2`; matched 4-quarter window | `pipeline/harmonise/step3_paid.py` (`pay_index=115.56`, `cost_index=150.41`, `estimate=1`, `comparable=0`) | 100.0 | `2026-Q2`: 130.15 (+30.2%) |
| City prices ("Can I buy?") | Revenue Agency property market observatory (OMI) with the Italian Banking Association, yearly residential report (Rapporto Immobiliare 2020 for 2019, 2026 for 2025): estimated value and floor area of homes sold in Rome, Milan, Turin, Naples, Genoa, Palermo, Bologna and Florence | Yearly, 2019 and 2025 | `pipeline/sources/housing_ita.py`; total value ÷ total floor area = € per m²; floor area ÷ homes sold = typical size; every row an estimate (the observatory's value is homes sold × its average quoted price) | Milan €3,860 per m², 82 m² | 2025: Milan €5,461 per m², 80.5 m² |

- **Why these sources were chosen over alternatives:**
  - BIS `WS_SPP` provides one consistent quarterly series across all 18 economies with a daily bulk zip fallback when the API fails (`pipeline/sources/bis_rpp.py`).
  - ECB `MIR.M.IT.B.A2C.A.R.A.2250.EUR.N` covers all 10 euro-area, Swedish, and Polish economies on one definition; the ECB cost-of-borrowing variant (`A2C.AM`) was not used because it omits Sweden and Poland (`pipeline/sources/mortgage_rates.py`).
  - **"Can I buy?" (added 27 Dec 2026):** city prices and rents from the Revenue Agency property market observatory (`pipeline/sources/housing_ita.py`, routes tried in its header). The observatory's zone quotes (a low and a high € per m² per zone, half-yearly) need a personal login in bulk and give no city figure, so the yearly report's city totals are used. Lending and buying rules (`housing_ita.RULES`): loan payment at most 30% of disposable income and loans of 25.6 years on average (Rapporto Immobiliare 2026), about 79% loan-to-value, buying costs of about 6% (estimate).

### 6. Tax & take-home pay and data-only steps

- **Tax & take-home pay:** Not covered. All pay figures above are before tax, except the discontinued 2008–2020 ILOSTAT hourly series (net take-home pay). No Italian tax source comparison is recorded in the repository.
- **Data-only — Step 2 (`public/data/getting-a-real-job.json`, `data/clean/comparable_step2_real_job.csv`):**
  - *Graduates aged 25–34 in jobs not needing a degree (ISCO 4–9):* Eurostat `lfsa_eoqgan` (rate, `comparable=1`) × `lfsa_egaed` (25–29 + 30–34 employed tertiary-educated, `estimate=1` for head counts). `2019`: **26.8 per 100** (326,746 people, estimate) → `2025`: **23.7 per 100** (336,327 people, estimate).
  - *Graduates all ages (15+) in ISCO 4–9:* ILOSTAT `EMP_TEMP_SEX_OCU_EDU_NB_A` (`comparable=1`). `2019`: **19.8 per 100** (1,071,008 people) → `2024`: **20.7 per 100** (1,284,167 people; 2025 comes from a different survey and is not mixed in).
  - *Graduate unemployment rate (25–34, ISCED 5–8, labour force):* ILOSTAT `UNE_DEAP_SEX_AGE_EDU_RT_A` (`comparable=1`). `2019`: **11.8 per 100** → `2025`: **6.2 per 100**.
  - *Source rationale:* Eurostat `lfsa_eoqgan` matches the reference definition directly without microdata downloads; ILOSTAT publishes age, education, and occupation separately rather than crossed (`docs/comparability/step2_real_job.md`).
- **Data-only — Step 4 (`public/data/getting-a-life.json`, `data/clean/comparable_step4_life.csv`):**
  - *Adults living with at least one parent:* Eurostat EU-SILC `ilc_lvps08` (shares, `comparable=1`) × `demo_pjangroup` (1 January population 25–29 + 30–34, `estimate=1` for head counts). Ages 25–34: `2018`: **49.2 per 100** (3,228,953 people); `2019`: **53.1 per 100** (3,449,429 people; population break flag in 2019); `2025`: **50.7 per 100** (3,160,149 people). Ages 18–24: `2019`: **94.7 per 100** → `2025`: **96.9 per 100**.
  - *Source rationale:* Matches the reference "any parent in the household" definition (`docs/comparability/step4_life.md`). No alternative Italian source comparison is recorded in the repository.

## How fresh it is

The automated workflow (`.github/workflows/refresh-data.yml`) runs **every Monday at 06:17 UTC** with no API key required, opening a pull request only when determinism, schema, data, and site checks pass (it never pushes straight to `main`). Release cadences below come from `data/refresh_schedule.json` (which also notes a legacy `check_day_of_month: 8` metadata field for calendar reminders):

| Figure | Publisher release cadence | Updated by | Latest period & stop reason |
|---|---|---|---|
| Jobless (15–24, 25–34), long-term jobless, NEET | Quarterly | Automated Monday refresh (`ilostat`, `eurostat`) | `2026-Q3`: newest published |
| Hourly pay (all ages, `eurostat_lci`) | Quarterly | Automated Monday refresh | `2026-Q3`: newest published |
| Consumer prices (`oecd_cpi`) & rents (`prc_hicp_minr`) | Monthly | Automated Monday refresh | `2026-Q3`: whole quarters only |
| House prices (`bis_rpp`) | Quarterly | Automated Monday refresh (bulk zip fallback) | `2026-Q2`: newest published |
| Home-loan rate (`ecb_mir`) | Monthly | Automated Monday refresh | Oct 2026 (`2026-Q3` 4-quarter mean): newest published |
| Second pay check (`oecd_wages`) | Yearly | Automated Monday refresh | 2025: newest full year |
| Graduates (25–34), overburden (20–29), living with parents | Yearly | Automated Monday refresh | 2025: newest published |
| Graduates all ages (`ilostat`) | Yearly | Automated Monday refresh | 2024: 2025 uses a different survey |
| Young workers' hourly pay (`pay.csv`) | Discontinued in series | Automated Monday refresh | 2020: series stops |
| Inflation basket notes (`data/manual/price_checks.json`) | Annual manual review | Hand-saved file | Checked Dec 2026; review yearly |

## Methodological caveats, flags & coverage limits

- **Pay covers all ages, not young adults (`comparable=0`):** No Italian young-adult pay series runs past 2020 in this dataset, so `nominal_pay_index_2019`, `real_pay_index_2019`, `rent_squeeze_index_2019`, `housing_squeeze_index_2019`, and `payment_squeeze_index_2019` are all `comparable=0` and excluded from cross-country headline counts.
- **No `provisional=1` flags** appear on Italy's current rows in `comparable_step1_job.csv` or `comparable_step3_paid.csv`.
- **Estimate flags (`estimate=1`):** `house_price_index_2019`, `payment_index_2019`, `housing_squeeze_index_2019`, `payment_squeeze_index_2019`, `rent_squeeze_index_2019`, `grads_in_nongrad_jobs_people`, `with_parents_people`, and `youth_hourly_pay_ppp`. Loan payments assume the same home and a 30-year loan in both years.
- **Survey breaks (`break_in_series=1`, spliced/kept):**
  - **2018 and 2021** on EU-LFS / Istat jobs and graduate measures (`jobless_*`, `long_jobless_*`, `neet_per_1000`, `grads_*`, `young_grad_jobless_per_100`). These are Eurostat-flagged breaks that remain in the chart with caveats; part of the 2019→2026 change may reflect the 2021 redesign.
  - **2019** on `with_parents_people` (ages 25–34) comes from a Eurostat `demo_pjangroup` population break flag, while `with_parents_per_100` itself jumped from `49.2` (2018) to `53.1` (2019) without a break flag on `ilc_lvps08`. Measured against 2018 rather than 2019, the share rose rather than fell. Students living away but financially dependent count as living at home.
- **ILO footnote on 2025–2026 jobless counts:** The ILO notes that Italy's 2025 and `2026-Q3` unemployment counts test two criteria (no job and seeking). Because the 2025 count (`271,684`) matches Eurostat's standard ILO-definition figure (`272,000`), it is kept as comparable (`docs/comparability/step1_job.md`).
- **NEET 2019 difference:** `lfsi_neet_q` (break-adjusted quarterly series) gives `190.5` per 1,000 in 2019 versus `181` per 1,000 in annual `edat_lfse_20` / World Bank `SL.UEM.NEET.ZS`.
- **Coverage limits:** No open-jobs count (confidential); city prices and rents for the 8 biggest cities only, yearly (newest 2025); city prices are the observatory's estimates, not prices paid. CPI leaves out owner-occupied housing costs, and HICP rents reflect mostly existing leases rather than new tenancies.
- **Licences (`data/manual/source_licences.json`):** Istat (`cpi_ita`), ILOSTAT, and World Bank are CC BY 4.0; Eurostat, OECD, ECB MIR, and BIS (`bis_rpp`) are open with attribution (BIS forbids extra commercial charges); IMF Article IV reports are `quoted_with_credit`.

## How to check it yourself

Run from the repository root (Python 3.13 required):

```sh
npm run setup          # once
npm run verify:data    # confirms clean CSVs and public JSONs match
```

Inspect Italy's rows (`ITA`):

```sh
# Jobs (newest row per measure)
for m in jobless_per_1000 jobless_per_1000_25_34 jobless_people jobless_people_25_34 long_jobless_per_1000 long_jobless_people neet_per_1000; do
  awk -F, -v m="$m" '$1=="ITA" && $4==m' data/clean/comparable_step1_job.csv | tail -1
done

# Graduates (2019 and 2025)
awk -F, '$1=="ITA" && ($4=="grads_in_nongrad_jobs_per_100" || $4=="grads_in_nongrad_jobs_people" || $4=="young_grad_jobless_per_100")' data/clean/comparable_step2_real_job.csv | grep -E ',(2019|2025),'

# Pay, CPI, rent, home prices, mortgage rate and loan payments
awk -F, '$1=="ITA" && ($3==2019 || $3>=2025)' data/clean/comparable_step3_paid.csv

# Second pay count & latest mortgage rates
grep '^ITA,' data/clean/pay_checks.csv
grep '^ITA,' data/clean/mortgage_rates.csv | tail -3

# Living with parents (2018+) and World Bank usual unemployment rate
awk -F, '$1=="ITA" && $3>=2018' data/clean/comparable_step4_life.csv
grep -E '^ITA,Italy,(2019|2025),' data/clean/jobless.csv
```

To re-download all sources and rebuild every country (~0.9 GB first run): `npm run data`, then inspect Italy only with `git diff -- data/clean | grep -E '^[+-]ITA,'`.

**Direct publisher links:**
[ILOSTAT](https://ilostat.ilo.org/data/) ·
[Eurostat database](https://ec.europa.eu/eurostat/data/database) ·
[Eurostat `lc_lci_r2_q`](https://ec.europa.eu/eurostat/databrowser/view/lc_lci_r2_q/default/table) ·
[Eurostat `prc_hicp_minr`](https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_minr/default/table) ·
[Eurostat `lfsa_eoqgan`](https://ec.europa.eu/eurostat/databrowser/view/lfsa_eoqgan) ·
[OECD `DSD_PRICES`](https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_PRICES%40DF_PRICES_ALL&df[ag]=OECD.SDD.TPS) ·
[OECD `AV_AN_WAGE`](https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_EARNINGS%40AV_AN_WAGE&df[ag]=OECD.ELS.SAE) ·
[BIS `WS_SPP`](https://data.bis.org/topics/RPP) ·
[ECB `MIR`](https://data.ecb.europa.eu/data/datasets/MIR) ·
[Istat 2026 basket note](https://www.istat.it/wp-content/uploads/2026/02/NOTA_INFORMATIVA_PANIERE_2026-1.pdf)
